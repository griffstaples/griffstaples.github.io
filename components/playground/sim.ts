/**
 * A small differential-thrust surface-vehicle model plus the four
 * controllers the visitor can pick from. Pure TypeScript, no three.js, so
 * it can be reasoned about (and tested) on its own.
 *
 * Conventions: positions are (x, z) in metres on the water plane. Heading
 * psi is in radians, with the bow pointing along (sin psi, cos psi), so
 * psi = 0 points +z and increasing psi turns the bow toward +x (a turn to
 * port). Thruster commands are in [-1, 1].
 */
import { ControllerConfig, TeleopInput } from "./types";

export interface BoatState {
  x: number;
  z: number;
  psi: number;
  u: number; // surge speed, m/s
  v: number; // sideslip speed (to port), m/s
  r: number; // yaw rate, rad/s
  tl: number; // actual (lagged) left thrust
  tr: number; // actual (lagged) right thrust
  battery: number; // %
  distance: number; // m travelled
}

export interface Command {
  surge: number;
  yaw: number;
}

export const BOAT = {
  accel: 15.0, // m/s² at full surge
  reverseFactor: 0.6,
  dragU: 1.0, // 1/s → top speed accel/dragU = 15 m/s; coasts ≈ u/dragU metres
  turnDrag: 0.1, // extra surge drag while turning hard
  yawGain: 8.0, // rad/s² at full differential thrust
  dragR: 2.2, // 1/s → max yaw rate ≈ 3.6 rad/s, settles in ~0.5 s
  slip: 0.14, // how much the hull slides outward in a turn
  dragV: 2.2, // 1/s, how fast that slide dies away
  thrustTau: 0.07, // s, ESC + prop spin-up lag
};

export const TOP_SPEED = BOAT.accel / BOAT.dragU;

export const ARRIVAL_RADIUS = 3;

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export const wrapAngle = (a: number) => {
  let x = (a + Math.PI) % (2 * Math.PI);
  if (x < 0) x += 2 * Math.PI;
  return x - Math.PI;
};

export const createBoat = (): BoatState => ({
  x: 0,
  z: 0,
  psi: 0,
  u: 0,
  v: 0,
  r: 0,
  tl: 0,
  tr: 0,
  battery: 100,
  distance: 0,
});

// A gentle, slowly varying current. Strong enough that heading-only control
// visibly drifts off the straight line between waypoints.
export const currentAt = (t: number) => ({
  x: 0.32 + 0.12 * Math.sin(t * 0.11),
  z: -0.12 + 0.06 * Math.cos(t * 0.07),
});

export const stepBoat = (s: BoatState, cmd: Command, dt: number, t: number) => {
  const tlCmd = clamp(cmd.surge - cmd.yaw, -1, 1);
  const trCmd = clamp(cmd.surge + cmd.yaw, -1, 1);
  const lag = 1 - Math.exp(-dt / BOAT.thrustTau);
  s.tl += (tlCmd - s.tl) * lag;
  s.tr += (trCmd - s.tr) * lag;

  const surgeEff = (s.tl + s.tr) / 2;
  const yawEff = (s.tr - s.tl) / 2;
  const push = surgeEff < 0 ? surgeEff * BOAT.reverseFactor : surgeEff;

  s.u +=
    (BOAT.accel * push - (BOAT.dragU + BOAT.turnDrag * Math.abs(s.r)) * s.u) *
    dt;
  s.r += (BOAT.yawGain * yawEff - BOAT.dragR * s.r) * dt;
  // Turning at speed throws the hull outward a little: a short, fun drift.
  s.v += (-BOAT.slip * s.u * s.r - BOAT.dragV * s.v) * dt;
  s.psi = wrapAngle(s.psi + s.r * dt);

  const c = currentAt(t);
  const sin = Math.sin(s.psi);
  const cos = Math.cos(s.psi);
  // Forward is (sin, cos); port is (cos, -sin).
  s.x += (s.u * sin + s.v * cos + c.x) * dt;
  s.z += (s.u * cos - s.v * sin + c.z) * dt;
  s.distance += Math.abs(s.u) * dt;

  const load = (Math.abs(s.tl) + Math.abs(s.tr)) / 2;
  s.battery = Math.max(4, s.battery - (0.04 + 0.22 * load) * dt);
};

export interface Leg {
  from: { x: number; z: number };
  to: { x: number; z: number };
}

// Signed cross-track error from the straight line of the current leg.
export const crossTrack = (s: BoatState, leg: Leg) => {
  const dx = leg.to.x - leg.from.x;
  const dz = leg.to.z - leg.from.z;
  const len = Math.hypot(dx, dz) || 1;
  return ((s.x - leg.from.x) * dz - (s.z - leg.from.z) * dx) / len;
};

// Approach speed profile. With the thrust cut, the hull coasts about
// u / dragU metres, so the target speed falls off with distance to go and
// the boat arrives at a crawl instead of sailing past the buoy.
export const APPROACH = { gain: 0.6, crawl: 1.0 }; // (m/s per m), m/s

// Surge command that tracks the approach speed: a feedforward for the
// speed drag balances, plus a correction that brakes with reverse thrust
// when coming in too fast. `cap` (0..1) scales the cruise speed.
const approachSurge = (s: BoatState, dist: number, cap = 1) => {
  const vDes = Math.min(TOP_SPEED * cap, APPROACH.crawl + dist * APPROACH.gain);
  return clamp((vDes * BOAT.dragU) / BOAT.accel + 0.25 * (vDes - s.u), -0.6, 1);
};

const pidCommand = (s: BoatState, leg: Leg, cfg: ControllerConfig): Command => {
  const dx = leg.to.x - s.x;
  const dz = leg.to.z - s.z;
  const dist = Math.hypot(dx, dz);
  const e = wrapAngle(Math.atan2(dx, dz) - s.psi);
  const yaw = clamp(cfg.kp * e - cfg.kd * s.r, -1, 1);
  // Slow down while the bow is still swinging round onto the waypoint.
  const surge = approachSurge(s, dist, clamp(Math.cos(e), 0, 1));
  return { surge, yaw };
};

export const PURSUIT_LOOKAHEAD = 6;

const pursuitCommand = (s: BoatState, leg: Leg): Command => {
  const sx = leg.to.x - leg.from.x;
  const sz = leg.to.z - leg.from.z;
  const len = Math.hypot(sx, sz) || 1;
  const ux = sx / len;
  const uz = sz / len;
  const along = clamp(
    (s.x - leg.from.x) * ux + (s.z - leg.from.z) * uz,
    0,
    len,
  );
  const reach = Math.min(along + PURSUIT_LOOKAHEAD, len);
  const gx = leg.from.x + ux * reach;
  const gz = leg.from.z + uz * reach;

  const toGoalX = gx - s.x;
  const toGoalZ = gz - s.z;
  const ld = Math.max(Math.hypot(toGoalX, toGoalZ), 0.5);
  const alpha = wrapAngle(Math.atan2(toGoalX, toGoalZ) - s.psi);

  // Pure pursuit: the arc through the lookahead point has curvature
  // 2·sin(alpha)/Ld, so the yaw rate we want is v·kappa.
  const v = Math.max(s.u, 0.8);
  const rDes = clamp((v * 2 * Math.sin(alpha)) / ld, -2, 2);
  const feedForward = (rDes * BOAT.dragR) / BOAT.yawGain;
  const yaw = clamp(feedForward + 1.4 * (rDes - s.r), -1, 1);

  const dist = Math.hypot(leg.to.x - s.x, leg.to.z - s.z);
  const surge = Math.abs(alpha) > Math.PI / 2 ? 0.15 : approachSurge(s, dist, 0.9);
  return { surge, yaw };
};

const bangBangCommand = (s: BoatState, leg: Leg): Command => {
  const dx = leg.to.x - s.x;
  const dz = leg.to.z - s.z;
  const dist = Math.hypot(dx, dz);
  const e = wrapAngle(Math.atan2(dx, dz) - s.psi);
  const yaw = Math.abs(e) > 0.05 ? Math.sign(e) : 0;
  return { surge: dist < 5 ? 0.45 : 0.8, yaw };
};

// Touch joystick tuning. Keyboard input never goes through this.
export const STICK = {
  yaw: 0.75, // full sideways ≈ 2.7 rad/s spin
  turnSlow: 0.85, // how much a hard turn takes off the throttle
};

const brakeCommand = (s: BoatState): Command => ({
  surge: clamp(-0.12 * s.u, -0.5, 0),
  yaw: clamp(-0.8 * s.r, -1, 1),
});

export const teleopCommand = (input: TeleopInput, s: BoatState): Command => {
  const keys = input.up || input.down || input.left || input.right;
  if (!keys && (input.stickX !== undefined || input.stickY !== undefined)) {
    // Joystick: turning takes priority over throttle, so a hard turn slows
    // the boat and tightens the circle instead of saturating a thruster.
    const yaw = -(input.stickX ?? 0) * STICK.yaw;
    const sy = input.stickY ?? 0;
    const throttle = sy >= 0 ? sy : sy * 0.7;
    const cap = Math.max(0, 1 - Math.abs(yaw) * STICK.turnSlow / STICK.yaw);
    return { surge: Math.sign(throttle) * Math.min(Math.abs(throttle), Math.max(cap, 0.15)), yaw };
  }
  if (!keys && input.brake) return brakeCommand(s);
  return {
    surge: (input.up ? 1 : 0) - (input.down ? 0.7 : 0),
    yaw: (input.left ? 1 : 0) - (input.right ? 1 : 0),
  };
};

export const autoCommand = (
  s: BoatState,
  leg: Leg,
  cfg: ControllerConfig,
  holding: boolean,
): Command => {
  if (holding) {
    // Station-keeping: creep back toward the buoy if the current pushes
    // the boat away, otherwise just damp out any rotation.
    const dist = Math.hypot(leg.to.x - s.x, leg.to.z - s.z);
    if (dist > ARRIVAL_RADIUS * 0.9) {
      const c = pidCommand(s, leg, { id: "pid", kp: 1.4, kd: 0.9 });
      return { surge: Math.min(c.surge, 0.3), yaw: c.yaw };
    }
    // On station: brake to a stop and damp out any rotation.
    return { surge: clamp(-0.15 * s.u, -0.5, 0), yaw: clamp(-0.8 * s.r, -1, 1) };
  }
  switch (cfg.id) {
    case "pursuit":
      return pursuitCommand(s, leg);
    case "bangbang":
      return bangBangCommand(s, leg);
    case "pid":
    default:
      return pidCommand(s, leg, cfg);
  }
};
