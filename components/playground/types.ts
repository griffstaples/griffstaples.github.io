// Shared types for the interactive landing page ("the playground").

// "explore" is the optional free roam after the debrief: find the mystery
// pinger in the rock field. "lost" is what happens if the kraken gets you.
export type Phase = "landing" | "build" | "control" | "run" | "complete" | "explore" | "lost";

// Every robot component is both a node on the wiring board and a part of
// the 3D vehicle, so they share one id.
export type ComponentId =
  | "battery"
  | "power"
  | "mcu"
  | "computer"
  | "thrusters"
  | "gps"
  | "camera"
  | "hydrophone";

export type ControllerId = "pid" | "pursuit" | "bangbang" | "teleop";

export interface ControllerConfig {
  id: ControllerId;
  kp: number;
  kd: number;
}

export interface TeleopInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  // Analog stick (touch joystick), each -1..1: x is right, y is forward.
  stickX?: number;
  stickY?: number;
  // Touch joystick released (or input paused): actively brake to a stop
  // rather than coasting.
  brake?: boolean;
}

export type WireKind = "power" | "signal";

// A wire that has been connected, as the 3D model needs to know it.
export interface CableSpec {
  from: ComponentId;
  to: ComponentId;
  kind: WireKind;
}

export interface PipDetection {
  // Normalised to the picture-in-picture viewport, 0..1 from top-left.
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  conf: number;
}

export interface Telemetry {
  x: number;
  z: number;
  psi: number;
  u: number;
  r: number;
  tl: number;
  tr: number;
  battery: number;
  distance: number;
  elapsed: number;
  xte: number;
  distToTarget: number;
  targetIndex: number;
  visited: boolean[];
  holding: boolean;
  trail: Array<[number, number]>;
  detections: PipDetection[];
  // Strength (0..1) and spectrogram bin of the active pinger as heard on the
  // hydrophone, plus its bearing relative to the bow (degrees).
  pingStrength: number;
  pingBin: number;
  pingBearing: number;
  // The mystery pinger sweeps (chirps) instead of holding one tone.
  pingChirp: boolean;
  ghost: boolean;
  // Distance to the edge of the survey area (negative outside it).
  edge: number;
  cthulhu: { x: number; z: number; dist: number } | null;
  // Strength of the mystery pinger heard faintly during the mission.
  secretPing: number;
  secret: SecretTelemetry | null;
}

export interface SecretTelemetry {
  kraken: { x: number; z: number; mode: "roam" | "alert" | "chase" | "return" | "dive"; dist: number };
  found: boolean;
}

export interface MissionStats {
  elapsed: number;
  distance: number;
  battery: number;
  controller: ControllerId;
}

export type WorldEvent =
  | { type: "station"; index: number }
  | { type: "complete"; stats: MissionStats }
  | { type: "treasure" }
  | { type: "destroyed"; cause: "kraken" | "cthulhu" }
  | { type: "log"; text: string; level?: "info" | "ok" | "warn" };
