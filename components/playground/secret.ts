/**
 * The post-mission secret: an uncharted rock field off the north-west edge
 * of the survey area, a pinger nobody put on the mission plan, and the thing
 * that lives there.
 *
 * Pure TypeScript like sim.ts (no three.js), so the layout and the kraken's
 * behaviour can be reasoned about on their own. World.ts draws it; RunHud
 * reads the rock layout for the sonar overlay on the minimap.
 */
import { BoatState, TOP_SPEED, clamp, wrapAngle } from "./sim";

// Centre of the rock field. The treasure sits on a flat rock right here.
export const COVE = { x: -30, z: 116 };

export const SECRET_KHZ = 42;
// The spectrogram spans 0–48 kHz over 64 rows.
export const SECRET_BIN = Math.round((SECRET_KHZ / 48) * 64);

// How close the boat has to get to the chest to "find" it.
export const TREASURE_RADIUS = 5;

// Collision radius of the boat, roughly half its length.
export const BOAT_RADIUS = 0.85;

export interface Rock {
  x: number;
  z: number;
  r: number; // collision (and visual) radius on the water line
  h: number; // how far it sticks up
  seed: number;
}

// The flat rock the chest sits on.
export const ISLET: Rock = { x: COVE.x, z: COVE.z, r: 2.2, h: 0.7, seed: 7 };

// Small deterministic PRNG, so the field is the same on every visit.
const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Every gap between rocks is at least this wide, so the boat (≈1.2 m across)
// can always thread through, but not without slowing down.
const MIN_GAP = 2.8;

const buildRocks = (): Rock[] => {
  const rand = mulberry32(42);
  const rocks: Rock[] = [];
  for (let tries = 0; tries < 400 && rocks.length < 24; tries++) {
    const a = rand() * Math.PI * 2;
    const d = 6 + rand() * 17;
    const r = 0.8 + rand() * rand() * 2.2;
    const x = COVE.x + Math.sin(a) * d;
    const z = COVE.z + Math.cos(a) * d;
    const clear = [ISLET, ...rocks].every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r + MIN_GAP);
    if (clear) rocks.push({ x, z, r, h: 0.7 + r * (0.6 + rand() * 0.9), seed: Math.floor(rand() * 1e6) });
  }
  return rocks;
};

export const ROCKS: Rock[] = buildRocks();
const OBSTACLES: Rock[] = [ISLET, ...ROCKS];

/**
 * Push the boat out of any rock it has run into and take away the part of
 * its velocity that was heading into the rock (with a little bounce).
 * Returns the impact speed, 0 if nothing was hit.
 */
export const collideRocks = (s: BoatState): number => {
  let impact = 0;
  for (const o of OBSTACLES) {
    const dx = s.x - o.x;
    const dz = s.z - o.z;
    const d = Math.hypot(dx, dz);
    const min = o.r + BOAT_RADIUS;
    if (d >= min || d === 0) continue;
    const nx = dx / d;
    const nz = dz / d;
    s.x = o.x + nx * min;
    s.z = o.z + nz * min;
    // World-frame velocity from surge (forward) and sway (to port).
    const fx = Math.sin(s.psi);
    const fz = Math.cos(s.psi);
    let vx = s.u * fx + s.v * fz;
    let vz = s.u * fz - s.v * fx;
    const vn = vx * nx + vz * nz;
    if (vn < 0) {
      vx -= nx * vn * 1.3;
      vz -= nz * vn * 1.3;
      s.u = vx * fx + vz * fz;
      s.v = vx * fz - vz * fx;
      impact = Math.max(impact, -vn);
    }
  }
  return impact;
};

// ───────────────────────── The kraken ─────────────────────────

// alert: it has noticed you, rears up and turns to face you before it
// lunges. That beat is the visitor's warning.
export type KrakenMode = "roam" | "alert" | "chase" | "return" | "dive";

export interface KrakenState {
  x: number;
  z: number;
  psi: number;
  speed: number;
  mode: KrakenMode;
  timer: number;
  wander: number;
}

export const KRAKEN = {
  roamRadius: 17, // circles the field at about this distance
  roamSpeed: 2.6,
  // Slower than the boat flat out, faster than the boat picking its way
  // through rocks.
  chaseSpeed: TOP_SPEED * 0.68,
  accel: 7,
  turnRate: 2.0, // rad/s; the boat turns tighter, so dodging works
  aggro: 18, // notices the boat inside this range
  alertTime: 0.7, // then rears up for this long before giving chase
  giveUp: 32, // stops chasing beyond this range…
  leash: 58, // …or if the chase drags it this far from home
  catchRadius: 3, // about where its arms reach
  diveTime: 4.5, // after a hit it sinks out of sight, so you can get away
};

export const createKraken = (): KrakenState => ({
  x: COVE.x + KRAKEN.roamRadius,
  z: COVE.z,
  psi: 0,
  speed: 0,
  mode: "roam",
  timer: 0,
  wander: Math.PI / 2,
});

// "chase" fires when it notices the boat (the start of the alert).
export type KrakenEvent = "chase" | "lost" | "caught" | null;

export const stepKraken = (k: KrakenState, boat: { x: number; z: number }, dt: number): KrakenEvent => {
  const dBoat = Math.hypot(boat.x - k.x, boat.z - k.z);
  const dHome = Math.hypot(COVE.x - k.x, COVE.z - k.z);
  const boatHome = Math.hypot(boat.x - COVE.x, boat.z - COVE.z);
  let event: KrakenEvent = null;

  if ((k.mode === "roam" || k.mode === "return") && dBoat < KRAKEN.aggro && boatHome < KRAKEN.leash) {
    k.mode = "alert";
    k.timer = KRAKEN.alertTime;
    event = "chase";
  } else if (k.mode === "alert") {
    k.timer -= dt;
    if (dBoat > KRAKEN.giveUp) {
      k.mode = "return";
      event = "lost";
    } else if (k.timer <= 0) {
      k.mode = "chase";
    }
  } else if (k.mode === "chase") {
    if (dBoat < KRAKEN.catchRadius) {
      k.mode = "dive";
      k.timer = KRAKEN.diveTime;
      event = "caught";
    } else if (dBoat > KRAKEN.giveUp || dHome > KRAKEN.leash) {
      k.mode = "return";
      event = "lost";
    }
  } else if (k.mode === "dive") {
    k.timer -= dt;
    if (k.timer <= 0) k.mode = "return";
  }
  if (k.mode === "return" && dHome < KRAKEN.roamRadius + 3) k.mode = "roam";

  // Where to head, and how fast.
  let tx: number;
  let tz: number;
  let vmax: number;
  if (k.mode === "chase" || k.mode === "alert") {
    tx = boat.x;
    tz = boat.z;
    // While alert it brakes and swings round to face the boat.
    vmax = k.mode === "chase" ? KRAKEN.chaseSpeed : 0;
  } else {
    // Patrol a wobbly circle around the field.
    k.wander += (dt * KRAKEN.roamSpeed) / KRAKEN.roamRadius;
    const r = KRAKEN.roamRadius + 4 * Math.sin(k.wander * 2.3);
    tx = COVE.x + Math.sin(k.wander) * r;
    tz = COVE.z + Math.cos(k.wander) * r;
    vmax = k.mode === "return" ? KRAKEN.roamSpeed * 2.2 : k.mode === "dive" ? KRAKEN.roamSpeed : KRAKEN.roamSpeed * 1.3;
  }

  const err = wrapAngle(Math.atan2(tx - k.x, tz - k.z) - k.psi);
  const maxTurn = KRAKEN.turnRate * dt;
  k.psi = wrapAngle(k.psi + clamp(err, -maxTurn, maxTurn));
  // Ease off while swinging round, so a hard turn by the boat buys time.
  const want = vmax * clamp(Math.cos(err) * 0.75 + 0.25, 0.2, 1);
  k.speed += clamp(want - k.speed, -KRAKEN.accel * dt, KRAKEN.accel * dt);
  k.x += Math.sin(k.psi) * k.speed * dt;
  k.z += Math.cos(k.psi) * k.speed * dt;
  return event;
};
