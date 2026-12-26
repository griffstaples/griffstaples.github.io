import React, { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import {
  CONNECTIONS,
  CONTROLLERS,
  ConnectionDef,
  GOALS,
  connectionKey,
} from "./content";
import { ComponentId, ControllerConfig } from "./types";
import WiringBoard from "./WiringBoard";
import {
  GhostButton,
  Kicker,
  OK_COLOUR,
  POWER_COLOUR,
  Panel,
  PrimaryButton,
  SmallButton,
  fadeUp,
  mono,
} from "./ui";

export interface LogLine {
  id: number;
  text: string;
  level: "info" | "ok" | "warn" | "err";
}

// ───────────────────────── Shared chrome ─────────────────────────

export const StepPanel = styled(Panel)<{ $wide?: boolean; $fullOnNarrow?: boolean }>`
  position: absolute;
  z-index: 5;
  left: 8px;
  right: 8px;
  bottom: 8px;
  max-height: 64dvh;
  overflow-y: auto;
  padding: 18px 16px 16px;
  animation: ${fadeUp} 0.45s ease both;

  ${(p) =>
    p.$fullOnNarrow &&
    css`
      @media (max-width: ${Breakpoints.medium}) {
        /* Phones: the wiring board needs the whole screen (and sits over
           the top bar; Back returns to the start). */
        z-index: 8;
        inset: 0;
        max-height: none;
        border-radius: 0;
        border: none;
        padding-top: 14px;
        display: flex;
        flex-direction: column;
      }
    `}

  @media (min-width: ${Breakpoints.medium}) {
    left: 24px;
    right: auto;
    top: 76px;
    bottom: 24px;
    max-height: none;
    width: ${(p) => (p.$wide ? "min(820px, 64vw)" : "min(640px, 56vw)")};
    padding: 24px 26px 22px;
  }
`;

const Title = styled.h2`
  font-size: 22px;
  line-height: 1.2;
  margin: 8px 0 8px;
  color: #fff;

  @media (min-width: ${Breakpoints.medium}) {
    font-size: 26px;
  }
`;

const Lede = styled.p`
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
  max-width: 64ch;
`;

// Sticky so the next-step button is always reachable, however short the
// screen. The negative margins match StepPanel's padding.
const Footer = styled.div`
  position: sticky;
  bottom: -16px;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 18px -16px -16px;
  padding: 14px 16px 16px;
  background: rgb(10, 16, 18);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0 0 10px 10px;

  @media (min-width: ${Breakpoints.medium}) {
    bottom: -22px;
    margin: 18px -26px -22px;
    padding: 14px 26px 22px;
  }
`;

const Row = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
`;

const Legend = styled.div`
  display: flex;
  gap: 16px;
  font-family: ${mono};
  font-size: 11px;
  color: ${Colours.TextDim};
  margin: 0 0 10px;

  span::before {
    content: "";
    display: inline-block;
    width: 14px;
    height: 3px;
    border-radius: 2px;
    margin-right: 6px;
    vertical-align: middle;
    background: var(--c);
  }
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-top: 14px;

  @media (min-width: ${Breakpoints.large}) {
    grid-template-columns: 1fr 1.2fr;
  }
`;

const SubLabel = styled.div`
  font-family: ${mono};
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin-bottom: 8px;
`;

const GoalList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 13px;
`;

const Goal = styled.li<{ $done: boolean }>`
  display: flex;
  gap: 10px;
  align-items: baseline;
  padding: 4px 0;
  color: ${(p) => (p.$done ? Colours.TextRegular : Colours.TextMuted)};

  &::before {
    content: "${(p) => (p.$done ? "✓" : "○")}";
    font-family: ${mono};
    color: ${(p) => (p.$done ? OK_COLOUR : Colours.TextDim)};
    width: 12px;
  }
`;

const Console = styled.div`
  font-family: ${mono};
  font-size: 11.5px;
  line-height: 1.55;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 6px;
  padding: 10px 12px;
  height: 128px;
  overflow-y: auto;
`;

const levelColour = (level: LogLine["level"]) =>
  ({
    info: Colours.TextMuted,
    ok: OK_COLOUR,
    warn: "#FFB547",
    err: "#FF6B6B",
  })[level];

const ConsoleLine = styled.div<{ $level: LogLine["level"] }>`
  color: ${(p) => levelColour(p.$level)};

  &::before {
    content: "> ";
    color: ${Colours.TextDim};
  }
`;

export const LogConsole: React.FC<{
  lines: LogLine[];
  className?: string;
  style?: React.CSSProperties;
}> = ({ lines, className, style }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);
  return (
    <Console ref={ref} className={className} style={style} aria-live="polite">
      {lines.map((l) => (
        <ConsoleLine key={l.id} $level={l.level}>
          {l.text}
        </ConsoleLine>
      ))}
    </Console>
  );
};

const Progress = styled.div`
  font-family: ${mono};
  font-size: 12px;
  color: ${Colours.TextMuted};

  b {
    color: ${Colours.NeonBlue};
  }
`;

// ───────────────────────── Step 1: wiring ─────────────────────────

// On phones the board grows to fill whatever the header and footer leave,
// scaled to fit, so every port is on screen at once and a wire can be
// dragged end to end without scrolling.
const BoardArea = styled.div`
  @media (max-width: ${Breakpoints.medium}) {
    flex: 1 1 0;
    min-height: 360px;

    & > div {
      height: 100%;
    }
    & svg {
      height: 100%;
      max-height: none;
    }
  }
`;

const WideOnly = styled.span`
  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

const NarrowOnly = styled.span`
  display: none;

  @media (max-width: ${Breakpoints.medium}) {
    display: inline;
  }
`;

const HideOnPhone = styled.div`
  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

const BuildColumns = styled(Columns)`
  @media (max-width: ${Breakpoints.medium}) {
    margin-top: 8px;

    ${SubLabel} {
      display: none;
    }
    ${Console} {
      height: 52px;
      padding: 7px 10px;
      font-size: 11px;
    }
  }
`;

const BuildLede = styled(Lede)`
  @media (max-width: ${Breakpoints.medium}) {
    margin-top: 8px;
    margin-bottom: 8px;
    font-size: 13px;
  }
`;

const BuildFooter = styled(Footer)`
  @media (max-width: ${Breakpoints.medium}) {
    margin-top: 10px;
    padding-top: 10px;
    gap: 6px;
    flex-wrap: nowrap;

    ${Row} {
      gap: 6px;
      flex-wrap: nowrap;
    }
    button {
      padding: 9px 10px;
      font-size: 11.5px;
      white-space: nowrap;
    }
  }
`;

const PhoneHidden = styled.div`
  @media (max-width: ${Breakpoints.medium}) {
    display: none;
  }
`;

interface BuildStepProps {
  connected: Set<string>;
  log: LogLine[];
  onConnect: (def: ConnectionDef) => void;
  onMistake: (text: string, smoke: boolean) => void;
  onHover: (id: ComponentId | null) => void;
  onAutoWire: () => void;
  onReset: () => void;
  onBack: () => void;
  onNext: () => void;
}

export const BuildStep: React.FC<BuildStepProps> = ({
  connected,
  log,
  onConnect,
  onMistake,
  onHover,
  onAutoWire,
  onReset,
  onBack,
  onNext,
}) => {
  const [hint, setHint] = useState<ConnectionDef | null>(null);
  const missing = CONNECTIONS.filter((c) => !connected.has(connectionKey(c.a, c.b)));
  const done = missing.length === 0;
  const activeHint = hint && !connected.has(connectionKey(hint.a, hint.b)) ? hint : null;

  return (
    <StepPanel $wide $fullOnNarrow>
      <Kicker>Step 01 / 03 · Wire it up</Kicker>
      <PhoneHidden>
        <Title>Build the robot</Title>
      </PhoneHidden>
      <BuildLede>
        <WideOnly>
          A small autonomous survey boat, close to the ones I build. Drag (or
          tap) from port to port to run a wire. Get one wrong and you&apos;ll
          find out why.
        </WideOnly>
        <NarrowOnly>Tap one port, then another, to run a wire. Orange is power, blue is signal.</NarrowOnly>
      </BuildLede>
      <PhoneHidden>
        <Legend>
          <span style={{ "--c": POWER_COLOUR } as React.CSSProperties}>power</span>
          <span style={{ "--c": Colours.NeonBlue } as React.CSSProperties}>signal / data</span>
        </Legend>
      </PhoneHidden>
      <BoardArea>
        <WiringBoard
          connected={connected}
          hint={activeHint}
          onConnect={onConnect}
          onMistake={onMistake}
          onHover={onHover}
        />
      </BoardArea>
      <BuildColumns>
        <HideOnPhone>
          <SubLabel>Objectives</SubLabel>
          <GoalList>
            {GOALS.map((g) => {
              const conns = CONNECTIONS.filter((c) => c.goal === g.id);
              const ok = conns.every((c) => connected.has(connectionKey(c.a, c.b)));
              return (
                <Goal key={g.id} $done={ok}>
                  {g.label}
                </Goal>
              );
            })}
          </GoalList>
        </HideOnPhone>
        <div>
          <SubLabel>System log</SubLabel>
          <LogConsole lines={log} />
        </div>
      </BuildColumns>
      <BuildFooter>
        <Row>
          <GhostButton type="button" onClick={onBack} aria-label="Back">
            ←<WideOnly> Back</WideOnly>
          </GhostButton>
          <SmallButton type="button" disabled={done} onClick={() => setHint(missing[0] ?? null)}>
            Hint
          </SmallButton>
          <SmallButton type="button" disabled={done} onClick={onAutoWire}>
            Auto-wire<WideOnly> it for me</WideOnly>
          </SmallButton>
          <SmallButton type="button" disabled={connected.size === 0} onClick={onReset} aria-label="Reset">
            <WideOnly>Reset</WideOnly>
            <NarrowOnly>↺</NarrowOnly>
          </SmallButton>
        </Row>
        <Row>
          <Progress>
            <b>{CONNECTIONS.length - missing.length}</b>/{CONNECTIONS.length}
            <WideOnly> wires</WideOnly>
          </Progress>
          <PrimaryButton type="button" disabled={!done} onClick={onNext}>
            Next<WideOnly>: pick a controller</WideOnly> →
          </PrimaryButton>
        </Row>
      </BuildFooter>
    </StepPanel>
  );
};

// ───────────────────────── Step 2: controller ─────────────────────────

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;

  @media (min-width: ${Breakpoints.small}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Card = styled.button<{ $selected: boolean; $warn?: boolean }>`
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  padding: 14px 14px 12px;
  border-radius: 8px;
  background: ${(p) => (p.$selected ? "rgba(0, 239, 255, 0.08)" : "rgba(255,255,255,0.02)")};
  border: 1px solid ${(p) => (p.$selected ? Colours.NeonBlue : "rgba(255, 255, 255, 0.14)")};
  transition: border-color 0.15s, background 0.15s;

  &:hover {
    border-color: ${Colours.NeonBlue};
  }
  &:focus-visible {
    outline: 2px solid ${Colours.NeonBlue};
    outline-offset: 2px;
  }

  h3 {
    margin: 4px 0 6px;
    font-size: 16px;
    color: #fff;
  }
  p {
    margin: 0 0 8px;
    font-size: 13px;
    line-height: 1.5;
    color: ${Colours.TextMuted};
  }
`;

const Tag = styled.span<{ $warn?: boolean }>`
  font-family: ${mono};
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${(p) => (p.$warn ? "#FFB547" : Colours.NeonBlue)};
`;

const Tuning = styled.div`
  margin-top: 14px;
  padding: 14px;
  border-radius: 8px;
  border: 1px dashed rgba(0, 239, 255, 0.3);
  display: grid;
  gap: 12px;
`;

const SliderRow = styled.label`
  display: grid;
  grid-template-columns: 34px 1fr 44px;
  align-items: center;
  gap: 12px;
  font-family: ${mono};
  font-size: 12px;
  color: ${Colours.TextMuted};

  output {
    color: ${Colours.NeonBlue};
    text-align: right;
  }

  input[type="range"] {
    width: 100%;
    accent-color: ${Colours.NeonBlue};
  }
`;

const Presets = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  font-family: ${mono};
  font-size: 11px;
  color: ${Colours.TextDim};
`;

const MissionBrief = styled.div`
  margin: 0 0 16px;
  font-family: ${mono};
  font-size: 12px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
  ${css`
    b {
      color: #fff;
      font-weight: 600;
    }
  `}
`;

interface ControlStepProps {
  config: ControllerConfig;
  onChange: (cfg: ControllerConfig) => void;
  onBack: () => void;
  onDeploy: () => void;
}

export const PID_PRESETS: Array<{ name: string; kp: number; kd: number }> = [
  { name: "Tuned", kp: 2.4, kd: 0.8 },
  { name: "Twitchy", kp: 4.5, kd: 0 },
  { name: "Sluggish", kp: 0.5, kd: 1.4 },
];

export const ControlStep: React.FC<ControlStepProps> = ({ config, onChange, onBack, onDeploy }) => (
  <StepPanel>
    <Kicker>Step 02 / 03 · Autonomy</Kicker>
    <Title>Pick a controller</Title>
    <Lede>Decide how the boat steers. Each of the five buoys is a project of mine.</Lede>
    <MissionBrief>
      <b>Mission:</b> 5 buoys · ≈150 m · cross-current
    </MissionBrief>
    <CardGrid role="radiogroup" aria-label="Controller">
      {CONTROLLERS.map((c) => (
        <Card
          key={c.id}
          type="button"
          role="radio"
          aria-checked={config.id === c.id}
          $selected={config.id === c.id}
          onClick={() => onChange({ ...config, id: c.id })}
        >
          <Tag $warn={c.id === "bangbang"}>{c.tag}</Tag>
          <h3>{c.name}</h3>
          <p>{c.blurb}</p>
        </Card>
      ))}
    </CardGrid>
    {config.id === "pid" && (
      <Tuning>
        <SliderRow>
          Kp
          <input
            type="range"
            min={0.2}
            max={5}
            step={0.1}
            value={config.kp}
            onChange={(e) => onChange({ ...config, kp: Number(e.target.value) })}
          />
          <output>{config.kp.toFixed(1)}</output>
        </SliderRow>
        <SliderRow>
          Kd
          <input
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={config.kd}
            onChange={(e) => onChange({ ...config, kd: Number(e.target.value) })}
          />
          <output>{config.kd.toFixed(2)}</output>
        </SliderRow>
        <Presets>
          presets:
          {PID_PRESETS.map((p) => (
            <SmallButton
              key={p.name}
              type="button"
              $active={config.kp === p.kp && config.kd === p.kd}
              onClick={() => onChange({ ...config, kp: p.kp, kd: p.kd })}
            >
              {p.name}
            </SmallButton>
          ))}
        </Presets>
      </Tuning>
    )}
    <Footer>
      <GhostButton type="button" onClick={onBack}>
        ← Rewire
      </GhostButton>
      <PrimaryButton type="button" onClick={onDeploy}>
        Deploy ▶
      </PrimaryButton>
    </Footer>
  </StepPanel>
);
