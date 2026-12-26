import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import styled, { keyframes } from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import {
  CONNECTIONS,
  CONNECTION_BY_KEY,
  ConnectionDef,
  LINKS,
  PORT_BY_ID,
  STATIONS,
  connectionKey,
} from "./content";
import {
  CableSpec,
  ComponentId,
  ControllerConfig,
  MissionStats,
  Phase,
  TeleopInput,
  WorldEvent,
} from "./types";
import type { World } from "./World";
import { BuildStep, ControlStep, LogLine } from "./Steps";
import RunHud, { LostCard, MissionComplete } from "./RunHud";
import { Kicker, OK_COLOUR, PrimaryButton, fadeUp, isNarrow, mono } from "./ui";

// ───────────────────────── Stage ─────────────────────────

const Stage = styled.div`
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #071114;
  color: ${Colours.TextRegular};

  & > canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
`;

const LabelLayer = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  overflow: hidden;

  .station-label {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 4px 8px;
    border-radius: 3px;
    background: rgba(7, 17, 20, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.15);
    font-family: ${mono};
    font-size: 11px;
    color: ${Colours.TextMuted};
    white-space: nowrap;
    transition: opacity 0.2s;
    will-change: transform;
  }
  .station-label.active {
    border-color: ${Colours.NeonBlue};
    color: #fff;
  }
  .station-label.visited {
    border-color: rgba(125, 255, 176, 0.5);
    color: ${OK_COLOUR};
  }
  .station-num {
    color: ${Colours.NeonBlue};
  }
  .station-label.visited .station-num {
    color: ${OK_COLOUR};
  }
  .station-dist {
    color: ${Colours.TextDim};
  }
  .station-label.compact .station-name {
    display: none;
  }
`;

const Vignette = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(ellipse at 60% 50%, transparent 40%, rgba(3, 8, 10, 0.65) 100%);
`;

// ───────────────────────── Top bar ─────────────────────────

const TopBar = styled.div`
  position: absolute;
  z-index: 7;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  font-family: ${mono};
  font-size: 12px;
  letter-spacing: 0.06em;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }

  @media (min-width: ${Breakpoints.medium}) {
    padding: 18px 24px;
  }
`;

const Brand = styled.button`
  all: unset;
  cursor: pointer;
  color: #fff;
  letter-spacing: 0.08em;

  span {
    color: ${Colours.TextDim};
  }
`;

const Stepper = styled.ol`
  display: none;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 18px;
  color: ${Colours.TextDim};

  @media (min-width: ${Breakpoints.medium}) {
    display: flex;
  }
`;

const StepItem = styled.li<{ $state: "done" | "now" | "todo" }>`
  color: ${(p) => (p.$state === "now" ? Colours.NeonBlue : p.$state === "done" ? OK_COLOUR : Colours.TextDim)};
`;

const ExitLink = styled(Link)`
  color: ${Colours.TextMuted};
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 7px 12px;
  border-radius: 3px;
  background: rgba(7, 17, 20, 0.6);

  &:hover {
    color: ${Colours.NeonBlue};
    border-color: ${Colours.NeonBlue};
  }
`;

// ───────────────────────── Landing ─────────────────────────

const LandingWrap = styled.div`
  position: absolute;
  z-index: 5;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: 0 18px 28px;
  pointer-events: none;
  background: linear-gradient(to top, rgba(4, 10, 12, 0.92) 0%, rgba(4, 10, 12, 0.6) 45%, transparent 75%);

  @media (min-width: ${Breakpoints.medium}) {
    align-items: center;
    padding: 0 6vw;
    background: linear-gradient(90deg, rgba(4, 10, 12, 0.9) 0%, rgba(4, 10, 12, 0.55) 40%, transparent 70%);
  }
`;

const LandingInner = styled.div`
  max-width: 560px;
  pointer-events: auto;
  animation: ${fadeUp} 0.8s ease both;
`;

const Name = styled.h1`
  font-size: clamp(38px, 6.2vw, 68px);
  line-height: 1;
  letter-spacing: -0.02em;
  margin: 14px 0 14px;
  color: #fff;
`;

const Role = styled.p`
  margin: 0 0 14px;
  font-size: clamp(18px, 2.2vw, 23px);
  line-height: 1.35;
  color: #fff;

  em {
    font-style: normal;
    color: ${Colours.NeonBlue};
  }
`;

const Pitch = styled.p`
  margin: 0 0 26px;
  font-size: 15px;
  line-height: 1.65;
  color: ${Colours.TextMuted};
  max-width: 50ch;
`;

const CtaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 239, 255, 0.45); }
  50% { box-shadow: 0 0 0 10px rgba(0, 239, 255, 0); }
`;

const PlayButton = styled(PrimaryButton)`
  font-size: 14px;
  padding: 15px 24px;
  animation: ${glow} 2.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const StraightLink = styled(Link)`
  font-family: ${mono};
  font-size: 14px;
  letter-spacing: 0.03em;
  padding: 14px 22px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;
  text-decoration: none;
  transition: border-color 0.15s, color 0.15s;

  &:hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
  &:focus-visible {
    outline: 2px solid ${Colours.NeonBlue};
    outline-offset: 3px;
  }
`;

const Fineprint = styled.div`
  margin-top: 18px;
  font-family: ${mono};
  font-size: 11px;
  color: ${Colours.TextDim};
  line-height: 1.6;
`;

const Specs = styled.div`
  display: none;
  position: absolute;
  z-index: 5;
  right: 24px;
  bottom: 24px;
  font-family: ${mono};
  font-size: 11px;
  line-height: 1.8;
  color: ${Colours.TextDim};
  text-align: right;
  pointer-events: none;

  b {
    color: ${Colours.TextMuted};
    font-weight: 400;
  }

  @media (min-width: ${Breakpoints.large}) {
    display: block;
  }
`;


// ───────────────────────── Component ─────────────────────────

const DEFAULT_CONFIG: ControllerConfig = { id: "teleop", kp: 2.4, kd: 0.8 };
const NO_INPUT: TeleopInput = { up: false, down: false, left: false, right: false };
const BRAKE: TeleopInput = { ...NO_INPUT, brake: true };

const KEYMAP: Record<string, keyof TeleopInput> = {
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

let logId = 0;
const line = (text: string, level: LogLine["level"] = "info"): LogLine => ({ id: ++logId, text, level });

export const Playground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const [phase, setPhase] = useState<Phase>("landing");
  const [connected, setConnected] = useState<Set<string>>(new Set());
  const [buildLog, setBuildLog] = useState<LogLine[]>([]);
  const [runLog, setRunLog] = useState<LogLine[]>([]);
  const [smoke, setSmoke] = useState(0);
  const [config, setConfig] = useState<ControllerConfig>(DEFAULT_CONFIG);
  const [activeStation, setActiveStation] = useState<number | null>(null);
  const [stats, setStats] = useState<MissionStats | null>(null);
  const [camMode, setCamMode] = useState<"chase" | "overview">("chase");
  const [teleop, setTeleop] = useState<TeleopInput>(NO_INPUT);
  const [treasureOpen, setTreasureOpen] = useState(false);
  const [treasureFound, setTreasureFound] = useState(false);
  const [lostCause, setLostCause] = useState<"kraken" | "cthulhu">("kraken");
  const autoTimers = useRef<number[]>([]);
  // Which phase the kraken ended, so a ghost revive can pick it back up.
  const phaseRef = useRef<Phase>(phase);
  const lostFrom = useRef<Phase>("run");
  // Mirrors `connected` so rapid connects (auto-wire) never race.
  const connectedRef = useRef(connected);

  // Boot the 3D world on the client only.
  useEffect(() => {
    let disposed = false;
    let instance: World | null = null;
    import("./World")
      .then(({ World: WorldClass }) => {
        if (disposed || !canvasRef.current || !labelRef.current) return;
        try {
          instance = new WorldClass(canvasRef.current, labelRef.current, STATIONS);
          setWorld(instance);
        } catch (err) {
          console.error(err);
          setWebglFailed(true);
        }
      })
      .catch(() => setWebglFailed(true));
    return () => {
      disposed = true;
      instance?.dispose();
      autoTimers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handleWorldEvent = useCallback((e: WorldEvent) => {
    if (e.type === "log") {
      setRunLog((l) => [...l.slice(-60), line(e.text, e.level ?? "info")]);
    } else if (e.type === "station") {
      // Drop whatever was held (a finger on the joystick vanishes with it).
      setTeleop(NO_INPUT);
      setActiveStation(e.index);
    } else if (e.type === "complete") {
      setActiveStation(null);
      setStats(e.stats);
      setPhase("complete");
    } else if (e.type === "treasure") {
      setTeleop(NO_INPUT);
      setTreasureOpen(true);
      setTreasureFound(true);
    } else if (e.type === "destroyed") {
      lostFrom.current = phaseRef.current;
      setLostCause(e.cause);
      setActiveStation(null);
      setTreasureOpen(false);
      setTeleop(NO_INPUT);
      setPhase("lost");
    }
  }, []);

  useEffect(() => {
    if (!world) return;
    const off = world.on(handleWorldEvent);
    return () => {
      off();
    };
  }, [world, handleWorldEvent]);

  // Keep the world's phase and the boat's wiring in step with React.
  useEffect(() => {
    phaseRef.current = phase;
    world?.setPhase(phase);
  }, [world, phase]);

  const wiredComponents = useMemo(() => {
    const ids = new Set<ComponentId>();
    const cables: CableSpec[] = [];
    connected.forEach((key) => {
      const def = CONNECTION_BY_KEY[key];
      const a = PORT_BY_ID[def.a].node;
      const b = PORT_BY_ID[def.b].node;
      ids.add(a);
      ids.add(b);
      cables.push({ from: a, to: b, kind: def.kind });
    });
    return { ids, cables };
  }, [connected]);

  useEffect(() => {
    if (!world || phase === "landing") return;
    world.setWired(wiredComponents.ids, wiredComponents.cables);
  }, [world, phase, wiredComponents]);

  // Frame the boat in whatever part of the screen the UI leaves free.
  useEffect(() => {
    if (!world) return;
    const update = () => {
      const narrow = isNarrow();
      if (phase === "landing") world.setFraming(narrow ? 0 : 0.2, narrow ? -0.2 : 0);
      else if (phase === "build" || phase === "control") world.setFraming(narrow ? 0 : 0.3, narrow ? -0.27 : 0);
      else world.setFraming(0, 0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [world, phase]);

  useEffect(() => {
    world?.setController(config);
  }, [world, config]);
  useEffect(() => {
    world?.setCamMode(camMode);
  }, [world, camMode]);
  // While a card is open the boat brakes and ignores the controls, so it is
  // still where you left it when you close the card.
  const inputPaused = activeStation !== null || treasureOpen;
  useEffect(() => {
    world?.setTeleop(inputPaused ? BRAKE : teleop);
  }, [world, teleop, inputPaused]);
  // Nobody gets eaten while reading a card.
  useEffect(() => {
    world?.setKrakenFrozen(activeStation !== null || treasureOpen);
  }, [world, activeStation, treasureOpen]);

  const resumeMission = useCallback(() => {
    setActiveStation(null);
    world?.resume();
  }, [world]);

  // Keyboard: driving in manual mode, camera toggle, and closing cards.
  useEffect(() => {
    if (phase !== "run" && phase !== "explore") return;
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const key = KEYMAP[e.code];
      if (key && config.id === "teleop") {
        e.preventDefault();
        setTeleop((t) => (t[key] ? t : { ...t, [key]: true }));
      } else if (e.code === "KeyC") {
        setCamMode((m) => (m === "chase" ? "overview" : "chase"));
      } else if (e.code === "Escape" && activeStation !== null) {
        resumeMission();
      } else if (e.code === "Escape" && treasureOpen) {
        setTreasureOpen(false);
      }
    };
    const up = (e: KeyboardEvent) => {
      const key = KEYMAP[e.code];
      if (key) setTeleop((t) => ({ ...t, [key]: false }));
    };
    const blur = () => setTeleop(NO_INPUT);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [phase, config.id, activeStation, resumeMission, treasureOpen]);

  // ───────────── actions ─────────────

  const startBuild = () => {
    connectedRef.current = new Set();
    setConnected(connectedRef.current);
    setBuildLog([
      line("USV-01 bench session started."),
      line("Nothing is connected. Start with power: where does the energy come from?", "warn"),
    ]);
    setSmoke(0);
    setPhase("build");
  };

  const goLanding = () => {
    autoTimers.current.forEach((t) => window.clearTimeout(t));
    setActiveStation(null);
    setPhase("landing");
  };

  const handleConnect = useCallback((def: ConnectionDef) => {
    const key = connectionKey(def.a, def.b);
    if (connectedRef.current.has(key)) return;
    const next = new Set(connectedRef.current);
    next.add(key);
    connectedRef.current = next;
    setConnected(next);
    const lines = [line(def.log, "ok")];
    if (next.size === CONNECTIONS.length) {
      lines.push(line("System check passed. All rails nominal, all links up.", "ok"));
    }
    setBuildLog((l) => [...l.slice(-40), ...lines]);
  }, []);

  const handleMistake = useCallback((text: string, isSmoke: boolean) => {
    if (isSmoke) setSmoke((n) => n + 1);
    setBuildLog((l) => [...l.slice(-40), line(text, isSmoke ? "err" : "warn")]);
  }, []);

  const handleHover = useCallback((id: ComponentId | null) => world?.setHighlight(id), [world]);

  const autoWire = () => {
    autoTimers.current.forEach((t) => window.clearTimeout(t));
    const missing = CONNECTIONS.filter((c) => !connectedRef.current.has(connectionKey(c.a, c.b)));
    setBuildLog((l) => [...l, line("Auto-wire: the intern is on it…")]);
    autoTimers.current = missing.map((def, i) => window.setTimeout(() => handleConnect(def), 260 * (i + 1)));
  };

  const resetWiring = () => {
    autoTimers.current.forEach((t) => window.clearTimeout(t));
    connectedRef.current = new Set();
    setConnected(connectedRef.current);
    setBuildLog((l) => [...l, line("All wires pulled. Fresh start.", "warn")]);
  };

  const deploy = () => {
    if (!world) return;
    setRunLog([]);
    setStats(null);
    setActiveStation(null);
    setTreasureOpen(false);
    setTeleop(NO_INPUT);
    setCamMode("chase");
    world.startRun(config);
    setPhase("run");
  };

  const replay = () => {
    setStats(null);
    setPhase("control");
  };

  // Post-mission free roam: go find the mystery pinger.
  const investigate = () => {
    if (!world) return;
    setTreasureOpen(false);
    setTeleop(NO_INPUT);
    setCamMode("chase");
    setConfig((c) => ({ ...c, id: "teleop" }));
    world.startExplore();
    setPhase("explore");
  };

  // Mortal again. A death in free roam restarts free roam from the dock
  // rather than the whole mission.
  const retry = () => {
    if (lostFrom.current === "explore" && world) {
      world.respawnAtDock();
      investigate();
    } else {
      deploy();
    }
  };

  const revive = () => {
    world?.revive();
    setPhase(lostFrom.current);
  };

  const backToDebrief = () => {
    setTreasureOpen(false);
    setTeleop(NO_INPUT);
    setPhase("complete");
  };

  const stepState = (step: Phase): "done" | "now" | "todo" => {
    const order: Phase[] = ["build", "control", "run"];
    const cur = order.indexOf(phase === "complete" ? "run" : phase);
    const idx = order.indexOf(step);
    if (phase === "lost") return step === "run" ? "now" : "done";
    if (phase === "complete" || phase === "explore") return "done";
    return idx < cur ? "done" : idx === cur ? "now" : "todo";
  };

  const playable = !!world && !webglFailed;

  return (
    <Stage>
      <canvas ref={canvasRef} aria-hidden="true" />
      <Vignette />
      <LabelLayer ref={labelRef} />

      <TopBar>
        <Brand type="button" onClick={goLanding} aria-label="Back to the start">
          GRIFFIN STAPLES <span>/ USV-01</span>
        </Brand>
        {phase !== "landing" && (
          <Stepper>
            <StepItem $state={stepState("build")}>01 Wire</StepItem>
            <StepItem $state={stepState("control")}>02 Control</StepItem>
            <StepItem $state={stepState("run")}>03 Deploy</StepItem>
          </Stepper>
        )}
        <ExitLink href={LINKS.site}>{phase === "landing" ? "Skip to site →" : "Exit to site →"}</ExitLink>
      </TopBar>

      {phase === "landing" && (
        <>
          <LandingWrap>
            <LandingInner>
              <Kicker>Generalist roboticist · Vancouver, BC</Kicker>
              <Name>Griffin Staples</Name>
              <Role>
                I build robots end to end: <em>CAD, power, firmware, autonomy and edge ML</em>,
                then take them out on the water.
              </Role>
              <Pitch>
                Want the hands-on version? Wire up this survey boat, pick its
                controller and send it out to five buoys. Each buoy is a project
                of mine. It takes about two minutes.
              </Pitch>
              <CtaRow>
                <PlayButton type="button" onClick={startBuild} disabled={!playable}>
                  ▶ Play the interactive build
                </PlayButton>
                <StraightLink href={LINKS.site}>Give it to me straight →</StraightLink>
              </CtaRow>
              <Fineprint>
                {webglFailed
                  ? "Your browser can't run the 3D view (WebGL is unavailable), but the straight version has everything."
                  : !world
                    ? "Loading the simulator…"
                    : "Best on a laptop or desktop · works with touch too"}
              </Fineprint>
            </LandingInner>
          </LandingWrap>
          <Specs>
            <div>
              <b>USV-01</b> · twin-hull survey vehicle
            </div>
            <div>2× brushless thrusters · differential thrust</div>
            <div>GPS + IMU · bow camera · hydrophone</div>
            <div>edge computer + real-time autopilot</div>
          </Specs>
        </>
      )}

      {phase === "build" && (
        <BuildStep
          connected={connected}
          log={buildLog}
          onConnect={handleConnect}
          onMistake={handleMistake}
          onHover={handleHover}
          onAutoWire={autoWire}
          onReset={resetWiring}
          onBack={goLanding}
          onNext={() => {
            world?.setHighlight(null);
            setPhase("control");
          }}
        />
      )}

      {phase === "control" && (
        <ControlStep config={config} onChange={setConfig} onBack={() => setPhase("build")} onDeploy={deploy} />
      )}

      {(phase === "run" || phase === "explore") && world && (
        <RunHud
          world={world}
          stations={STATIONS}
          config={config}
          onConfigChange={setConfig}
          camMode={camMode}
          onCamMode={setCamMode}
          log={runLog}
          teleop={teleop}
          onTeleop={setTeleop}
          activeStation={activeStation}
          onContinue={resumeMission}
          explore={phase === "explore"}
          treasureOpen={treasureOpen}
          onCloseTreasure={() => setTreasureOpen(false)}
          onDebrief={backToDebrief}
        />
      )}

      {phase === "lost" && <LostCard cause={lostCause} onRevive={revive} onRetry={retry} />}

      {phase === "complete" && stats && (
        <MissionComplete
          stations={STATIONS}
          stats={stats}
          smoke={smoke}
          onReplay={replay}
          onInvestigate={investigate}
          treasureFound={treasureFound}
        />
      )}
    </Stage>
  );
};

export default Playground;
