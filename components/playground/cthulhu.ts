/**
 * The edge of the world. Leave the survey area and a giant Cthulhu rises out
 * of the fog, wades over, plucks the boat off the water and eats it. There
 * is still a hard wall further out, but Cthulhu closes in seconds and the
 * wall is a good few seconds' drive past the edge, so nobody should ever
 * reach it.
 *
 * Pure TypeScript like sim.ts and secret.ts; World.ts draws it.
 */
import { TOP_SPEED, clamp, wrapAngle } from "./sim";

// The survey area: everything the mission and the rock field need, with
// some room to spare. Leave it and Cthulhu comes.
export const SAFE = { xMin: -72, xMax: 96, zMin: -40, zMax: 158 };

// The hard wall, well beyond where Cthulhu gets you.
export const HARD = { xMin: -125, xMax: 150, zMin: -95, zMax: 215 };

// The HUD warns inside this distance of the edge.
export const WARN_DISTANCE = 12;

// Signed distance to the edge of the survey area: positive inside.
export const edgeDistance = (x: number, z: number) =>
  Math.min(x - SAFE.xMin, SAFE.xMax - x, z - SAFE.zMin, SAFE.zMax - z);

// The outward direction of the nearest edge.
const outwardNormal = (x: number, z: number) => {
  const d = [x - SAFE.xMin, SAFE.xMax - x, z - SAFE.zMin, SAFE.zMax - z];
  const i = d.indexOf(Math.min(...d));
  return [
    { x: -1, z: 0 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    { x: 0, z: 1 },
  ][i];
};

// A point well inside the survey area, for reviving an eaten boat.
export const pullInside = (x: number, z: number, margin = 15) => ({
  x: clamp(x, SAFE.xMin + margin, SAFE.xMax - margin),
  z: clamp(z, SAFE.zMin + margin, SAFE.zMax - margin),
});

// wade: rising out of the sea and striding at the boat. grab: leaning in,
// claw reaching down. consume: the boat goes up to the face tentacles and
// in, then Cthulhu sinks back under. leave: the boat got back inside in
// time, so it stops, stares, and sinks.
export type CthulhuMode = "idle" | "wade" | "grab" | "consume" | "leave";

// (x, z) is the middle of the body; it faces along psi.
export interface CthulhuState {
  x: number;
  z: number;
  psi: number;
  speed: number;
  mode: CthulhuMode;
  t: number; // time in the current mode
}

export const CTHULHU = {
  spawnDistance: 80, // rises this far ahead, out in the fog
  wadeSpeed: TOP_SPEED * 1.5,
  accel: 25,
  turnRate: 1.8,
  reach: 24, // starts the grab when the boat is this close
  grabTime: 0.7, // the claw closes this long into the grab
  escapeMargin: 4, // how far back inside the boat must get to call it off
};

export const createCthulhu = (): CthulhuState => ({ x: 0, z: 0, psi: 0, speed: 0, mode: "idle", t: 0 });

export type CthulhuEvent = "spawn" | "caught" | "left" | null;

export const stepCthulhu = (
  c: CthulhuState,
  boat: { x: number; z: number; psi: number; u: number },
  dt: number
): CthulhuEvent => {
  c.t += dt;
  const edge = edgeDistance(boat.x, boat.z);
  const d = Math.hypot(boat.x - c.x, boat.z - c.z);

  switch (c.mode) {
    case "idle": {
      if (edge >= 0) return null;
      // Rise ahead of the boat if it's heading out, otherwise straight out
      // past the edge, so it looms in front of the camera.
      const n = outwardNormal(boat.x, boat.z);
      const fx = Math.sin(boat.psi);
      const fz = Math.cos(boat.psi);
      const out = fx * n.x + fz * n.z > 0.2;
      const ax = out ? fx : n.x;
      const az = out ? fz : n.z;
      c.x = boat.x + ax * CTHULHU.spawnDistance;
      c.z = boat.z + az * CTHULHU.spawnDistance;
      c.psi = Math.atan2(boat.x - c.x, boat.z - c.z);
      c.speed = 0;
      c.mode = "wade";
      c.t = 0;
      return "spawn";
    }
    case "wade": {
      if (edge > CTHULHU.escapeMargin) {
        c.mode = "leave";
        c.t = 0;
        return "left";
      }
      if (d < CTHULHU.reach) {
        c.mode = "grab";
        c.t = 0;
      }
      // Slow for the first moment while it heaves itself up.
      const vmax = CTHULHU.wadeSpeed * clamp(c.t / 0.8, 0.25, 1);
      steer(c, boat.x, boat.z, CTHULHU.turnRate, vmax, dt);
      return null;
    }
    case "grab": {
      // Close in to arm's length and hold there.
      steer(c, boat.x, boat.z, CTHULHU.turnRate * 2, d > 12 ? CTHULHU.wadeSpeed * 0.8 : 0, dt);
      if (c.t > CTHULHU.grabTime) {
        c.mode = "consume";
        c.t = 0;
        return "caught";
      }
      return null;
    }
    case "consume": {
      c.speed = Math.max(0, c.speed - 30 * dt);
      move(c, dt);
      if (c.t > 9) c.mode = "idle";
      return null;
    }
    case "leave": {
      c.speed = Math.max(0, c.speed - 20 * dt);
      move(c, dt);
      if (c.t > 5) c.mode = "idle";
      return null;
    }
  }
};

const steer = (c: CthulhuState, tx: number, tz: number, turnRate: number, vmax: number, dt: number) => {
  const err = wrapAngle(Math.atan2(tx - c.x, tz - c.z) - c.psi);
  c.psi = wrapAngle(c.psi + clamp(err, -turnRate * dt, turnRate * dt));
  c.speed += clamp(vmax - c.speed, -CTHULHU.accel * dt * 2, CTHULHU.accel * dt);
  move(c, dt);
};

const move = (c: CthulhuState, dt: number) => {
  c.x += Math.sin(c.psi) * c.speed * dt;
  c.z += Math.cos(c.psi) * c.speed * dt;
};
