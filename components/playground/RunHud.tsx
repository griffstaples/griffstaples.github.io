import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styled, { keyframes } from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { CONTROLLERS, DEATH, LINKS, SECRET, Station } from "./content";
import { COVE, ROCKS, SECRET_BIN, SECRET_KHZ } from "./secret";
import { SAFE, WARN_DISTANCE } from "./cthulhu";
import { ControllerConfig, ControllerId, SecretTelemetry, Telemetry, TeleopInput } from "./types";
import type { World } from "./World";
import { LogConsole, LogLine, PID_PRESETS } from "./Steps";
import {
  GhostButton,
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

// Phones keep the view clear: no telemetry column and no map.
const LeftColumn = styled.div`
  position: absolute;
  top: 68px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 238px;

  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

const RightColumn = styled.div`
  position: absolute;
  top: 68px;
  right: 12px;

  @media (max-width: ${Breakpoints.medium}) {
    display: none;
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

interface MapBounds {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

const MISSION_MAP: MapBounds = { xMin: -32, xMax: 62, zMin: -10, zMax: 104 };
// Zoomed out to take in the rock field off the north-west corner.
const EXPLORE_MAP: MapBounds = { xMin: -60, xMax: 62, zMin: -10, zMax: 150 };

// Rocks and the kraken only show on the map inside forward-sonar range, so
// the map doesn't give away where the pinger is.
const SONAR_RANGE = 36;

const mapScale = (size: number, m: MapBounds) => size / Math.max(m.xMax - m.xMin, m.zMax - m.zMin);

const mapPoint = (x: number, z: number, size: number, m: MapBounds) => {
  const s = mapScale(size, m);
  // x is mirrored so the map matches the chase camera (+x is to port).
  return [(m.xMax - x) * s + (size - (m.xMax - m.xMin) * s) / 2, (m.zMax - z) * s] as const;
};

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

const KrakenBlip = styled.circle<{ $chasing: boolean }>`
  animation: ${pulse} ${(p) => (p.$chasing ? "0.5s" : "1.6s")} ease-in-out infinite;
`;

const MapSvg = styled.svg`
  display: block;
  width: 190px;
  height: 190px;

  @media (max-width: ${Breakpoints.medium}) {
    width: 116px;
    height: 116px;
  }
`;

// Has the boat wandered off the mission chart, or toward the rock field
// (which sits just past its north-west corner)?
const offChart = (t: Telemetry) =>
  t.x < MISSION_MAP.xMin + 3 ||
  t.x > MISSION_MAP.xMax - 3 ||
  t.z < MISSION_MAP.zMin + 3 ||
  t.z > MISSION_MAP.zMax - 3 ||
  Math.hypot(t.x - COVE.x, t.z - COVE.z) < 70;

const Minimap: React.FC<{ t: Telemetry; stations: Station[]; showPath: boolean; wide: boolean }> = ({
  t,
  stations,
  showPath,
  wide,
}) => {
  const S = 190;
  const ex = t.secret;
  const m = wide ? EXPLORE_MAP : MISSION_MAP;
  const scale = mapScale(S, m);
  const path = [[0, 0] as [number, number], ...stations.map((s) => s.position)]
    .map(([x, z]) => mapPoint(x, z, S, m).join(","))
    .join(" ");
  const trail = t.trail.map(([x, z]) => mapPoint(x, z, S, m).join(",")).join(" ");
  const [bx, by] = mapPoint(t.x, t.z, S, m);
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
        {wide && <SurveyEdge size={S} m={m} />}
        {ex && <SonarOverlay t={t} ex={ex} size={S} m={m} scale={scale} bx={bx} by={by} />}
        {t.cthulhu && <CthulhuBlip t={t} size={S} m={m} />}
        {stations.map((s, i) => {
          const [x, y] = mapPoint(s.position[0], s.position[1], S, m);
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

// The edge of the survey area: past it, Cthulhu.
const SurveyEdge: React.FC<{ size: number; m: MapBounds }> = ({ size, m }) => {
  const [x0, y0] = mapPoint(SAFE.xMax, SAFE.zMax, size, m);
  const [x1, y1] = mapPoint(SAFE.xMin, SAFE.zMin, size, m);
  return (
    <rect
      x={Math.min(x0, x1)}
      y={Math.min(y0, y1)}
      width={Math.abs(x1 - x0)}
      height={Math.abs(y1 - y0)}
      fill="none"
      stroke={POWER_COLOUR}
      strokeOpacity="0.55"
      strokeDasharray="4 3"
    />
  );
};

const CthulhuBlip: React.FC<{ t: Telemetry; size: number; m: MapBounds }> = ({ t, size, m }) => {
  if (!t.cthulhu) return null;
  const [x, y] = mapPoint(t.cthulhu.x, t.cthulhu.z, size, m);
  return <KrakenBlip $chasing cx={x} cy={y} r={6} fill={POWER_COLOUR} />;
};

const SonarOverlay: React.FC<{
  t: Telemetry;
  ex: SecretTelemetry;
  size: number;
  m: MapBounds;
  scale: number;
  bx: number;
  by: number;
}> = ({ t, ex, size, m, scale, bx, by }) => {
  const near = ROCKS.filter((r) => Math.hypot(r.x - t.x, r.z - t.z) < SONAR_RANGE);
  const k = ex.kraken;
  const chasing = k.mode === "chase" || k.mode === "alert";
  const showKraken = k.mode !== "dive" && (chasing || k.dist < SONAR_RANGE);
  const [kx, ky] = mapPoint(k.x, k.z, size, m);
  const [cx, cy] = mapPoint(COVE.x, COVE.z, size, m);
  return (
    <g>
      <circle cx={bx} cy={by} r={SONAR_RANGE * scale} fill="rgba(0,239,255,0.03)" stroke="rgba(0,239,255,0.18)" strokeDasharray="2 3" />
      {near.map((r) => {
        const [x, y] = mapPoint(r.x, r.z, size, m);
        const fade = 1 - Math.hypot(r.x - t.x, r.z - t.z) / SONAR_RANGE;
        return <circle key={r.seed} cx={x} cy={y} r={Math.max(1.2, r.r * scale)} fill="#8fa3a8" fillOpacity={0.25 + fade * 0.55} />;
      })}
      {ex.found && (
        <text x={cx} y={cy + 4} fontSize="11" textAnchor="middle" fill="#ffc35a">
          ★
        </text>
      )}
      {showKraken && <KrakenBlip $chasing={chasing} cx={kx} cy={ky} r={chasing ? 4.5 : 3.5} fill={POWER_COLOUR} />}
    </g>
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
      const pingPhase = (t.elapsed % 1.3) / 0.4;
      const pingOn = pingPhase < 1;
      // The mystery pinger sweeps up through its band instead of holding
      // one tone, so it stands out from the five mission beacons.
      const pingBin = t.pingChirp ? t.pingBin - 5 + 9 * pingPhase : t.pingBin;
      for (let b = 0; b < BINS; b++) {
        let v = 0.1 + Math.random() * 0.16;
        v += load * 0.45 * Math.exp(-b / 9);
        v += load * 0.6 * Math.exp(-((b - blade) ** 2) / 0.8);
        v += load * 0.35 * Math.exp(-((b - blade * 2) ** 2) / 1.2);
        if (pingOn && t.secretPing > 0) {
          v += t.secretPing * 0.95 * Math.exp(-((b - (SECRET_BIN - 5 + 9 * pingPhase)) ** 2) / 0.6);
        }
        if (pingOn && t.pingStrength > 0) {
          v += t.pingStrength * 0.95 * Math.exp(-((b - pingBin) ** 2) / 0.6);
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

// ───────────────────────── Treasure card ─────────────────────────

const GOLD = "#ffc35a";

const TreasureWrap = styled(CardWrap)`
  border-color: rgba(255, 195, 90, 0.5);
  box-shadow: 0 0 60px rgba(255, 195, 90, 0.12), 0 20px 60px rgba(0, 0, 0, 0.45);

  ${Kicker} {
    color: ${GOLD};
  }
`;

const TagStage = styled.div`
  margin: 0 0 16px;
  border-radius: 6px;
  aspect-ratio: 16 / 7;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at 50% 60%, rgba(255, 195, 90, 0.22), rgba(10, 18, 20, 0.9) 70%);
`;

// A livestock ear tag with the calf's name on it.
const EarTag = styled.div`
  position: relative;
  margin-top: 26px;
  width: 150px;
  height: 104px;
  background: #f5c518;
  border-radius: 18px 18px 44px 44px;
  transform: rotate(-7deg);
  box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.12), 0 10px 30px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: ${mono};
  font-weight: 800;
  font-size: 22px;
  line-height: 1.05;
  letter-spacing: 0.04em;
  color: #1b1b1b;

  /* The neck the tag hangs from, with its hole. */
  &::before {
    content: "";
    position: absolute;
    left: 50%;
    top: -30px;
    width: 48px;
    height: 40px;
    transform: translateX(-50%);
    background: #f5c518;
    border-radius: 14px 14px 4px 4px;
  }
  &::after {
    content: "";
    position: absolute;
    left: 50%;
    top: -20px;
    width: 14px;
    height: 14px;
    transform: translateX(-50%);
    border-radius: 50%;
    background: #0a1214;
  }
`;

export const TreasureCard: React.FC<{ onClose: () => void; closeLabel: string; onDebrief?: () => void }> = ({
  onClose,
  closeLabel,
  onDebrief,
}) => {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <TreasureWrap role="dialog" aria-label={SECRET.title}>
      <TagStage aria-hidden="true">
        <EarTag>
          {SECRET.tag.split(" ").map((w) => (
            <React.Fragment key={w}>
              {w}
              <br />
            </React.Fragment>
          ))}
        </EarTag>
      </TagStage>
      <Kicker>{SECRET.kicker}</Kicker>
      <CardTitle>{SECRET.title}</CardTitle>
      <CardText>
        {SECRET.fact} {SECRET.ask}
      </CardText>
      <CardActions style={{ justifyContent: "flex-start" }}>
        <PrimaryButton as="a" ref={ref} href={LINKS.contact} target="_blank">
          Get in touch ↗
        </PrimaryButton>
        <GhostLink href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </GhostLink>
      </CardActions>
      <CardActions style={{ marginTop: 14, justifyContent: "flex-start" }}>
        <SmallButton type="button" onClick={onClose}>
          {closeLabel}
        </SmallButton>
        {onDebrief && (
          <SmallButton type="button" onClick={onDebrief}>
            Back to debrief
          </SmallButton>
        )}
      </CardActions>
    </TreasureWrap>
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

// Phones and touch screens get a joystick; mouse and keyboard keep the pad.
const touchQuery = `(max-width: ${Breakpoints.medium}), (pointer: coarse)`;

const PadOnly = styled.div`
  @media ${touchQuery} {
    display: none;
  }
`;

const STICK_R = 62;
const KNOB_R = 26;
const STICK_MAX = STICK_R - KNOB_R / 2;
const STICK_REST_BOTTOM = 70;

// The touch area: the whole lower part of the screen. The stick appears
// under the thumb wherever it lands, and follows the thumb if it slides past
// the rim, so it never pins against an edge.
const StickZone = styled.div`
  display: none;

  @media ${touchQuery} {
    display: block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 46%;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
`;

const StickHint = styled.div`
  position: absolute;
  left: 50%;
  bottom: ${STICK_REST_BOTTOM + STICK_R * 2 + 8}px;
  transform: translateX(-50%);
  font-family: ${mono};
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: ${Colours.TextDim};
  white-space: nowrap;
  pointer-events: none;
`;

const StickBase = styled.div<{ $on: boolean }>`
  position: absolute;
  pointer-events: none;
  width: ${STICK_R * 2}px;
  height: ${STICK_R * 2}px;
  border-radius: 50%;
  border: 1px solid ${(p) => (p.$on ? Colours.NeonBlue : "rgba(255,255,255,0.25)")};
  background: radial-gradient(circle, rgba(0, 239, 255, 0.08) 0%, rgba(10, 16, 18, 0.7) 70%);
  opacity: ${(p) => (p.$on ? 1 : 0.7)};

  &::before,
  &::after {
    content: "";
    position: absolute;
    background: rgba(255, 255, 255, 0.12);
  }
  &::before {
    left: 50%;
    top: 14px;
    bottom: 14px;
    width: 1px;
  }
  &::after {
    top: 50%;
    left: 14px;
    right: 14px;
    height: 1px;
  }
`;

const StickKnob = styled.div<{ $on: boolean }>`
  position: absolute;
  z-index: 1;
  left: ${STICK_R - KNOB_R}px;
  top: ${STICK_R - KNOB_R}px;
  width: ${KNOB_R * 2}px;
  height: ${KNOB_R * 2}px;
  border-radius: 50%;
  border: 1px solid ${Colours.NeonBlue};
  background: ${(p) => (p.$on ? "rgba(0, 239, 255, 0.45)" : "rgba(0, 239, 255, 0.2)")};
  box-shadow: 0 0 14px rgba(0, 239, 255, 0.35);
  pointer-events: none;
`;

const useMediaQuery = (query: string) => {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
};

const RELEASED: TeleopInput = { up: false, down: false, left: false, right: false, brake: true };

// Floating joystick: push up to drive forward, sideways to turn (the boat
// can spin in place). Let go and it brakes to a stop.
const Joystick: React.FC<{ onChange: (i: TeleopInput) => void }> = ({ onChange }) => {
  const zoneRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const [view, setView] = useState<{ ox: number; oy: number; kx: number; ky: number } | null>(null);
  const changeRef = useRef(onChange);

  useEffect(() => {
    changeRef.current = onChange;
  }, [onChange]);
  // If the stick disappears mid-drag (a card opens), let go of the throttle.
  useEffect(() => () => changeRef.current(RELEASED), []);

  const local = (e: React.PointerEvent) => {
    const r = zoneRef.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };

  const send = (dx: number, dy: number) => {
    const shape = (v: number) => Math.sign(v) * Math.max(0, (Math.abs(v) - 0.1) / 0.9);
    onChange({
      up: false,
      down: false,
      left: false,
      right: false,
      stickX: shape(dx / STICK_MAX),
      stickY: shape(-dy / STICK_MAX),
    });
  };

  const move = (p: { x: number; y: number }) => {
    let dx = p.x - origin.current.x;
    let dy = p.y - origin.current.y;
    const len = Math.hypot(dx, dy);
    if (len > STICK_MAX) {
      // Drag the base along behind the thumb.
      const k = 1 - STICK_MAX / len;
      origin.current = { x: origin.current.x + dx * k, y: origin.current.y + dy * k };
      dx *= 1 - k;
      dy *= 1 - k;
    }
    setView({ ox: origin.current.x, oy: origin.current.y, kx: dx, ky: dy });
    send(dx, dy);
  };

  const end = (e: React.PointerEvent) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    setView(null);
    onChange(RELEASED);
  };

  return (
    <StickZone
      ref={zoneRef}
      role="application"
      aria-label="Drive joystick: touch and drag up to go forward, sideways to turn, let go to stop"
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        e.preventDefault();
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current = local(e);
        move(origin.current);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointer.current) move(local(e));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      {!view && <StickHint>DRAG TO DRIVE · LET GO TO STOP</StickHint>}
      <StickBase
        $on={!!view}
        style={
          view
            ? { left: view.ox - STICK_R, top: view.oy - STICK_R }
            : { left: `calc(50% - ${STICK_R}px)`, bottom: STICK_REST_BOTTOM }
        }
      >
        <StickKnob $on={!!view} style={view ? { transform: `translate(${view.kx}px, ${view.ky}px)` } : undefined} />
      </StickBase>
    </StickZone>
  );
};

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
  camMode: "chase" | "overview";
  onCamMode: (m: "chase" | "overview") => void;
  log: LogLine[];
  teleop: TeleopInput;
  onTeleop: (i: TeleopInput) => void;
  activeStation: number | null;
  onContinue: () => void;
  // Free roam after the mission (as opposed to the mission itself).
  explore: boolean;
  treasureOpen: boolean;
  onCloseTreasure: () => void;
  onDebrief: () => void;
}

const Alarm = styled.div`
  position: absolute;
  top: 64px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 14px;
  border-radius: 4px;
  border: 1px solid ${POWER_COLOUR};
  background: rgba(40, 10, 6, 0.8);
  color: ${POWER_COLOUR};
  font-family: ${mono};
  font-size: 12px;
  letter-spacing: 0.1em;
  white-space: nowrap;
  animation: ${pulse} 0.7s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
  @media (max-width: ${Breakpoints.medium}) {
    top: 58px;
    font-size: 11px;
    padding: 5px 10px;
  }
`;

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export const RunHud: React.FC<Props> = ({
  world,
  stations,
  config,
  onConfigChange,
  camMode,
  onCamMode,
  log,
  teleop,
  onTeleop,
  activeStation,
  onContinue,
  explore,
  treasureOpen,
  onCloseTreasure,
  onDebrief,
}) => {
  const [t, setT] = useState<Telemetry>(() => world.getTelemetry());
  const touch = useMediaQuery(touchQuery);
  // The minimap zooms out (and stays out) once the boat leaves the chart.
  const [wideMap, setWideMap] = useState(() => explore || offChart(world.getTelemetry()));
  const pipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      const tel = world.getTelemetry();
      setT(tel);
      if (offChart(tel)) setWideMap(true);
    }, 100);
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
  const ex = t.secret;
  const kraken = ex?.kraken;
  const chasing = kraken?.mode === "chase" || kraken?.mode === "alert";
  const alarm = t.cthulhu
    ? `⚠ SOMETHING HUGE · ${t.cthulhu.dist.toFixed(0)} m`
    : t.edge < 0
      ? "⚠ OUTSIDE SURVEY AREA"
      : chasing && kraken
        ? `⚠ LARGE CONTACT · ${kraken.dist.toFixed(0)} m`
        : t.edge < WARN_DISTANCE
          ? "⚠ LEAVING SURVEY AREA"
          : null;
  const onSonar = !!kraken && kraken.mode !== "dive" && kraken.dist < SONAR_RANGE;

  const setController = (id: ControllerId) => {
    const preset = PID_PRESETS[0];
    onConfigChange(id === "pid" && config.id !== "pid" ? { id, kp: preset.kp, kd: preset.kd } : { ...config, id });
  };

  return (
    <Hud>
      {alarm && <Alarm role="status">{alarm}</Alarm>}
      <LeftColumn>
        <HideOnNarrow>
        {explore ? (
          <HudPanel>
            <PanelTitle>
              <span>Uncharted · {SECRET_KHZ} kHz</span>
              <span style={{ color: ex?.found ? GOLD : Colours.NeonBlue }}>{ex?.found ? "FOUND" : "?"}</span>
            </PanelTitle>
            <Metric>
              <span>signal</span>
              <b>{pingDb} dB</b>
            </Metric>
            <BarTrack>
              <BarFill $c={Colours.NeonBlue} style={{ left: 0, width: `${t.pingStrength * 100}%` }} />
            </BarTrack>
            <Metric>
              <span>sonar</span>
              <b style={{ color: onSonar ? POWER_COLOUR : undefined }}>
                {onSonar && kraken ? `contact ${kraken.dist.toFixed(0)} m` : "clear"}
              </b>
            </Metric>
          </HudPanel>
        ) : (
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
        )}
        </HideOnNarrow>
        <HudPanel>
          <PanelTitle>
            <span>Telemetry</span>
            <span style={{ color: t.ghost ? Colours.NeonBlue : undefined }}>
              {t.ghost ? "GHOST" : t.holding ? "HOLD" : teleopMode ? "MANUAL" : "AUTO"}
            </span>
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
        {!explore && <HideOnNarrow>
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
        </HideOnNarrow>}
      </LeftColumn>

      <RightColumn>
        <Minimap t={t} stations={stations} showPath={!teleopMode} wide={wideMap || explore} />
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

      {activeStation === null && !treasureOpen && teleopMode && touch && <Joystick onChange={onTeleop} />}

      {activeStation === null && !treasureOpen && (
        <BottomCenter>
          {teleopMode && (
            <PadOnly>
              <TeleopPad input={teleop} onChange={onTeleop} />
            </PadOnly>
          )}
          {teleopMode && <HideOnNarrow><Hint>WASD / arrows · C camera</Hint></HideOnNarrow>}
          <Segmented style={{ flexWrap: "nowrap" }}>
            <SmallButton type="button" onClick={() => onCamMode(camMode === "chase" ? "overview" : "chase")}>
              cam: {camMode}
            </SmallButton>
            {explore && (
              <SmallButton type="button" onClick={onDebrief}>
                ← debrief
              </SmallButton>
            )}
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

      {treasureOpen && (
        <TreasureCard
          onClose={onCloseTreasure}
          closeLabel={explore ? "Keep exploring" : "Back to the mission"}
          onDebrief={explore ? onDebrief : undefined}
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

const Mystery = styled.div<{ $found: boolean }>`
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  margin: 0 0 18px;
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px dashed ${(p) => (p.$found ? "rgba(255, 195, 90, 0.5)" : "rgba(0, 239, 255, 0.45)")};
  background: ${(p) => (p.$found ? "rgba(255, 195, 90, 0.06)" : "rgba(0, 239, 255, 0.05)")};
  font-size: 13px;
  line-height: 1.55;
  color: ${Colours.TextMuted};

  & > div {
    flex: 1 1 260px;
  }
`;

const MysteryLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-family: ${mono};
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${Colours.NeonBlue};
`;

const Blip = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${Colours.NeonBlue};
  box-shadow: 0 0 8px ${Colours.NeonBlue};
  animation: ${pulse} 1.1s ease-in-out infinite;
`;

const controllerName = (id: ControllerId) => CONTROLLERS.find((c) => c.id === id)?.name ?? id;

export const MissionComplete: React.FC<{
  stations: Station[];
  stats: { elapsed: number; distance: number; battery: number; controller: ControllerId };
  smoke: number;
  onReplay: () => void;
  onInvestigate: () => void;
  treasureFound: boolean;
}> = ({ stations, stats, smoke, onReplay, onInvestigate, treasureFound }) => (
  <Debrief role="dialog" aria-label="Mission complete">
    <Kicker>Mission complete · {controllerName(stats.controller)}</Kicker>
    <h2 style={{ margin: "8px 0 0", fontSize: 26, color: "#fff" }}>That&apos;s the tour.</h2>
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
    <Mystery $found={treasureFound}>
      {treasureFound ? (
        <div>
          <MysteryLabel style={{ color: GOLD }}>★ Easter egg found</MysteryLabel>
          Mention Big Griff when you get in touch.
        </div>
      ) : (
        <div>
          <MysteryLabel>
            <Blip /> Unlisted pinger · {SECRET_KHZ} kHz
          </MysteryLabel>
          {SECRET.teaser}
        </div>
      )}
      <SmallButton type="button" onClick={onInvestigate}>
        {treasureFound ? "Back out" : "Investigate →"}
      </SmallButton>
    </Mystery>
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

// ───────────────────────── Lost ─────────────────────────

const LostPanel = styled(Debrief)`
  width: min(440px, calc(100vw - 16px));
  border-color: rgba(255, 107, 74, 0.45);
  text-align: center;
`;

const LostActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;

  & > * {
    width: 100%;
    box-sizing: border-box;
    white-space: normal;
    line-height: 1.4;
    text-align: center;
  }
`;

export const LostCard: React.FC<{ cause: "kraken" | "cthulhu"; onRevive: () => void; onRetry: () => void }> = ({
  cause,
  onRevive,
  onRetry,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <LostPanel role="alertdialog" aria-label={DEATH.title}>
      <h2 style={{ margin: "0 0 8px", fontSize: 28, color: "#fff" }}>{DEATH.title}</h2>
      <p style={{ margin: "0 0 20px", color: Colours.TextMuted, fontSize: 15, lineHeight: 1.55 }}>{DEATH[cause].text}</p>
      <LostActions>
        <PrimaryButton ref={ref} type="button" onClick={onRevive}>
          👻 {DEATH.revive}
        </PrimaryButton>
        <GhostButton type="button" onClick={onRetry}>
          {DEATH[cause].retry}
        </GhostButton>
        <GhostLink href={LINKS.site}>{DEATH.skip}</GhostLink>
      </LostActions>
    </LostPanel>
  );
};
