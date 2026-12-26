import React, { useCallback, useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import {
  BOARD,
  CONNECTION_BY_KEY,
  ConnectionDef,
  NODES,
  PORTS,
  PORT_BY_ID,
  PortSide,
  connectionKey,
  explainBadConnection,
} from "./content";
import { ComponentId } from "./types";
import { POWER_COLOUR, mono } from "./ui";

const flow = keyframes`
  to { stroke-dashoffset: -32; }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.7); opacity: 0.45; }
`;

const spark = keyframes`
  0% { opacity: 1; }
  100% { opacity: 0; }
`;

const Scroller = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  margin: 0 -4px;
  padding: 0 4px;
`;

const Svg = styled.svg<{ $portrait: boolean }>`
  display: block;
  width: 100%;
  height: auto;
  min-width: ${(p) => (p.$portrait ? "0" : "600px")};

  @media (min-width: ${Breakpoints.medium}) {
    /* Leave room for the rest of the panel on short screens. */
    max-height: max(300px, calc(100dvh - 430px));
  }
  user-select: none;
  -webkit-user-select: none;

  @media (max-width: ${Breakpoints.medium}) {
    /* Touch: browsers ignore touch-action on SVG children, so without this
       a drag from a port turns into a page scroll and the wire is cancelled.
       The board fits the screen on phones, so nothing needs to pan here. */
    touch-action: none;
  }

  .port {
    cursor: crosshair;
    touch-action: none;
  }
  .wire-flow {
    animation: ${flow} 1.1s linear infinite;
  }
  .port-pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${pulse} 1s ease-in-out infinite;
  }
  .bad-wire {
    animation: ${spark} 0.9s ease-out forwards;
  }
  @media (prefers-reduced-motion: reduce) {
    .wire-flow,
    .port-pulse {
      animation: none;
    }
  }
`;

const NORMALS: Record<PortSide, [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  top: [0, -1],
  bottom: [0, 1],
};

interface Point {
  x: number;
  y: number;
  side?: PortSide;
}

const wirePath = (a: Point & { side: PortSide }, b: Point) => {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  let k = Math.max(50, dist * 0.42);
  // Two ports on the same side loop out and back: keep the loop tight so
  // it stays on the board.
  if (b.side === a.side) k = Math.min(k, 42);
  const [ax, ay] = NORMALS[a.side];
  const c1x = a.x + ax * k;
  const c1y = a.y + ay * k;
  let c2x = b.x;
  let c2y = b.y;
  if (b.side) {
    const [bx, by] = NORMALS[b.side];
    c2x = b.x + bx * k;
    c2y = b.y + by * k;
  }
  return `M ${a.x} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`;
};

const colourFor = (kind: "power" | "signal") =>
  kind === "power" ? POWER_COLOUR : Colours.NeonBlue;

const labelPlacement = (p: Point & { side: PortSide }, portrait: boolean) => {
  if (portrait) {
    // Tall layout: labels sit in the gutters, above for right/top ports and
    // below for left/bottom ones so facing labels never collide.
    switch (p.side) {
      case "left":
        return { x: p.x - 10, y: p.y + 20, anchor: "end" as const };
      case "bottom":
        return { x: p.x + 11, y: p.y + 20, anchor: "start" as const };
      default:
        return { x: p.x + 10, y: p.y - 9, anchor: "start" as const };
    }
  }
  switch (p.side) {
    case "left":
      return { x: p.x - 13, y: p.y - 9, anchor: "end" as const };
    case "right":
      return { x: p.x + 13, y: p.y - 9, anchor: "start" as const };
    case "top":
      return { x: p.x + 13, y: p.y - 9, anchor: "start" as const };
    case "bottom":
    default:
      return { x: p.x + 13, y: p.y + 19, anchor: "start" as const };
  }
};

interface Props {
  connected: Set<string>;
  hint: ConnectionDef | null;
  onConnect: (def: ConnectionDef) => void;
  onMistake: (text: string, smoke: boolean) => void;
  onHover: (id: ComponentId | null) => void;
}

interface DragState {
  from: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export const WiringBoard: React.FC<Props> = ({
  connected,
  hint,
  onConnect,
  onMistake,
  onHover,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [badWire, setBadWire] = useState<{ a: string; b: string; id: number } | null>(null);
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 600px)");
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const L = portrait ? BOARD.portrait : BOARD.landscape;
  const geom = (id: string) => {
    const p = PORT_BY_ID[id];
    return portrait
      ? { x: p.portrait.x, y: p.portrait.y, side: p.portrait.side, label: p.portrait.label ?? p.label }
      : { x: p.x, y: p.y, side: p.side, label: p.label };
  };

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return { x: 0, y: 0 };
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: pt.x, y: pt.y };
  }, []);

  const attempt = useCallback(
    (a: string, b: string) => {
      const key = connectionKey(a, b);
      if (connected.has(key)) return;
      const def = CONNECTION_BY_KEY[key];
      if (def) {
        onConnect(def);
        return;
      }
      const why = explainBadConnection(PORT_BY_ID[a], PORT_BY_ID[b]);
      onMistake(why.text, why.smoke);
      const id = Date.now();
      setBadWire({ a, b, id });
      window.setTimeout(() => setBadWire((w) => (w && w.id === id ? null : w)), 900);
    },
    [connected, onConnect, onMistake]
  );

  const portAt = (clientX: number, clientY: number) => {
    const el = document.elementFromPoint(clientX, clientY);
    return el?.closest("[data-port]")?.getAttribute("data-port") ?? null;
  };

  const handlePortDown = (e: React.PointerEvent, portId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (armed && armed !== portId) {
      attempt(armed, portId);
      setArmed(null);
      return;
    }
    const p = toSvg(e.clientX, e.clientY);
    svgRef.current?.setPointerCapture(e.pointerId);
    setDrag({ from: portId, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false });
  };

  const handleMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e.clientX, e.clientY);
    const moved = drag.moved || Math.hypot(p.x - drag.startX, p.y - drag.startY) > 8;
    setDrag({ ...drag, x: p.x, y: p.y, moved });
  };

  const handleUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const target = portAt(e.clientX, e.clientY);
    if (target && target !== drag.from) {
      attempt(drag.from, target);
      setArmed(null);
    } else if (!drag.moved) {
      // A tap: arm this port and wait for a second tap.
      setArmed((cur) => (cur === drag.from ? null : drag.from));
    }
    setDrag(null);
  };

  const connectedPorts = new Set<string>();
  connected.forEach((key) => key.split("|").forEach((p) => connectedPorts.add(p)));
  const connectedNodes = new Set<ComponentId>();
  connectedPorts.forEach((p) => connectedNodes.add(PORT_BY_ID[p].node));
  const hintPorts = hint ? new Set([hint.a, hint.b]) : new Set<string>();

  const dragFrom = drag ? PORT_BY_ID[drag.from] : null;
  const dragGeom = drag ? geom(drag.from) : null;

  return (
    <Scroller>
      <Svg
        ref={svgRef}
        $portrait={portrait}
        viewBox={`0 0 ${L.w} ${L.h}`}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={() => setDrag(null)}
        onPointerDown={() => setArmed(null)}
        role="img"
        aria-label="Wiring diagram of the robot's components"
      >
        <defs>
          <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.07)" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={L.w} height={L.h} fill="url(#dots)" />

        {NODES.map((node) => {
          const n = portrait ? { ...node, ...node.portrait } : node;
          const live = connectedNodes.has(n.id);
          const hasTop = PORTS.some((p) => p.node === n.id && (portrait ? p.portrait.side : p.side) === "top");
          return (
            <g
              key={n.id}
              onPointerEnter={() => onHover(n.id)}
              onPointerLeave={() => onHover(null)}
            >
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height={n.h}
                rx="8"
                fill="rgba(14, 22, 25, 0.95)"
                stroke={live ? "rgba(0,239,255,0.55)" : "rgba(255,255,255,0.16)"}
                strokeWidth="1.5"
              />
              <circle
                cx={n.x + n.w - 12}
                cy={n.y + 12}
                r="3.5"
                fill={live ? "#7DFFB0" : "rgba(255,255,255,0.15)"}
              />
              <text
                x={n.x + 14}
                y={n.y + (hasTop ? 42 : 32)}
                fill="#fff"
                fontSize={L.title}
                fontWeight="700"
              >
                {n.title}
              </text>
              <text
                x={n.x + 14}
                y={n.y + (hasTop ? 42 : 32) + L.subtitle + 8}
                fill={Colours.TextDim}
                fontSize={L.subtitle}
                fontFamily={mono}
              >
                {n.subtitle}
              </text>
            </g>
          );
        })}

        {Array.from(connected).map((key) => {
          const def = CONNECTION_BY_KEY[key];
          const d = wirePath(geom(def.a), geom(def.b));
          const c = colourFor(def.kind);
          return (
            <g key={key} pointerEvents="none">
              <path d={d} stroke={c} strokeOpacity="0.25" strokeWidth="7" fill="none" />
              <path d={d} stroke={c} strokeWidth="2.5" fill="none" />
              <path
                className="wire-flow"
                d={d}
                stroke="#fff"
                strokeOpacity="0.8"
                strokeWidth="2"
                strokeDasharray="3 13"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          );
        })}

        {badWire && (
          <path
            key={badWire.id}
            className="bad-wire"
            d={wirePath(geom(badWire.a), geom(badWire.b))}
            stroke="#ff3b3b"
            strokeWidth="3"
            strokeDasharray="6 6"
            fill="none"
            pointerEvents="none"
          />
        )}

        {drag && dragFrom && dragGeom && (
          <path
            d={wirePath(dragGeom, { x: drag.x, y: drag.y })}
            stroke={colourFor(dragFrom.kind)}
            strokeWidth="2.5"
            strokeDasharray="7 6"
            fill="none"
            pointerEvents="none"
          />
        )}

        {PORTS.map((port) => {
          const g = geom(port.id);
          const p = { ...port, x: g.x, y: g.y, side: g.side, label: g.label };
          const c = colourFor(p.kind);
          const isConnected = connectedPorts.has(p.id);
          const isArmed = armed === p.id || drag?.from === p.id;
          const pulsing = hintPorts.has(p.id) || isArmed;
          const lbl = labelPlacement(p, portrait);
          return (
            <g
              key={p.id}
              className="port"
              data-port={p.id}
              onPointerDown={(e) => handlePortDown(e, p.id)}
              onPointerEnter={() => onHover(p.node)}
              onPointerLeave={() => onHover(null)}
            >
              <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
              {pulsing && (
                <circle
                  className="port-pulse"
                  cx={p.x}
                  cy={p.y}
                  r="8"
                  fill="none"
                  stroke={isArmed ? "#fff" : c}
                  strokeWidth="2"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r="7"
                fill={isConnected ? c : "#0b1214"}
                stroke={c}
                strokeWidth="2.5"
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor={lbl.anchor}
                fontSize={L.label}
                fontFamily={mono}
                letterSpacing="0.06em"
                fill={isConnected ? c : Colours.TextMuted}
                pointerEvents="none"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </Svg>
    </Scroller>
  );
};

export default WiringBoard;
