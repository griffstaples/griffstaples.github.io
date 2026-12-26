/**
 * The edge of the world. Leave the survey area and a giant shark comes out
 * of the fog and swallows the boat whole. There is still a hard wall
 * further out, but the shark closes in seconds and the wall is a good few
 * seconds' drive past the edge, so nobody should ever reach it.
 *
 * Pure TypeScript like sim.ts and secret.ts; World.ts draws it.
 */
import { TOP_SPEED, clamp, wrapAngle } from "./sim";

// The survey area: everything the mission and the rock field need, with
// some room to spare. Leave it and the shark comes.
export const SAFE = { xMin: -72, xMax: 96, zMin: -40, zMax: 158 };

// The hard wall, well beyond where the shark gets you.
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

// A point well inside the survey area, for reviving a swallowed boat.
export const pullInside = (x: number, z: number, margin = 15) => ({
  x: clamp(x, SAFE.xMin + margin, SAFE.xMax - margin),
  z: clamp(z, SAFE.zMin + margin, SAFE.zMax - margin),
});

// hunt: fin up, charging. lunge: out of the water, jaws open.
// swallow: jaws shut, arcing back under. leave: the boat got back inside in
// time, so it turns away and sinks.
export type SharkMode = "idle" | "hunt" | "lunge" | "swallow" | "leave";

// (x, z) is the tip of the snout; the body trails behind along -heading.
export interface SharkState {
  x: number;
  z: number;
  psi: number;
  speed: number;
  mode: SharkMode;
  t: number; // time in the current mode
}

export const SHARK = {
  spawnDistance: 60, // appears this far ahead, out in the fog
  huntSpeed: TOP_SPEED * 1.6,
  accel: 30,
  turnRate: 2.6,
  lungeRange: 12,
  catchRange: 2.6,
  escapeMargin: 4, // how far back inside the boat must get to call it off
  length: 14,
};

export const createShark = (): SharkState => ({ x: 0, z: 0, psi: 0, speed: 0, mode: "idle", t: 0 });

export type SharkEvent = "spawn" | "caught" | "left" | null;

export const stepShark = (
  sh: SharkState,
  boat: { x: number; z: number; psi: number; u: number },
  dt: number
): SharkEvent => {
  sh.t += dt;
  const edge = edgeDistance(boat.x, boat.z);
  const dx = boat.x - sh.x;
  const dz = boat.z - sh.z;
  const d = Math.hypot(dx, dz);

  switch (sh.mode) {
    case "idle": {
      if (edge >= 0) return null;
      // Come from ahead of the boat if it's heading out, otherwise from
      // straight out past the edge, so it charges at the camera.
      const n = outwardNormal(boat.x, boat.z);
      const fx = Math.sin(boat.psi);
      const fz = Math.cos(boat.psi);
      const out = fx * n.x + fz * n.z > 0.2;
      const ax = out ? fx : n.x;
      const az = out ? fz : n.z;
      sh.x = boat.x + ax * SHARK.spawnDistance;
      sh.z = boat.z + az * SHARK.spawnDistance;
      sh.psi = Math.atan2(boat.x - sh.x, boat.z - sh.z);
      sh.speed = SHARK.huntSpeed * 0.6;
      sh.mode = "hunt";
      sh.t = 0;
      return "spawn";
    }
    case "hunt": {
      if (edge > SHARK.escapeMargin) {
        sh.mode = "leave";
        sh.t = 0;
        return "left";
      }
      if (d < SHARK.lungeRange) {
        sh.mode = "lunge";
        sh.t = 0;
      }
      // Lead the target a little.
      const lead = 0.25;
      const tx = boat.x + Math.sin(boat.psi) * boat.u * lead;
      const tz = boat.z + Math.cos(boat.psi) * boat.u * lead;
      steer(sh, tx, tz, SHARK.turnRate, SHARK.huntSpeed, dt);
      return null;
    }
    case "lunge": {
      steer(sh, boat.x, boat.z, SHARK.turnRate * 2, SHARK.huntSpeed * 0.8, dt);
      if (d < SHARK.catchRange || sh.t > 1.2) {
        sh.mode = "swallow";
        sh.t = 0;
        return "caught";
      }
      return null;
    }
    case "swallow": {
      sh.speed = Math.max(4, sh.speed - 20 * dt);
      move(sh, dt);
      if (sh.t > 3.5) sh.mode = "idle";
      return null;
    }
    case "leave": {
      // Swing away from the boat and fade into the deep.
      const away = Math.atan2(sh.x - boat.x, sh.z - boat.z);
      sh.psi = wrapAngle(sh.psi + clamp(wrapAngle(away - sh.psi), -SHARK.turnRate * dt, SHARK.turnRate * dt));
      sh.speed = Math.max(8, sh.speed - 15 * dt);
      move(sh, dt);
      if (sh.t > 4) sh.mode = "idle";
      return null;
    }
  }
};

const steer = (sh: SharkState, tx: number, tz: number, turnRate: number, vmax: number, dt: number) => {
  const err = wrapAngle(Math.atan2(tx - sh.x, tz - sh.z) - sh.psi);
  sh.psi = wrapAngle(sh.psi + clamp(err, -turnRate * dt, turnRate * dt));
  sh.speed += clamp(vmax - sh.speed, -SHARK.accel * dt, SHARK.accel * dt);
  move(sh, dt);
};

const move = (sh: SharkState, dt: number) => {
  sh.x += Math.sin(sh.psi) * sh.speed * dt;
  sh.z += Math.cos(sh.psi) * sh.speed * dt;
};
