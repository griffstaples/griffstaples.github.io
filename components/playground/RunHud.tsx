import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styled from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { CONTROLLERS, LINKS, Station } from "./content";
import { ControllerConfig, ControllerId, Telemetry, TeleopInput } from "./types";
import type { World } from "./World";
import { LogConsole, LogLine, PID_PRESETS } from "./Steps";
import {
  GhostLink,
  Kicker,
  OK_COLOUR,
  POWER_COLOUR,
  Panel,
  PrimaryButton,
  SmallButton,
  fadeUp,
  mono,
} from "./ui";

// ───────────────────────── Layout ─────────────────────────

const Hud = styled.div`
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }
`;

const HudPanel = styled(Panel)`
  padding: 12px 14px;
  border-radius: 8px;
  font-family: ${mono};
  font-size: 11.5px;
  color: ${Colours.TextMuted};
`;

const LeftColumn = styled.div`
  position: absolute;
  top: 68px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 238px;

  @media (max-width: ${Breakpoints.medium}) {
    top: 60px;
    left: 8px;
    width: 170px;
  }
`;

const RightColumn = styled.div`
  position: absolute;
  top: 68px;
  right: 12px;

  @media (max-width: ${Breakpoints.medium}) {
    top: 60px;
    right: 8px;
  }
`;

const BottomRight = styled.div`
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 260px;

  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

const BottomLeft = styled.div`
  position: absolute;
  left: 12px;
  bottom: 12px;
  width: min(420px, 34vw);

  @media (max-width: ${Breakpoints.large}) {
    display: none;
  }
`;

const BottomCenter = styled.div`
  position: absolute;
  left: 50%;
  bottom: 14px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`;

const HideOnNarrow = styled.div`
  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

const PanelTitle = styled.div`
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
`;

const Metric = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 2px 0;

  b {
    color: #fff;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`;

const BarTrack = styled.div`
  position: relative;
  height: 5px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
  margin: 3px 0 6px;
  overflow: hidden;
`;

const BarFill = styled.div<{ $c: string }>`
  position: absolute;
  top: 0;
  bottom: 0;
  background: ${(p) => p.$c};
  border-radius: 3px;
`;

// A bar that grows either way from the middle, for thrust in [-1, 1].
const CenterBar: React.FC<{ value: number }> = ({ value }) => {
  const w = Math.min(Math.abs(value), 1) * 50;
  return (
    <BarTrack>
      <BarFill
        $c={value >= 0 ? Colours.NeonBlue : POWER_COLOUR}
        style={{ left: value >= 0 ? "50%" : `${50 - w}%`, width: `${w}%` }}
      />
    </BarTrack>
  );
};

const StationList = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const StationItem = styled.li<{ $state: "done" | "active" | "todo" }>`
  display: flex;
  gap: 8px;
  padding: 2px 0;
  color: ${(p) => (p.$state === "done" ? OK_COLOUR : p.$state === "active" ? "#fff" : Colours.TextDim)};
  white-space: nowrap;

  span:first-child {
    width: 14px;
    flex: none;
  }
  span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const Segmented = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

// ───────────────────────── Minimap ─────────────────────────

const MAP = { xMin: -32, xMax: 62, zMin: -10, zMax: 104 };

const mapPoint = (x: number, z: number, size: number) => {
  const span = Math.max(MAP.xMax - MAP.xMin, MAP.zMax - MAP.zMin);
  const s = size / span;
  // x is mirrored so the map matches the chase camera (+x is to port).
  return [(MAP.xMax - x) * s + (size - (MAP.xMax - MAP.xMin) * s) / 2, (MAP.zMax - z) * s] as const;
};

const MapSvg = styled.svg`
  display: block;
  width: 190px;
  height: 190px;

  @media (max-width: ${Breakpoints.medium}) {
    width: 116px;
    height: 116px;
  }
`;

const Minimap: React.FC<{ t: Telemetry; stations: Station[]; showPath: boolean }> = ({ t, stations, showPath }) => {
  const S = 190;
  const path = [[0, 0] as [number, number], ...stations.map((s) => s.position)]
    .map(([x, z]) => mapPoint(x, z, S).join(","))
    .join(" ");
  const trail = t.trail.map(([x, z]) => mapPoint(x, z, S).join(",")).join(" ");
  const [bx, by] = mapPoint(t.x, t.z, S);
  const heading = (-t.psi * 180) / Math.PI;
  return (
    <HudPanel style={{ padding: 8 }}>
      <MapSvg viewBox={`0 0 ${S} ${S}`} aria-label="Mission map">
        <rect width={S} height={S} fill="rgba(0,0,0,0.25)" rx="4" />
        {[...Array(10)].map((_, i) => (
          <g key={i} stroke="rgba(0,239,255,0.07)">
            <line x1={(i * S) / 10} y1="0" x2={(i * S) / 10} y2={S} />
            <line x1="0" y1={(i * S) / 10} x2={S} y2={(i * S) / 10} />
          </g>
        ))}
        {showPath && (
          <polyline points={path} fill="none" stroke="rgba(122,217,224,0.35)" strokeDasharray="3 3" />
        )}
        {trail && <polyline points={trail} fill="none" stroke={Colours.NeonBlue} strokeWidth="1.5" strokeOpacity="0.8" />}
        {stations.map((s, i) => {
          const [x, y] = mapPoint(s.position[0], s.position[1], S);
          const done = t.visited[i];
          return (
            <g key={s.slug}>
              <circle cx={x} cy={y} r="5" fill={done ? OK_COLOUR : "none"} stroke={done ? OK_COLOUR : "#fff"} strokeWidth="1.2" />
              <text x={x + 8} y={y + 3.5} fontSize="9" fill={done ? OK_COLOUR : Colours.TextMuted} fontFamily={mono}>
                {i + 1}
              </text>
            </g>
          );
        })}
        <g transform={`translate(${bx} ${by}) rotate(${heading})`}>
          <path d="M 0 -7 L 5 6 L 0 3 L -5 6 Z" fill="#fff" />
        </g>
        <text x={S - 8} y="14" fontSize="9" textAnchor="end" fill={Colours.TextDim} fontFamily={mono}>
          N ↑
        </text>
      </MapSvg>
    </HudPanel>
  );
};

// ───────────────────────── Spectrogram ─────────────────────────

const SpecCanvas = styled.canvas`
  display: block;
  width: 100%;
  height: 88px;
  border-radius: 4px;
  background: #02080a;
`;

const colourMap = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  // dark → teal → cyan → white
  const r = x < 0.7 ? 0 : (x - 0.7) / 0.3;
  const g = x < 0.35 ? x / 0.35 * 0.35 : 0.35 + ((x - 0.35) / 0.65) * 0.65;
  const b = x < 0.5 ? 0.12 + x * 1.2 : 0.72 + (x - 0.5) * 0.56;
  return `rgb(${Math.round(r * 255)},${Math.round(g * 239)},${Math.round(Math.min(b, 1) * 255)})`;
};

// Pre-built colour lookup so the per-frame loop allocates no strings.
const PALETTE = Array.from({ length: 64 }, (_, i) => colourMap(i / 63));

const Spectrogram: React.FC<{ world: World }> = ({ world }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = (canvas.width = 240);
    const H = (canvas.height = 88);
    const BINS = 64;
    const rowH = H / BINS;
    ctx.fillStyle = "#02080a";
    ctx.fillRect(0, 0, W, H);
    let raf = 0;
        const draw = () => {
      raf = requestAnimationFrame(draw);
      const t = world.getTelemetry();
      ctx.drawImage(canvas, -1, 0);
      const load = (Math.abs(t.tl) + Math.abs(t.tr)) / 2;
      const blade = 3 + load * 9;
      const pingOn = (t.elapsed % 1.3) < 0.4;
      for (let b = 0; b < BINS; b++) {
        let v = 0.1 + Math.random() * 0.16;
        v += load * 0.45 * Math.exp(-b / 9);
        v += load * 0.6 * Math.exp(-((b - blade) ** 2) / 0.8);
        v += load * 0.35 * Math.exp(-((b - blade * 2) ** 2) / 1.2);
        if (pingOn && t.pingStrength > 0) {
          v += t.pingStrength * 0.95 * Math.exp(-((b - t.pingBin) ** 2) / 0.6);
        }
        ctx.fillStyle = PALETTE[Math.min(63, Math.max(0, Math.round(v * 63)))];
        ctx.fillRect(W - 1, H - (b + 1) * rowH, 1, rowH + 0.5);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [world]);
  return <SpecCanvas ref={ref} aria-label="Live hydrophone spectrogram" />;
};

// ───────────────────────── Camera PiP ─────────────────────────

const Pip = styled.div`
  position: relative;
  height: 150px;
  border-radius: 4px;
  overflow: hidden;
  outline: 1px solid rgba(0, 239, 255, 0.25);
`;

// The PiP is drawn by WebGL straight onto the main canvas, so its panel
// must not paint a background over it.
const PipPanel = styled(HudPanel)`
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
  padding: 0;
  border: none;

  ${PanelTitle} {
    background: rgba(10, 16, 18, 0.85);
    padding: 5px 8px;
    border-radius: 4px 4px 0 0;
    margin: 0;
  }
`;

const Box = styled.div`
  position: absolute;
  border: 1.5px solid ${OK_COLOUR};
  transition: all 0.1s linear;

  span {
    position: absolute;
    left: -1.5px;
    bottom: 100%;
    background: ${OK_COLOUR};
    color: #04210f;
    font-size: 9px;
    padding: 1px 4px;
    white-space: nowrap;
  }
`;

const Crosshair = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
`;

// ───────────────────────── Station card ─────────────────────────

const CardWrap = styled(Panel)`
  position: absolute;
  z-index: 6;
  left: 8px;
  right: 8px;
  bottom: 8px;
  max-height: 72dvh;
  overflow-y: auto;
  padding: 18px;
  animation: ${fadeUp} 0.4s ease both;
  border-color: rgba(125, 255, 176, 0.35);

  @media (min-width: ${Breakpoints.medium}) {
    left: auto;
    right: 290px;
    bottom: auto;
    top: 50%;
    transform: translateY(-50%);
    width: 430px;
    max-height: 84dvh;
    animation: none;
  }
  @media (min-width: ${Breakpoints.medium}) and (max-width: ${Breakpoints.large}) {
    right: 12px;
  }
`;

const CardMedia = styled.div`
  margin: 0 0 14px;
  border-radius: 6px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  background: #0a1214;

  img,
  video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const MediaFallback = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${mono};
  font-size: 12px;
  color: ${Colours.TextDim};
  background: repeating-linear-gradient(
    45deg,
    rgba(0, 239, 255, 0.04) 0 10px,
    transparent 10px 20px
  );
`;

const CardTitle = styled.h3`
  font-size: 20px;
  line-height: 1.25;
  margin: 6px 0 8px;
  color: #fff;
`;

const CardText = styled.p`
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
`;

const Facts = styled.dl`
  margin: 0 0 16px;
  font-size: 12.5px;

  div {
    display: grid;
    grid-template-columns: 112px 1fr;
    gap: 10px;
    padding: 6px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  dt {
    font-family: ${mono};
    font-size: 10.5px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${Colours.TextDim};
    padding-top: 2px;
  }
  dd {
    margin: 0;
    color: ${Colours.TextRegular};
    line-height: 1.45;
  }
`;

const CardActions = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: space-between;
`;

const ReadLink = styled(Link)`
  font-family: ${mono};
  font-size: 12px;
  color: ${Colours.NeonBlue};
  text-decoration: none;
  align-self: center;

  &:hover {
    text-decoration: underline;
  }
`;

export const StationCard: React.FC<{
  station: Station;
  index: number;
  total: number;
  isLast: boolean;
  onContinue: () => void;
}> = ({ station, index, total, isLast, onContinue }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, [station.slug]);
  const m = station.media;
  return (
    <CardWrap role="dialog" aria-label={station.title}>
      <CardMedia>
        {m?.type === "video" ? (
          <video src={m.src} poster={m.poster} autoPlay muted loop playsInline aria-label={m.alt} />
        ) : m?.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.src} alt={m.alt ?? ""} />
        ) : (
          <MediaFallback>[ no photos yet · ISS flight hardware ]</MediaFallback>
        )}
      </CardMedia>
      <Kicker>
        Station {index + 1}/{total} · {station.kicker}
      </Kicker>
      <CardTitle>{station.title}</CardTitle>
      <CardText>{station.result}</CardText>
      {station.facts.length > 0 && (
        <Facts>
          {station.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </Facts>
      )}
      <CardActions>
        <ReadLink href={`/projects/${station.slug}`} target="_blank">
          Read the full write-up ↗
        </ReadLink>
        <PrimaryButton ref={buttonRef} type="button" onClick={onContinue}>
          {isLast ? "Finish mission ✓" : "Continue mission →"}
        </PrimaryButton>
      </CardActions>
    </CardWrap>
  );
};

// ───────────────────────── Teleop pad ─────────────────────────

const Pad = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 54px);
  grid-template-rows: repeat(2, 54px);
  gap: 6px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
`;

const PadKey = styled.button<{ $on: boolean }>`
  font-size: 18px;
  border-radius: 8px;
  border: 1px solid ${(p) => (p.$on ? Colours.NeonBlue : "rgba(255,255,255,0.25)")};
  background: ${(p) => (p.$on ? "rgba(0,239,255,0.2)" : "rgba(10,16,18,0.75)")};
  color: #fff;
  cursor: pointer;
  touch-action: none;
`;

const Hint = styled.div`
  font-family: ${mono};
  font-size: 11px;
  color: ${Colours.TextMuted};
  background: rgba(10, 16, 18, 0.7);
  padding: 5px 10px;
  border-radius: 4px;
`;

const TeleopPad: React.FC<{ input: TeleopInput; onChange: (i: TeleopInput) => void }> = ({ input, onChange }) => {
  const bind = (key: keyof TeleopInput) => ({
    onPointerDown: (e: React.PointerEvent) => {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      onChange({ ...input, [key]: true });
    },
    onPointerUp: () => onChange({ ...input, [key]: false }),
    onPointerCancel: () => onChange({ ...input, [key]: false }),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  return (
    <Pad aria-label="Drive controls">
      <span />
      <PadKey type="button" aria-label="Forward" $on={input.up} {...bind("up")}>▲</PadKey>
      <span />
      <PadKey type="button" aria-label="Turn left" $on={input.left} {...bind("left")}>◀</PadKey>
      <PadKey type="button" aria-label="Reverse" $on={input.down} {...bind("down")}>▼</PadKey>
      <PadKey type="button" aria-label="Turn right" $on={input.right} {...bind("right")}>▶</PadKey>
    </Pad>
  );
};

// ───────────────────────── HUD ─────────────────────────

interface Props {
  world: World;
  stations: Station[];
  config: ControllerConfig;
  onConfigChange: (cfg: ControllerConfig) => void;
  simSpeed: number;
  onSimSpeed: (s: number) => void;
  camMode: "chase" | "overview";
  onCamMode: (m: "chase" | "overview") => void;
  log: LogLine[];
  teleop: TeleopInput;
  onTeleop: (i: TeleopInput) => void;
  activeStation: number | null;
  onContinue: () => void;
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export const RunHud: React.FC<Props> = ({
  world,
  stations,
  config,
  onConfigChange,
  simSpeed,
  onSimSpeed,
  camMode,
  onCamMode,
  log,
  teleop,
  onTeleop,
  activeStation,
  onContinue,
}) => {
  const [t, setT] = useState<Telemetry>(() => world.getTelemetry());
  const pipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setT(world.getTelemetry()), 100);
    return () => window.clearInterval(id);
  }, [world]);

  useEffect(() => {
    world.setPipElement(pipRef.current);
    return () => world.setPipElement(null);
  }, [world]);

  const N = stations.length;
  const visitedCount = t.visited.filter(Boolean).length;
  const teleopMode = config.id === "teleop";
  const heading = ((((-t.psi * 180) / Math.PI) % 360) + 360) % 360;
  const nextIdx = teleopMode ? -1 : Math.min(t.targetIndex, N - 1);
  const pingDb = Math.round(t.pingStrength * 24);

  const setController = (id: ControllerId) => {
    const preset = PID_PRESETS[0];
    onConfigChange(id === "pid" && config.id !== "pid" ? { id, kp: preset.kp, kd: preset.kd } : { ...config, id });
  };

  return (
    <Hud>
      <LeftColumn>
        <HudPanel>
          <PanelTitle>
            <span>Mission</span>
            <span style={{ color: Colours.NeonBlue }}>
              {visitedCount}/{N}
            </span>
          </PanelTitle>
          <HideOnNarrow>
            <StationList>
              {stations.map((s, i) => {
                const state = t.visited[i] ? "done" : teleopMode || i === t.targetIndex ? "active" : "todo";
                return (
                  <StationItem key={s.slug} $state={state}>
                    <span>{t.visited[i] ? "✓" : state === "active" ? "›" : "·"}</span>
                    <span>{s.shortTitle}</span>
                  </StationItem>
                );
              })}
            </StationList>
          </HideOnNarrow>
          <Metric>
            <span>{teleopMode ? "nearest" : "next wp"}</span>
            <b>{t.distToTarget.toFixed(1)} m</b>
          </Metric>
          <Metric>
            <span>time</span>
            <b>{fmtTime(t.elapsed)}</b>
          </Metric>
        </HudPanel>
        <HudPanel>
          <PanelTitle>
            <span>Telemetry</span>
            <span>{t.holding ? "HOLD" : teleopMode ? "MANUAL" : "AUTO"}</span>
          </PanelTitle>
          <Metric>
            <span>speed</span>
            <b>{t.u.toFixed(2)} m/s</b>
          </Metric>
          <Metric>
            <span>heading</span>
            <b>{heading.toFixed(0).padStart(3, "0")}°</b>
          </Metric>
          <HideOnNarrow>
            <Metric>
              <span>yaw rate</span>
              <b>{((t.r * 180) / Math.PI).toFixed(0)}°/s</b>
            </Metric>
            {!teleopMode && (
              <Metric>
                <span>cross-track</span>
                <b>{t.xte.toFixed(2)} m</b>
              </Metric>
            )}
            <Metric>
              <span>thrust L</span>
              <b>{Math.round(t.tl * 100)}%</b>
            </Metric>
            <CenterBar value={t.tl} />
            <Metric>
              <span>thrust R</span>
              <b>{Math.round(t.tr * 100)}%</b>
            </Metric>
            <CenterBar value={t.tr} />
          </HideOnNarrow>
          <Metric>
            <span>battery</span>
            <b>{t.battery.toFixed(0)}%</b>
          </Metric>
          <BarTrack>
            <BarFill $c={t.battery > 25 ? OK_COLOUR : POWER_COLOUR} style={{ left: 0, width: `${t.battery}%` }} />
          </BarTrack>
        </HudPanel>
        <HideOnNarrow>
          <HudPanel>
            <PanelTitle>
              <span>Controller · live swap</span>
            </PanelTitle>
            <Segmented>
              {CONTROLLERS.map((c) => (
                <SmallButton key={c.id} type="button" $active={config.id === c.id} onClick={() => setController(c.id)}>
                  {c.id === "bangbang" ? "bang-bang" : c.id === "pursuit" ? "pursuit" : c.id === "pid" ? "PID" : "manual"}
                </SmallButton>
              ))}
            </Segmented>
          </HudPanel>
        </HideOnNarrow>
      </LeftColumn>

      <RightColumn>
        <Minimap t={t} stations={stations} showPath={!teleopMode} />
      </RightColumn>

      <BottomRight>
        <PipPanel>
          <PanelTitle>
            <span>CAM0 · bow</span>
            <span>{t.detections.length ? `${t.detections.length} det` : "no det"}</span>
          </PanelTitle>
          <Pip ref={pipRef}>
            <Crosshair />
            {t.detections.map((d) => (
              <Box
                key={d.label}
                style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%`, width: `${d.w * 100}%`, height: `${d.h * 100}%` }}
              >
                <span>
                  {d.label} {d.conf.toFixed(2)}
                </span>
              </Box>
            ))}
          </Pip>
        </PipPanel>
        <HudPanel>
          <PanelTitle>
            <span>Hydrophone · 0–48 kHz</span>
            <span style={{ color: t.pingStrength > 0.05 ? Colours.NeonBlue : undefined }}>
              {t.pingStrength > 0.05 ? `${pingDb} dB SNR` : "listening"}
            </span>
          </PanelTitle>
          <Spectrogram world={world} />
          <Metric style={{ marginTop: 6 }}>
            <span>pinger brg</span>
            <b>
              {t.pingStrength > 0.05
                ? `${t.pingBearing >= 0 ? "+" : ""}${t.pingBearing.toFixed(0)}° rel`
                : "—"}
            </b>
          </Metric>
        </HudPanel>
      </BottomRight>

      <BottomLeft>
        <LogConsole lines={log.slice(-30)} style={{ height: 104 }} />
      </BottomLeft>

      {activeStation === null && (
        <BottomCenter>
          {teleopMode && <TeleopPad input={teleop} onChange={onTeleop} />}
          {teleopMode && <HideOnNarrow><Hint>WASD / arrow keys to drive · C to switch camera</Hint></HideOnNarrow>}
          <Segmented style={{ flexWrap: "nowrap" }}>
            {[1, 2, 4].map((s) => (
              <SmallButton key={s} type="button" $active={simSpeed === s} onClick={() => onSimSpeed(s)}>
                {s}×
              </SmallButton>
            ))}
            <SmallButton type="button" onClick={() => onCamMode(camMode === "chase" ? "overview" : "chase")}>
              cam: {camMode}
            </SmallButton>
          </Segmented>
          {!teleopMode && nextIdx >= 0 && (
            <HideOnNarrow>
              <Hint>
                → {stations[nextIdx].shortTitle}
              </Hint>
            </HideOnNarrow>
          )}
        </BottomCenter>
      )}

      {activeStation !== null && (
        <StationCard
          station={stations[activeStation]}
          index={activeStation}
          total={N}
          isLast={t.visited.filter((v, i) => v || i === activeStation).length === N}
          onContinue={onContinue}
        />
      )}
    </Hud>
  );
};

// ───────────────────────── Mission complete ─────────────────────────

const Debrief = styled(Panel)`
  position: absolute;
  z-index: 6;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(560px, calc(100vw - 16px));
  max-height: calc(100dvh - 90px);
  overflow-y: auto;
  padding: 26px 24px 22px;
  margin-top: 24px;
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  overflow: hidden;
  margin: 16px 0 18px;

  @media (min-width: ${Breakpoints.small}) {
    grid-template-columns: repeat(4, 1fr);
  }

  div {
    background: rgba(10, 16, 18, 0.9);
    padding: 12px;
  }
  b {
    display: block;
    font-size: 18px;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }
  span {
    font-family: ${mono};
    font-size: 10.5px;
    color: ${Colours.TextDim};
  }
`;

const DebriefList = styled.ol`
  margin: 0 0 20px;
  padding: 0;
  list-style: none;
  font-size: 14px;

  li {
    padding: 7px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
    display: flex;
    gap: 12px;
  }
  li span {
    font-family: ${mono};
    color: ${OK_COLOUR};
  }
  a {
    color: #fff;
    text-decoration: none;
  }
  a:hover {
    color: ${Colours.NeonBlue};
  }
`;

const DebriefActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const controllerName = (id: ControllerId) => CONTROLLERS.find((c) => c.id === id)?.name ?? id;

export const MissionComplete: React.FC<{
  stations: Station[];
  stats: { elapsed: number; distance: number; battery: number; controller: ControllerId };
  smoke: number;
  onReplay: () => void;
}> = ({ stations, stats, smoke, onReplay }) => (
  <Debrief role="dialog" aria-label="Mission complete">
    <Kicker>Mission complete · {controllerName(stats.controller)}</Kicker>
    <h2 style={{ margin: "8px 0 6px", fontSize: 26, color: "#fff" }}>That&apos;s the tour.</h2>
    <p style={{ margin: 0, color: Colours.TextMuted, fontSize: 14, lineHeight: 1.6 }}>
      You wired a robot, picked its brain and sent it into the field. That&apos;s
      the loop I like working in: hardware, software and autonomy, tested
      on the water. The full story is on the rest of the site.
    </p>
    <StatGrid>
      <div>
        <b>{fmtTime(stats.elapsed)}</b>
        <span>mission time</span>
      </div>
      <div>
        <b>{stats.distance.toFixed(0)} m</b>
        <span>distance</span>
      </div>
      <div>
        <b>{stats.battery.toFixed(0)}%</b>
        <span>battery left</span>
      </div>
      <div>
        <b>{smoke}</b>
        <span>magic smoke events</span>
      </div>
    </StatGrid>
    <DebriefList>
      {stations.map((s) => (
        <li key={s.slug}>
          <span>✓</span>
          <Link href={`/projects/${s.slug}`}>{s.title}</Link>
        </li>
      ))}
    </DebriefList>
    <DebriefActions>
      <PrimaryButton as="a" href={LINKS.site}>
        See everything →
      </PrimaryButton>
      <GhostLink href={LINKS.resume} target="_blank">
        Résumé
      </GhostLink>
      <GhostLink href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </GhostLink>
      <GhostLink as="button" type="button" onClick={onReplay}>
        ↻ Try another controller
      </GhostLink>
    </DebriefActions>
  </Debrief>
);

export default RunHud;
