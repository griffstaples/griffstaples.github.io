/**
 * The 3D world behind the playground: a stylised night ocean, the USV and
 * the mission buoys. React drives it through a small imperative API
 * (setPhase, setWired, startRun, …) and listens for WorldEvents.
 *
 * The world owns the simulation clock during a run, so the boat's motion
 * is independent of React renders. Loaded with a dynamic import so three.js
 * never runs during the static export.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  ARRIVAL_RADIUS,
  BoatState,
  Leg,
  TOP_SPEED,
  autoCommand,
  clamp,
  createBoat,
  crossTrack,
  stepBoat,
  teleopCommand,
  wrapAngle,
} from "./sim";
import { Station } from "./content";
import { CthulhuState, HARD, createCthulhu, edgeDistance, pullInside, stepCthulhu } from "./cthulhu";
import {
  COVE,
  ISLET,
  KrakenState,
  ROCKS,
  SECRET_BIN,
  SECRET_KHZ,
  TREASURE_RADIUS,
  collideRocks,
  createKraken,
  stepKraken,
} from "./secret";
import {
  CableSpec,
  ComponentId,
  ControllerConfig,
  Phase,
  PipDetection,
  TeleopInput,
  Telemetry,
  WireKind,
  WorldEvent,
} from "./types";

const CYAN = new THREE.Color("#00EFFF");
const POWER = new THREE.Color("#FF6B4A");
const FOG = new THREE.Color("#071114");
const EYE_CALM = new THREE.Color("#ffb000");
const EYE_ANGRY = new THREE.Color("#ff3b2f");
const GLOW_CALM = new THREE.Color("#ff8a00");
const GLOW_ANGRY = new THREE.Color("#ff2a1a");

// ───────────────────────── Waves (shared by JS and GLSL) ─────────────────────────

const WAVES: Array<[number, number, number, number, number]> = [
  // amplitude, kx, kz, omega, phase
  [0.1, 0.35, 0.0, 0.9, 0.0],
  [0.08, 0.0, 0.27, -0.7, 1.3],
  [0.05, 0.42, 0.42, 1.6, 0.0],
  [0.03, 1.1, -0.8, 2.1, 0.4],
];

const waveHeight = (x: number, z: number, t: number) => {
  let h = 0;
  for (const [a, kx, kz, w, p] of WAVES) h += a * Math.sin(kx * x + kz * z + w * t + p);
  return h;
};

const waveSlope = (x: number, z: number, t: number) => {
  let dx = 0;
  let dz = 0;
  for (const [a, kx, kz, w, p] of WAVES) {
    const c = a * Math.cos(kx * x + kz * z + w * t + p);
    dx += c * kx;
    dz += c * kz;
  }
  return { dx, dz };
};

const glslWaves = () => {
  const terms = WAVES.map(
    ([a, kx, kz, w, p]) =>
      `vec4(${a.toFixed(3)}, ${kx.toFixed(3)}, ${kz.toFixed(3)}, ${w.toFixed(3)}) , ${p.toFixed(3)}`
  );
  const lines = terms.map((t) => `  acc += waveTerm(p, t, ${t});`).join("\n");
  return `
vec3 waveTerm(vec2 p, float t, vec4 w, float ph) {
  float arg = w.y * p.x + w.z * p.y + w.w * t + ph;
  float c = w.x * cos(arg);
  return vec3(w.x * sin(arg), c * w.y, c * w.z);
}
// x: height, y: d/dx, z: d/dz
vec3 waves(vec2 p, float t) {
  vec3 acc = vec3(0.0);
${lines}
  return acc;
}`;
};

const MAX_PINGS = 8;

const waterVertex = `
uniform float uTime;
varying vec3 vWorld;
${glslWaves()}
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.y += waves(world.xz, uTime).x;
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const waterFragment = `
uniform float uTime;
uniform vec3 uFog;
uniform vec4 uPings[${MAX_PINGS}];
varying vec3 vWorld;
${glslWaves()}
void main() {
  vec3 w = waves(vWorld.xz, uTime);
  vec3 n = normalize(vec3(-w.y, 1.0, -w.z));
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 v = toCam / dist;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);

  vec3 deep = vec3(0.010, 0.030, 0.040);
  vec3 sky = vec3(0.070, 0.170, 0.200);
  vec3 col = mix(deep, sky, fres);

  vec3 moon = normalize(vec3(-0.35, 0.45, 0.82));
  float spec = pow(max(dot(n, normalize(moon + v)), 0.0), 260.0);
  col += vec3(0.55, 0.85, 1.0) * spec * 0.35;

  // Survey grid: the "digital twin" look.
  vec2 gp = vWorld.xz / 6.0;
  vec2 g = abs(fract(gp - 0.5) - 0.5) / fwidth(gp);
  float line = 1.0 - min(min(g.x, g.y), 1.0);
  col += vec3(0.0, 0.94, 1.0) * line * 0.075 * (1.0 - smoothstep(25.0, 110.0, dist));

  // Acoustic pings as expanding rings.
  for (int i = 0; i < ${MAX_PINGS}; i++) {
    vec4 p = uPings[i];
    float age = uTime - p.z;
    if (p.w > 0.0 && age > 0.0 && age < 4.0) {
      float d = length(vWorld.xz - p.xy);
      float ring = exp(-abs(d - age * 8.0) * 2.2) * (1.0 - age / 4.0) * p.w;
      col += vec3(0.0, 0.94, 1.0) * ring * 0.55;
    }
  }

  col = mix(col, uFog, smoothstep(35.0, 170.0, dist));
  gl_FragColor = vec4(col, 1.0);
}`;

const skyVertex = `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const skyFragment = `
uniform vec3 uFog;
varying vec3 vDir;
void main() {
  float h = clamp(vDir.y, 0.0, 1.0);
  vec3 top = vec3(0.012, 0.018, 0.022);
  vec3 col = mix(uFog, top, pow(h, 0.45));
  // A faint glow low on the horizon.
  col += vec3(0.0, 0.25, 0.3) * 0.08 * exp(-h * 18.0);
  gl_FragColor = vec4(col, 1.0);
}`;

// ───────────────────────── Boat model ─────────────────────────

// A damped spring, for motion that lags and overshoots a little the way a
// floating hull does.
class Spring {
  x = 0;
  v = 0;
  constructor(private k: number, private c: number) {}
  step(target: number, dt: number) {
    this.v += (this.k * (target - this.x) - this.c * this.v) * dt;
    this.x += this.v * dt;
    return this.x;
  }
}

// Where cables plug into a component: a point on one of its faces plus the
// face's outward normal, in boat-body coordinates.
interface Terminal {
  p: THREE.Vector3;
  n: THREE.Vector3;
  used: number;
}

interface ComponentVisual {
  meshes: THREE.Mesh[];
  base: THREE.Vector3[];
  materials: THREE.MeshStandardMaterial[];
  terminals: Terminal[];
  wired: boolean;
  flash: number;
  // 1 → 0 while the part drops into place after being wired.
  drop: number;
}

type Part = { geo: THREE.BufferGeometry; color: string; pos: [number, number, number]; rot?: [number, number, number] };

const makeMat = (color: string, glow: THREE.Color) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.2,
    emissive: glow.clone(),
    emissiveIntensity: 0,
    transparent: true,
  });

const terminal = (p: [number, number, number], n: [number, number, number]): Terminal => ({
  p: new THREE.Vector3(...p),
  n: new THREE.Vector3(...n),
  used: 0,
});

// Soft white dot, shared by the froth particles and light glows.
const softDotTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// A dim stripe with one bright band: scrolled along a cable it reads as
// current flowing through it.
const pulseTexture = () => {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 2;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 64, 0);
  grad.addColorStop(0, "rgb(40,40,40)");
  grad.addColorStop(0.55, "rgb(40,40,40)");
  grad.addColorStop(0.8, "rgb(255,255,255)");
  grad.addColorStop(1, "rgb(40,40,40)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
};

const buildBoat = (dot: THREE.Texture) => {
  const root = new THREE.Group();
  const body = new THREE.Group(); // pitches/rolls with the waves
  root.add(body);

  const hullMat = new THREE.MeshStandardMaterial({ color: "#d5dde0", roughness: 0.5, metalness: 0.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#2a3135", roughness: 0.7, metalness: 0.3 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: "#0d1316", emissive: CYAN, emissiveIntensity: 0.6 });

  const hullGeo = new THREE.CapsuleGeometry(0.16, 1.3, 6, 14);
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.scale(1, 0.85, 1);
  for (const side of [1, -1]) {
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.set(0.42 * side, 0.02, 0);
    body.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 1.1), stripeMat);
    stripe.position.set(0.42 * side + 0.155 * side, 0.05, 0.02);
    body.add(stripe);
  }
  for (const z of [0.42, -0.42]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.1), darkMat);
    bar.position.set(0, 0.17, z);
    body.add(bar);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.035, 0.95), darkMat);
  deck.position.set(0, 0.19, 0);
  body.add(deck);

  const components = new Map<ComponentId, ComponentVisual>();
  const add = (id: ComponentId, glow: THREE.Color, terminals: Terminal[], parts: Part[], parent: THREE.Object3D = body) => {
    const visual: ComponentVisual = { meshes: [], base: [], materials: [], terminals, wired: true, flash: 0, drop: 0 };
    for (const part of parts) {
      const mat = makeMat(part.color, glow);
      const mesh = new THREE.Mesh(part.geo, mat);
      mesh.position.set(...part.pos);
      if (part.rot) mesh.rotation.set(...part.rot);
      parent.add(mesh);
      visual.meshes.push(mesh);
      visual.base.push(mesh.position.clone());
      visual.materials.push(mat);
    }
    components.set(id, visual);
  };

  add(
    "computer",
    CYAN,
    [
      terminal([0.2, 0.235, -0.05], [1, 0, 0]),
      terminal([-0.2, 0.235, -0.05], [-1, 0, 0]),
      terminal([0, 0.235, 0.12], [0, 0, 1]),
      terminal([0, 0.235, -0.22], [0, 0, -1]),
    ],
    [
      { geo: new THREE.BoxGeometry(0.4, 0.2, 0.34), color: "#39434a", pos: [0, 0.31, -0.05] },
      { geo: new THREE.BoxGeometry(0.3, 0.02, 0.24), color: "#5a6a74", pos: [0, 0.42, -0.05] },
    ]
  );
  add(
    "battery",
    POWER,
    [terminal([0.32, 0.215, -0.24], [-1, 0, 0]), terminal([0.42, 0.215, -0.13], [0, 0, 1])],
    [{ geo: new THREE.BoxGeometry(0.2, 0.1, 0.34), color: "#3b3330", pos: [0.42, 0.24, -0.3] }]
  );
  add(
    "power",
    POWER,
    [terminal([0.34, 0.21, 0.2], [-1, 0, 0]), terminal([0.42, 0.21, 0.11], [0, 0, -1])],
    [{ geo: new THREE.BoxGeometry(0.16, 0.06, 0.18), color: "#4a3c36", pos: [0.42, 0.22, 0.2] }]
  );
  add(
    "mcu",
    CYAN,
    [terminal([-0.335, 0.21, -0.25], [1, 0, 0]), terminal([-0.42, 0.21, -0.14], [0, 0, 1])],
    [{ geo: new THREE.BoxGeometry(0.17, 0.05, 0.22), color: "#2f3a52", pos: [-0.42, 0.22, -0.25] }]
  );
  // The GPS mast hangs off a pivot so it can sway.
  const mast = new THREE.Group();
  mast.position.set(-0.42, 0.2, 0.25);
  body.add(mast);
  add(
    "gps",
    CYAN,
    [terminal([-0.4, 0.21, 0.25], [1, 0, 0])],
    [
      { geo: new THREE.CylinderGeometry(0.03, 0.04, 0.04, 10), color: "#5d6a70", pos: [0, 0.02, 0] },
      { geo: new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), color: "#8a979e", pos: [0, 0.28, 0] },
      { geo: new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), color: "#e6ecee", pos: [0, 0.57, 0] },
    ],
    mast
  );
  add(
    "camera",
    CYAN,
    [terminal([0, 0.225, 0.43], [0, 0, -1])],
    [
      { geo: new THREE.BoxGeometry(0.12, 0.08, 0.08), color: "#222a2e", pos: [0, 0.26, 0.47] },
      { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.03, 14), color: "#10181b", pos: [0, 0.26, 0.52], rot: [Math.PI / 2, 0, 0] },
    ]
  );
  add(
    "hydrophone",
    CYAN,
    [terminal([0, 0.215, 0.28], [0, 0, -1])],
    [
      { geo: new THREE.CylinderGeometry(0.02, 0.02, 0.03, 10), color: "#5d6a70", pos: [0, 0.215, 0.3] },
      { geo: new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), color: "#8a979e", pos: [0, -0.25, 0.3] },
      { geo: new THREE.CapsuleGeometry(0.035, 0.09, 4, 10), color: "#1d2427", pos: [0, -0.72, 0.3] },
    ]
  );

  // Thrusters: a housing under each hull plus a spinning prop. Their cables
  // land on the stern crossbar, where the leads drop down to the motors.
  const thrusterParts: Part[] = [];
  for (const side of [1, -1]) {
    thrusterParts.push({
      geo: new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14),
      color: "#2b3236",
      pos: [0.42 * side, -0.13, -0.66],
      rot: [Math.PI / 2, 0, 0],
    });
    thrusterParts.push({
      geo: new THREE.BoxGeometry(0.05, 0.03, 0.05),
      color: "#2b3236",
      pos: [0.28 * side, 0.205, -0.42],
    });
  }
  add("thrusters", POWER, [terminal([0.28, 0.215, -0.395], [0, 0, 1]), terminal([-0.28, 0.215, -0.395], [0, 0, 1])], thrusterParts);

  const propMat = new THREE.MeshStandardMaterial({ color: "#a8b4ba", metalness: 0.6, roughness: 0.3 });
  const props: THREE.Group[] = [];
  for (const side of [1, -1]) {
    const prop = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.01), propMat);
      blade.position.x = 0.07;
      blade.rotation.x = 0.35;
      const holder = new THREE.Group();
      holder.rotation.z = (b * Math.PI * 2) / 3;
      holder.add(blade);
      prop.add(holder);
    }
    prop.position.set(0.42 * side, -0.13, -0.79);
    body.add(prop);
    props.push(prop);
  }

  // Navigation lights (red to port, green to starboard, white astern) and
  // a blinking status LED on the computer.
  const lights: Array<{ sprite: THREE.Sprite; bulb: THREE.Mesh }> = [];
  const light = (color: string, pos: [number, number, number], size: number) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    bulb.position.set(...pos);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: dot, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })
    );
    sprite.scale.setScalar(size);
    sprite.position.set(...pos);
    body.add(bulb, sprite);
    lights.push({ sprite, bulb });
  };
  light("#ff4040", [0.5, 0.21, 0.42], 0.22);
  light("#40ff7a", [-0.5, 0.21, 0.42], 0.22);
  light("#ffffff", [0, 0.24, -0.47], 0.2);
  light("#00efff", [0.14, 0.435, 0.06], 0.12);

  // Index 0 = left (+x when facing +z), 1 = right.
  return { root, body, components, props, mast, lights };
};

// ───────────────────────── Buoys ─────────────────────────

const glowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(0,239,255,0.6)");
  grad.addColorStop(1, "rgba(0,239,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

interface BuoyVisual {
  group: THREE.Group;
  lamp: THREE.MeshStandardMaterial;
  glow: THREE.Sprite;
  label: HTMLDivElement;
  dist: HTMLElement;
  distText: string;
}

interface CableVisual {
  mesh: THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>;
  tex: THREE.Texture;
  kind: WireKind;
  progress: number; // 0 → 1 as the cable is drawn on
  delay: number;
}

const CABLE_SEGMENTS = 64;
const CABLE_RADIAL = 6;

// Deck-level footprints (x0, x1, z0, z1) that cables route around.
const FOOTPRINTS: Partial<Record<ComponentId, [number, number, number, number]>> = {
  computer: [-0.22, 0.22, -0.24, 0.14],
  battery: [0.31, 0.53, -0.48, -0.12],
  power: [0.33, 0.51, 0.1, 0.3],
  mcu: [-0.52, -0.325, -0.37, -0.13],
  camera: [-0.07, 0.07, 0.42, 0.56],
  gps: [-0.46, -0.38, 0.21, 0.29],
};

// Height of a cable resting on the boat: on the deck in the middle, on the
// hull tops further out.
const surfaceY = (x: number) => {
  const t = clamp((Math.abs(x) - 0.3) / 0.06, 0, 1);
  const s = t * t * (3 - 2 * t);
  return 0.217 + (0.166 - 0.217) * s;
};

// Shared by the prop wash, the kraken's wake and its splashes.
const FROTH_COUNT = 520;

// ───────────────────────── The secret: rocks, chest, kraken ─────────────────────────

// Pushes each corner of a geometry in or out. The jitter is keyed on the
// corner's position, so faces that share a corner stay joined.
const jitter = (geo: THREE.BufferGeometry, seed: number, amount: number, keepTop = Infinity) => {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y >= keepTop) continue;
    const h = Math.sin(Math.round(x * 97) * 12.9898 + Math.round(y * 97) * 78.233 + Math.round(z * 97) * 37.719 + seed) * 43758.5453;
    const f = h - Math.floor(h);
    const k = 1 - amount + f * amount * 2;
    pos.setXYZ(i, x * k, y + (f - 0.5) * amount * 0.6, z * k);
  }
  return geo;
};

// One jagged shard: a low-poly spike with its corners knocked about,
// tilted and dropped into place.
const shard = (rand: () => number, x: number, z: number, radius: number, height: number, tilt: number, lean: number) => {
  const sides = 4 + Math.floor(rand() * 2);
  const geo = new THREE.ConeGeometry(radius, height, sides, 3);
  geo.translate(0, height / 2, 0);
  jitter(geo, rand() * 1000, 0.28, height * 0.98);
  geo.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(x, -0.7, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, lean, rand() * 0.3, "YXZ")),
      new THREE.Vector3(1, 1, 1)
    )
  );
  return geo;
};

const buildRockField = (dot: THREE.Texture) => {
  let seed = 9;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const parts: THREE.BufferGeometry[] = [];
  for (const rock of ROCKS) {
    // A main spire plus a few smaller blades splaying out from its base.
    parts.push(shard(rand, rock.x, rock.z, rock.r * 0.95, rock.h * 2.2 + 0.7, rand() * 0.25, rand() * 6.28));
    const blades = 2 + Math.floor(rand() * 3);
    for (let b = 0; b < blades; b++) {
      const a = rand() * Math.PI * 2;
      const d = rock.r * (0.35 + rand() * 0.35);
      parts.push(
        shard(rand, rock.x + Math.sin(a) * d, rock.z + Math.cos(a) * d, rock.r * (0.3 + rand() * 0.3), rock.h * (0.9 + rand() * 0.9) + 0.6, 0.3 + rand() * 0.45, a)
      );
    }
  }
  // The ledge the chest sits on, ringed with a few low spikes.
  const ledge = new THREE.CylinderGeometry(ISLET.r * 0.7, ISLET.r, ISLET.h + 0.5, 9);
  jitter(ledge, 3, 0.12, ISLET.h * 0.5);
  ledge.translate(ISLET.x, (ISLET.h + 0.5) / 2 - 0.75, ISLET.z);
  parts.push(ledge);
  for (let b = 0; b < 4; b++) {
    const a = b * 1.7 + 0.4;
    parts.push(shard(rand, ISLET.x + Math.sin(a) * ISLET.r * 0.8, ISLET.z + Math.cos(a) * ISLET.r * 0.8, 0.35, 1.6 + rand(), 0.5, a));
  }
  const geo = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  parts.forEach((p) => p.dispose());
  geo.computeVertexNormals();
  const rocks = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: "#262e31", roughness: 0.8, metalness: 0.15, flatShading: true, emissive: "#0b1214" })
  );

  // White water breaking around each rock; positions follow the waves.
  const ringGeo = new THREE.RingGeometry(0.75, 1.5, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const foam = new THREE.InstancedMesh(
    ringGeo,
    new THREE.MeshBasicMaterial({ map: dot, color: "#cfefff", transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }),
    ROCKS.length + 1
  );
  foam.frustumCulled = false;
  return { rocks, foam };
};

const buildChest = (dot: THREE.Texture) => {
  const root = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#6a4422", roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: "#d9a441", emissive: "#ffb347", emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.6), wood);
  base.position.y = 0.225;
  root.add(base);
  for (const x of [-0.3, 0.3]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.47, 0.62), gold);
    band.position.set(x, 0.225, 0);
    root.add(band);
  }
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), gold);
  lock.position.set(0, 0.38, 0.31);
  root.add(lock);
  // The lid hinges along the back edge.
  const lid = new THREE.Group();
  lid.position.set(0, 0.45, -0.3);
  const lidGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12, 1, false, 0, Math.PI);
  const lidMesh = new THREE.Mesh(lidGeo, wood);
  // The lid is a hollow half-cylinder: paint its inside too, in darker wood,
  // or the open lid is see-through from below.
  const lidInside = new THREE.Mesh(
    lidGeo,
    new THREE.MeshStandardMaterial({ color: "#3a2412", roughness: 0.9, side: THREE.BackSide })
  );
  for (const m of [lidMesh, lidInside]) {
    m.rotation.z = Math.PI / 2;
    m.position.z = 0.3;
    lid.add(m);
  }
  root.add(lid);
  // Someone zip-tied a pinger to it.
  const pinger = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 10), new THREE.MeshStandardMaterial({ color: "#1d2427" }));
  pinger.position.set(0.52, 0.16, 0);
  root.add(pinger);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#00efff", toneMapped: false }));
  led.position.set(0.52, 0.32, 0);
  root.add(led);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: dot, color: "#ffc35a", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 })
  );
  glow.scale.setScalar(2.2);
  glow.position.y = 0.5;
  root.add(glow);
  root.position.set(COVE.x, ISLET.h - 0.25, COVE.z);
  root.rotation.y = 0.6;
  return { root, lid, led, glow, gold };
};

// ───────────────────────── Cthulhu ─────────────────────────

// Smooth 3D value noise, for lumpy flesh.
const hash3 = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const valueNoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fy = y - yi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);
  const l = THREE.MathUtils.lerp;
  const c = (a: number, b: number, d: number) => hash3(xi + a, yi + b, zi + d);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w
  );
};
const fbm = (x: number, y: number, z: number) =>
  (valueNoise(x, y, z) + 0.5 * valueNoise(x * 2.1, y * 2.1, z * 2.1) + 0.25 * valueNoise(x * 4.3, y * 4.3, z * 4.3)) / 1.75 - 0.5;

// Push every vertex out along its normal by extra(p), then re-smooth.
const sculpt = (geo: THREE.BufferGeometry, extra: (p: THREE.Vector3) => number) => {
  geo.computeVertexNormals();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const d = extra(p);
    pos.setXYZ(i, p.x + nor.getX(i) * d, p.y + nor.getY(i) * d, p.z + nor.getZ(i) * d);
  }
  geo.computeVertexNormals();
  return geo;
};

// A lumpy ellipsoid, already placed, for merging into one mesh.
const blob = (
  size: [number, number, number],
  at: [number, number, number],
  opts: { rot?: [number, number, number]; lump?: number; freq?: number; seg?: number; extra?: (p: THREE.Vector3) => number } = {}
) => {
  const seg = opts.seg ?? 28;
  const geo = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  geo.scale(...size);
  const lump = opts.lump ?? 0.25;
  const f = opts.freq ?? 0.6;
  const o = at[0] * 3.1 + at[1] * 1.7;
  sculpt(geo, (p) => lump * fbm(p.x * f + o, p.y * f, p.z * f) * 2 + (opts.extra ? opts.extra(p) : 0));
  if (opts.rot) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...opts.rot)));
  geo.translate(...at);
  return geo;
};

// A tube with a tapering radius whose spine can be moved every frame.
class Tube {
  geo = new THREE.BufferGeometry();
  private pos: Float32Array;
  private tan: THREE.Vector3[];
  private nrm = new THREE.Vector3();
  private bin = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  constructor(
    private segs: number,
    private radial: number,
    private radius: (s: number) => number
  ) {
    const ring = radial + 1;
    this.pos = new Float32Array((segs + 1) * ring * 3);
    const uv = new Float32Array((segs + 1) * ring * 2);
    const index: number[] = [];
    for (let i = 0; i <= segs; i++) {
      for (let j = 0; j <= radial; j++) {
        uv[(i * ring + j) * 2] = j / radial;
        uv[(i * ring + j) * 2 + 1] = (i / segs) * 4;
        if (i < segs && j < radial) {
          const a = i * ring + j;
          const b = a + ring;
          index.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    this.geo.setIndex(index);
    this.tan = Array.from({ length: segs + 1 }, () => new THREE.Vector3());
  }

  // pts: segs + 1 points along the spine.
  update(pts: THREE.Vector3[]) {
    const n = this.segs;
    for (let i = 0; i <= n; i++) {
      this.tan[i].subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]).normalize();
    }
    // Parallel-transported frame so the tube never twists.
    const t0 = this.tan[0];
    this.nrm.set(0, 0, 1);
    if (Math.abs(t0.dot(this.nrm)) > 0.9) this.nrm.set(1, 0, 0);
    this.nrm.sub(this.tmp.copy(t0).multiplyScalar(t0.dot(this.nrm))).normalize();
    const ring = this.radial + 1;
    for (let i = 0; i <= n; i++) {
      const t = this.tan[i];
      this.nrm.sub(this.tmp.copy(t).multiplyScalar(t.dot(this.nrm))).normalize();
      this.bin.crossVectors(t, this.nrm);
      const r = this.radius(i / n);
      const p = pts[i];
      for (let j = 0; j <= this.radial; j++) {
        const a = (j / this.radial) * Math.PI * 2;
        const c = Math.cos(a) * r;
        const s = Math.sin(a) * r;
        const k = (i * ring + j) * 3;
        this.pos[k] = p.x + this.nrm.x * c + this.bin.x * s;
        this.pos[k + 1] = p.y + this.nrm.y * c + this.bin.y * s;
        this.pos[k + 2] = p.z + this.nrm.z * c + this.bin.z * s;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
}

// A fixed tube along a smooth curve through the given points.
const staticTube = (points: Array<[number, number, number]>, radius: (s: number) => number, segs = 16, radial = 10, lump = 0) => {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const tube = new Tube(segs, radial, radius);
  tube.update(curve.getPoints(segs));
  const geo = tube.geo;
  if (lump > 0) sculpt(geo, (p) => lump * fbm(p.x * 0.9, p.y * 0.9, p.z * 0.9) * 2);
  return geo;
};

// Scales and wrinkles, drawn once into a canvas: a bump map for the skin.
const scaleTexture = () => {
  const N = 512;
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, N, N);
  // Overlapping rows of scales, each a soft dome with a dark rim.
  const cell = 22;
  for (let row = 0; row * cell * 0.72 < N + cell; row++) {
    for (let col = -1; col * cell < N + cell; col++) {
      const x = col * cell + (row % 2 ? cell / 2 : 0) + (hash3(row, col, 1) - 0.5) * 6;
      const y = row * cell * 0.72 + (hash3(row, col, 2) - 0.5) * 6;
      const r = cell * (0.5 + hash3(row, col, 3) * 0.35);
      for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) {
        const grad = g.createRadialGradient(x + dx - r * 0.2, y + dy - r * 0.25, 1, x + dx, y + dy, r);
        grad.addColorStop(0, "rgba(220,220,220,1)");
        grad.addColorStop(0.7, "rgba(130,130,130,1)");
        grad.addColorStop(1, "rgba(40,40,40,1)");
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(x + dx, y + dy, r, r * 0.8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // Deep wrinkles running across the grain.
  g.strokeStyle = "rgba(20,20,20,0.55)";
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const y0 = hash3(i, 7, 7) * N;
    g.lineWidth = 2 + hash3(i, 8, 8) * 4;
    g.beginPath();
    for (let x = -10; x <= N + 10; x += 16) {
      const y = y0 + Math.sin(x * 0.02 + i) * 14 + (hash3(i, x, 9) - 0.5) * 6;
      if (x === -10) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
};

// Stretched veins and creases for the wing membranes.
const veinTexture = () => {
  const N = 256;
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, N, N);
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    let x = hash3(i, 1, 4) * N;
    let y = hash3(i, 2, 4) * N;
    g.strokeStyle = hash3(i, 3, 4) > 0.5 ? "rgba(200,200,200,0.7)" : "rgba(40,40,40,0.7)";
    g.lineWidth = 1 + hash3(i, 5, 4) * 3;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += (hash3(i, k, 6) - 0.5) * 18;
      y += 10 + hash3(i, k, 7) * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.12, 0.12); // shape UVs are in metres
  return tex;
};

// A giant Cthulhu, about 30 m from the waist to the top of its head. The
// origin is the middle of the body at the waterline, facing +z; the legs
// stand on the sea floor out of sight. The arms, face tentacles and wings
// are all posed by updateCthulhu each frame.
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const CTHULHU_TENTACLES = 12;
const CTHULHU_TENTACLE_SEGS = 26;
// Seconds after the grab that the boat goes into the mouth.
const CTHULHU_EAT_AT = 1.9;

const buildCthulhu = (dot: THREE.Texture) => {
  const root = new THREE.Group(); // position, heading, rise and sink
  const bob = new THREE.Group(); // heaves with each stride
  root.add(bob);
  const lean = new THREE.Group(); // bends forward at the waist
  bob.add(lean);

  const bump = scaleTexture();
  const skin = new THREE.MeshStandardMaterial({
    color: "#5f7466",
    roughness: 0.78,
    metalness: 0.02,
    bumpMap: bump,
    bumpScale: 2,
    emissive: "#06140c",
    emissiveIntensity: 1,
  });
  const fold = new THREE.MeshStandardMaterial({ color: "#3e5146", roughness: 0.85, bumpMap: bump, bumpScale: 2, emissive: "#040d08" });
  const wingMat = new THREE.MeshStandardMaterial({
    color: "#4c5d53",
    roughness: 0.9,
    bumpMap: veinTexture(),
    bumpScale: 4,
    emissive: "#06120c",
    side: THREE.DoubleSide,
  });
  const clawMat = new THREE.MeshStandardMaterial({ color: "#d8d2bc", roughness: 0.35 });
  const glowCol = new THREE.Color("#b6ff3a");
  const eyeMat = new THREE.MeshBasicMaterial({ color: glowCol, toneMapped: false });

  // Legs, mostly under the water: thick, scaly, bent at the knee.
  const legGeos = [1, -1].flatMap((side) => [
    staticTube([[3.6 * side, 0, 0], [4.6 * side, -7, 3], [4.2 * side, -16, 2], [3.8 * side, -26, -1]], (s) => 2.9 - s * 1.1, 14, 12, 0.35),
    blob([3, 2.6, 3.2], [4.6 * side, -7.5, 3], { lump: 0.4 }),
  ]);
  bob.add(new THREE.Mesh(mergeGeometries(legGeos), skin));

  // The torso: a hunched, heavily muscled trunk with growths on the
  // shoulders, all one mesh.
  const torsoGeos: THREE.BufferGeometry[] = [
    blob([6.8, 7.4, 5.2], [0, 9.6, -0.2], { lump: 0.35 }), // rib cage
    blob([5.6, 6, 4.4], [0, 2.8, 0.6], { lump: 0.3 }), // gut
    blob([7.4, 3.4, 4.6], [0, 14.2, -1.6], { lump: 0.4 }), // shoulder hump
  ];
  for (const side of [1, -1]) {
    torsoGeos.push(blob([3.7, 2.7, 2], [3.2 * side, 11.2, 3.6], { rot: [0.2, side * 0.25, side * -0.2], lump: 0.2 })); // pecs
    torsoGeos.push(blob([3.6, 3.5, 3.6], [7.4 * side, 13, 0], { lump: 0.5, freq: 0.9 })); // deltoid
    torsoGeos.push(blob([2.6, 5.5, 3], [5.2 * side, 7, 1], { rot: [0, 0, side * 0.3], lump: 0.3 })); // flank
    // Barnacle-like growths over the shoulder.
    for (let i = 0; i < 14; i++) {
      const a = hash3(i, side, 3) * Math.PI * 2;
      const b = hash3(i, side, 4) * 1.2;
      const r = 0.25 + hash3(i, side, 5) * 0.45;
      torsoGeos.push(
        blob([r, r * 0.8, r], [7.4 * side + Math.cos(a) * 3.2 * Math.sin(b + 0.3), 13 + Math.cos(b) * 3.3, Math.sin(a) * 3 * Math.sin(b + 0.3)], {
          seg: 10,
          lump: 0.05,
        })
      );
    }
  }
  // Ridged belly plates.
  for (let i = 0; i < 6; i++) {
    torsoGeos.push(blob([3.6 - Math.abs(i - 2.5) * 0.35, 0.7, 1], [0, 0.6 + i * 1.7, 4.6 - Math.abs(i - 3) * 0.25], { lump: 0.08, seg: 16 }));
  }
  lean.add(new THREE.Mesh(mergeGeometries(torsoGeos.map((g) => g.toNonIndexed())), skin));

  // The head: a ridged octopus dome swept up and back, heavy brows over
  // deep-set burning eyes, and a beard of tentacles over the mouth.
  const head = new THREE.Group();
  head.position.set(0, 15.2, 3.6);
  lean.add(head);
  // Depth of the front of the face (the blob below) at a given x, y.
  const faceZ = (x: number, y: number) => 1.2 + 4 * Math.sqrt(Math.max(0, 1 - (x / 4.4) ** 2 - ((y - 2.4) / 3.8) ** 2));
  const headGeos: THREE.BufferGeometry[] = [
    blob([5, 7.6, 6], [0, 6.4, -3.4], {
      rot: [-0.7, 0, 0],
      lump: 0.25,
      // Deep grooves wrapping round the dome.
      extra: (p) => 0.45 * Math.sin(p.y * 1.6 + fbm(p.x * 0.5, p.y * 0.5, p.z * 0.5) * 4) - Math.max(0, Math.abs(p.x) - 4) * 0.2,
    }),
    blob([4.4, 3.8, 4], [0, 2.4, 1.2], { lump: 0.25 }), // face
    blob([1.8, 1.6, 1.8], [2.6, 1.2, 2.4], { lump: 0.2 }), // cheeks
    blob([1.8, 1.6, 1.8], [-2.6, 1.2, 2.4], { lump: 0.2 }),
  ];
  for (const side of [1, -1]) {
    // Faint pouches under the eyes.
    headGeos.push(blob([1.2, 0.4, 0.5], [2.0 * side, 2.9, 3.95], { rot: [0, side * 0.35, side * -0.1], lump: 0.04, seg: 16 }));
  }
  // One heavy brow ridge running across the face, dipping in the middle
  // for a scowl and thickest over each eye. Its ends sink into the head.
  const browPts = [-3.5, -2.6, -1.6, -0.7, 0, 0.7, 1.6, 2.6, 3.5].map((x): [number, number, number] => {
    const y = 3.85 + Math.min(Math.abs(x), 2.2) * 0.16 - Math.max(0, Math.abs(x) - 2.6) * 0.35;
    return [x, y, faceZ(x, y) + (Math.abs(x) > 3 ? -0.5 : 0.2)];
  });
  headGeos.push(staticTube(browPts, (s) => 0.35 + 0.55 * Math.pow(Math.abs(Math.sin(s * Math.PI * 2)), 0.6), 32, 10, 0.06));
  head.add(new THREE.Mesh(mergeGeometries(headGeos.map((g) => g.toNonIndexed())), skin));

  const eyeGlows: THREE.Sprite[] = [];
  for (const side of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), eyeMat);
    eye.scale.set(1.3, 0.45, 0.5);
    eye.position.set(2.05 * side, 3.55, 4.55);
    eye.rotation.z = side * 0.3;
    head.add(eye);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: dot, color: glowCol, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9, fog: false })
    );
    glow.scale.setScalar(3.5);
    glow.position.set(2.05 * side, 3.55, 6.4); // clear of the face, or the face clips it
    head.add(glow);
    eyeGlows.push(glow);
  }

  // The mouth, a glowing pit behind the tentacles.
  const mouth = new THREE.Group();
  mouth.position.set(0, 0.9, 4.4);
  head.add(mouth);
  const gullet = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: "#0d1a05" }));
  gullet.scale.set(2.2, 1.5, 0.8);
  mouth.add(gullet);
  const mouthGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: dot, color: glowCol, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })
  );
  mouthGlow.scale.setScalar(9);
  mouthGlow.position.z = 2.4; // clear of the face, or the face clips it
  mouth.add(mouthGlow);

  // Face tentacles: smooth tapering tubes, longest in the middle, rooted in
  // an arc round the mouth. updateCthulhu bends their spines.
  const tentacles: Array<{ tube: Tube; root: THREE.Vector3; length: number; phase: number; side: number; pts: THREE.Vector3[] }> = [];
  for (let i = 0; i < CTHULHU_TENTACLES; i++) {
    const u = (i / (CTHULHU_TENTACLES - 1)) * 2 - 1; // -1..1 across the face
    const middle = 1 - u * u;
    const r0 = 0.55 + middle * 0.3;
    const tube = new Tube(CTHULHU_TENTACLE_SEGS, 9, (s) => r0 * Math.pow(1 - s, 0.85) + 0.05 + (s < 0.08 ? (0.08 - s) * 4 : 0));
    const mesh = new THREE.Mesh(tube.geo, i % 3 === 1 ? fold : skin);
    mesh.frustumCulled = false;
    head.add(mesh);
    tentacles.push({
      tube,
      // Rooted just under the skin, so the open end of the tube never shows.
      root: new THREE.Vector3(u * 3.2, 1.6 - middle * 1.6 + Math.abs(u) * 0.4, faceZ(u * 3.2, 1.6 - middle * 1.6 + Math.abs(u) * 0.4) - 0.7),
      length: 9 + middle * 7 + hash3(i, 2, 2) * 1.5,
      phase: i * 1.37,
      side: u,
      pts: Array.from({ length: CTHULHU_TENTACLE_SEGS + 1 }, () => new THREE.Vector3()),
    });
  }

  // Arms: shoulder → elbow → clawed hand. The rest pose hangs straight down.
  const ARM = 11;
  const arms = [1, -1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(7.6 * side, 12.5, 0);
    lean.add(shoulder);
    const upper = staticTube(
      [[0, 1, 0], [0.3 * side, -3, 0.4], [0, -7, 0.2], [0, -ARM, 0]],
      (s) => 2.1 + Math.sin(Math.PI * Math.min(1, s * 1.2)) * 0.55 - s * 0.6,
      14,
      12,
      0.25
    );
    shoulder.add(new THREE.Mesh(upper, skin));
    const elbow = new THREE.Group();
    elbow.position.y = -ARM;
    shoulder.add(elbow);
    const fore = staticTube(
      [[0, 0.8, 0], [0, -3, 0.3], [0, -7, 0.1], [0, -ARM, 0]],
      (s) => 1.75 + Math.sin(Math.PI * (s * 0.6 + 0.1)) * 0.45 - s * 0.75,
      14,
      12,
      0.25
    );
    elbow.add(new THREE.Mesh(mergeGeometries([fore, blob([1.8, 1.8, 1.8], [0, 0, -0.3], { lump: 0.3, seg: 14 })].map((g) => g.toNonIndexed())), skin));
    const hand = new THREE.Group();
    hand.position.y = -ARM - 0.4;
    elbow.add(hand);
    hand.add(new THREE.Mesh(blob([2.2, 1.9, 1.3], [0, -0.6, 0.2], { lump: 0.25, seg: 18 }), skin));
    // Long knuckled fingers ending in hooked claws.
    const fingers: THREE.Group[] = [];
    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Group();
      finger.position.set((f - 1.5) * 1.05, -1.9, f === 0 || f === 3 ? 0.3 : 0.7);
      finger.rotation.z = (f - 1.5) * 0.14;
      hand.add(finger);
      const len = f === 0 || f === 3 ? 3.4 : 4.2;
      const bone = staticTube([[0, 0.3, 0], [0, -len * 0.45, 0.25], [0, -len, 0.7]], (s) => 0.5 - s * 0.18 + Math.sin(s * Math.PI * 2) * 0.05, 10, 8);
      finger.add(new THREE.Mesh(bone, skin));
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.33, 2.2, 8), clawMat);
      claw.position.set(0, -len - 0.8, 1.2);
      claw.rotation.x = Math.PI + 0.5;
      finger.add(claw);
      fingers.push(finger);
    }
    // Where a caught boat sits in the hand.
    const grip = new THREE.Object3D();
    grip.position.set(0, -2.8, 1.7);
    hand.add(grip);
    return { shoulder, elbow, hand, fingers, grip, side };
  });

  // Wings: ragged bat membranes stretched between long finger bones, with
  // a hooked spur at the top.
  const W: [number, number] = [9, 17]; // the wrist, at the top of the wing
  const tips: Array<[number, number]> = [[19, 9], [18, 1], [13.5, -4.5], [7, -7]];
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(3, 10, W[0], W[1]);
  wingShape.lineTo(tips[0][0], tips[0][1]);
  for (let i = 1; i < tips.length; i++) {
    const [ax, ay] = tips[i - 1];
    const [bx, by] = tips[i];
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    // Scalloped edge between finger tips, with a tattered drip.
    wingShape.quadraticCurveTo(mx + (W[0] - mx) * 0.35, my + (W[1] - my) * 0.35, mx + (W[0] - mx) * 0.12, my + (W[1] - my) * 0.12 - 0.3);
    wingShape.lineTo(mx + (W[0] - mx) * 0.1 + 0.3, my + (W[1] - my) * 0.1 - 2.2);
    wingShape.lineTo(mx + (W[0] - mx) * 0.14 + 0.6, my + (W[1] - my) * 0.14 - 0.4);
    wingShape.quadraticCurveTo(bx + (W[0] - bx) * 0.2, by + (W[1] - by) * 0.2, bx, by);
  }
  wingShape.quadraticCurveTo(3, -6, 0, -3);
  wingShape.lineTo(0, 0);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 10);
  const boneR = (r0: number, r1: number) => (s: number) => r0 + (r1 - r0) * s;
  const wingBones = (side: number) => {
    const geos = [
      staticTube([[0, 0, 0], [3 * side, 10, 0.3], [W[0] * side, W[1], 0]], boneR(0.7, 0.45), 14, 8, 0.1),
      // The hooked spur.
      staticTube([[W[0] * side, W[1], 0], [(W[0] + 0.2) * side, W[1] + 2.6, 0.2], [(W[0] - 1.2) * side, W[1] + 4.3, 0.6]], boneR(0.5, 0.06), 10, 8),
      blob([0.8, 0.8, 0.8], [W[0] * side, W[1], 0], { seg: 12, lump: 0.1 }),
      ...tips.map(([x, y]) =>
        staticTube([[W[0] * side, W[1], 0], [((W[0] + x) / 2) * side, (W[1] + y) / 2 + 0.6, 0.15], [x * side, y, 0]], boneR(0.42, 0.08), 12, 6)
      ),
    ];
    return mergeGeometries(geos.map((g) => g.toNonIndexed()));
  };
  const wings = [1, -1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(3 * side, 14, -4.6);
    lean.add(pivot);
    const membrane = new THREE.Mesh(wingGeo, wingMat);
    membrane.scale.x = side;
    pivot.add(membrane);
    pivot.add(new THREE.Mesh(wingBones(side), skin));
    return { pivot, side };
  });

  root.visible = false;
  return { root, bob, lean, head, mouth, mouthGlow, eyeMat, eyeGlows, tentacles, arms, wings };
};

const TENTACLES = 6;
const TENTACLE_SEGMENTS = 7;
const SEGMENT_LENGTH = 0.6;

const buildKraken = (dot: THREE.Texture) => {
  const root = new THREE.Group(); // position + heading on the water
  const body = new THREE.Group(); // rises and sinks
  root.add(body);
  const skin = new THREE.MeshStandardMaterial({ color: "#4a2236", roughness: 0.5, metalness: 0.05, emissive: "#ff2d55", emissiveIntensity: 0.04 });

  const mantle = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), skin);
  mantle.scale.set(1.45, 1.2, 1.9);
  mantle.position.set(0, 0.2, -0.6);
  mantle.rotation.x = -0.35;
  body.add(mantle);

  const eyeMat = new THREE.MeshBasicMaterial({ color: "#ffb000", toneMapped: false });
  const eyeGlows: THREE.Sprite[] = [];
  for (const side of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), eyeMat);
    eye.position.set(0.72 * side, 0.45, 0.95);
    body.add(eye);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: dot, color: "#ff8a00", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })
    );
    glow.scale.setScalar(1.1);
    glow.position.copy(eye.position);
    body.add(glow);
    eyeGlows.push(glow);
  }

  // Tentacles: chains of tapered segments, each joint a group so the wave
  // runs down the arm.
  const segGeos = Array.from({ length: TENTACLE_SEGMENTS }, (_, j) => {
    const r0 = 0.24 * (1 - j / TENTACLE_SEGMENTS) + 0.03;
    const r1 = 0.24 * (1 - (j + 1) / TENTACLE_SEGMENTS) + 0.03;
    const geo = new THREE.CylinderGeometry(r1, r0, SEGMENT_LENGTH * 1.08, 7);
    geo.translate(0, SEGMENT_LENGTH / 2, 0);
    return geo;
  });
  const tentacles: Array<{ joints: THREE.Group[]; phase: number; raised: boolean }> = [];
  for (let i = 0; i < TENTACLES; i++) {
    const a = (i / TENTACLES) * Math.PI * 2 + 0.3;
    const yaw = new THREE.Group();
    yaw.rotation.y = a;
    yaw.position.set(Math.sin(a) * 1.0, -0.15, Math.cos(a) * 1.0 - 0.2);
    body.add(yaw);
    const joints: THREE.Group[] = [];
    let parent: THREE.Object3D = yaw;
    for (let j = 0; j < TENTACLE_SEGMENTS; j++) {
      const joint = new THREE.Group();
      if (j > 0) joint.position.y = SEGMENT_LENGTH;
      joint.add(new THREE.Mesh(segGeos[j], skin));
      parent.add(joint);
      joints.push(joint);
      parent = joint;
    }
    tentacles.push({ joints, phase: i * 1.7, raised: i % 2 === 0 });
  }
  root.visible = false;
  return { root, body, skin, eyeMat, eyeGlows, tentacles };
};

// ───────────────────────── World ─────────────────────────

type Listener = (e: WorldEvent) => void;

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
  private pipCamera = new THREE.PerspectiveCamera(62, 16 / 10, 0.1, 300);
  private clock = new THREE.Clock();
  private waterMat: THREE.ShaderMaterial;
  private dot = softDotTexture();
  private pulseTex = pulseTexture();
  private boat = buildBoat(this.dot);
  private buoys: BuoyVisual[] = [];
  private cables = new Map<string, CableVisual>();
  private cableCount = 0;

  // Hull motion
  private heave = new Spring(40, 10);
  private pitch = new Spring(35, 8);
  private roll = new Spring(30, 6);
  private mastX = new Spring(70, 3);
  private mastZ = new Spring(70, 3);
  private prevU = 0;
  private accelS = 0;
  private fov = 50;

  // Prop froth: a ring buffer of particles in one Points draw call.
  private froth: THREE.Points;
  private frothPos = new Float32Array(FROTH_COUNT * 3);
  private frothCol = new Float32Array(FROTH_COUNT * 3);
  private frothVel = new Float32Array(FROTH_COUNT * 3);
  private frothAge = new Float32Array(FROTH_COUNT).fill(99);
  private frothLife = new Float32Array(FROTH_COUNT).fill(1);
  private frothCursor = 0;
  private frothAccum = [0, 0, 0]; // left prop, right prop, kraken
  private frothActive = false;

  // Cached layout, so the frame loop never forces a browser reflow.
  private width = 1;
  private height = 1;
  private pipRect: { x: number; y: number; w: number; h: number } | null = null;
  private pipObserver: ResizeObserver;

  // Adaptive resolution: drop the pixel ratio if frames run long.
  private maxPixelRatio = 1;
  private pixelRatio = 1;
  private frameAvg = 1 / 60;
  private frameTimer = 0;

  private tmpA = new THREE.Vector3();
  private tmpMatrix = new THREE.Matrix4();
  private tmpB = new THREE.Vector3();
  private trail: THREE.Line;
  private trailPositions: Float32Array;
  private trailCount = 0;
  private trailTimer = 0;
  private trailSamples: Array<[number, number]> = [];
  private pathLine: THREE.Line;
  private pings: THREE.Vector4[] = [];
  private pingCursor = 0;
  private listeners = new Set<Listener>();
  private resizeObserver: ResizeObserver;
  private raf = 0;
  private disposed = false;

  private phase: Phase = "landing";
  private time = 0;
  private simTime = 0;
  private state: BoatState = createBoat();
  private controller: ControllerConfig = { id: "teleop", kp: 2.4, kd: 0.8 };
  private teleop: TeleopInput = { up: false, down: false, left: false, right: false };
  private targetIndex = 0;
  private visited: boolean[];
  private holding = false;
  private completed = false;
  // Start of the current leg (for cross-track error).
  private legFrom = { x: 0, z: 0 };
  private announcedNear = new Set<number>();
  private nextBeaconPing = 0;
  private pipEl: HTMLElement | null = null;
  private camMode: "chase" | "overview" = "chase";
  private highlight: ComponentId | null = null;
  private framing = { x: 0, y: 0 };
  private framingTarget = { x: 0, y: 0 };
  private camPos = new THREE.Vector3(6, 3, 6);
  private camLook = new THREE.Vector3();
  private orbitAngle = 0.9;
  private detections: PipDetection[] = [];
  private lastXte = 0;
  private lastDist = 0;
  private reducedMotion = false;

  // The post-mission secret.
  private chest = buildChest(this.dot);
  private krakenVis = buildKraken(this.dot);
  private kraken: KrakenState = createKraken();
  private found = false;
  private krakenRise = new Spring(5, 4.5); // 0 = out of sight, 1 = reared up
  private krakenFrozen = false; // while a card is open
  private lidOpen = 0;
  private shake = 0;
  private bonkCooldown = 0;
  private announcedCove = false;
  private hintedSecret = false;
  // Taken by the kraken: the boat is dragged under, then the run is over.
  private dead = false;
  private deathAge = 0;
  private sink = 0;
  private deathCause: "kraken" | "cthulhu" = "kraken";
  // The giant Cthulhu that guards the edge of the map.
  private cthulhu: CthulhuState = createCthulhu();
  private cthulhuVis = buildCthulhu(this.dot);
  private cthulhuRise = -45; // root height: 0 is waist-deep, -45 out of sight
  private cthulhuLean = 0;
  private cthulhuReach = 0; // 0 arms swinging, 1 reaching for the boat
  private cthulhuLift = 0; // 0 claw down at the water, 1 up at the mouth
  private cthulhuSplay = 0; // face tentacles parted
  private cthulhuSpray = 0;
  private cthulhuFocus = 0; // how much the chase cam looks up at it
  private cthulhuHand = new THREE.Vector3();
  private cthulhuMouth = new THREE.Vector3();
  private cthulhuHead = new THREE.Vector3();
  private cthulhuLight = new THREE.PointLight("#d4ff9a", 0, 80, 1.6);
  private ctDir = new THREE.Vector3();
  private ctQuat = new THREE.Quaternion();
  // While eaten: the boat sits in the claw, then shrinks into the mouth.
  private carried = false;
  private carryY = 0;
  private boatScale = 1;
  private warnedEdge = false;
  // Revived as a ghost: see-through, and the kraken can't hurt it.
  private ghost = false;
  private ghostSaved = new Map<THREE.Material, { opacity: number; transparent: boolean; depthWrite: boolean; emissive?: THREE.Color; emissiveIntensity?: number }>();
  private foam: THREE.InstancedMesh;

  constructor(
    private canvas: HTMLCanvasElement,
    private labelLayer: HTMLElement,
    private stations: Station[]
  ) {
    // MSAA is wasted on high-density screens; cap the pixel ratio at 1.5.
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio < 2,
      powerPreference: "high-performance",
    });
    this.maxPixelRatio = Math.min(window.devicePixelRatio, 1.5);
    this.pixelRatio = this.maxPixelRatio;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    this.visited = stations.map(() => false);
    for (let i = 0; i < MAX_PINGS; i++) this.pings.push(new THREE.Vector4(0, 0, -100, 0));

    this.scene.fog = new THREE.Fog(FOG, 40, 180);
    this.scene.add(new THREE.HemisphereLight("#7fb6c4", "#081316", 0.9));
    const moon = new THREE.DirectionalLight("#cfefff", 1.6);
    moon.position.set(-6, 10, 14);
    this.scene.add(moon);
    const rim = new THREE.DirectionalLight("#00efff", 0.5);
    rim.position.set(8, 3, -10);
    this.scene.add(rim);

    // Sky dome
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 32, 16),
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: { uFog: { value: FOG } },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      })
    );
    this.scene.add(sky);

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starPos: number[] = [];
    for (let i = 0; i < 700; i++) {
      const theta = Math.random() * Math.PI * 2;
      const y = 0.08 + Math.random() * 0.92;
      const rr = Math.sqrt(1 - y * y);
      starPos.push(Math.cos(theta) * rr * 380, y * 380, Math.sin(theta) * rr * 380);
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    this.scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: "#bfe9f0", size: 1.1, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 })
      )
    );

    // Water
    this.waterMat = new THREE.ShaderMaterial({
      vertexShader: waterVertex,
      fragmentShader: waterFragment,
      uniforms: {
        uTime: { value: 0 },
        uFog: { value: FOG },
        uPings: { value: this.pings },
      },
    });
    const waterGeo = new THREE.PlaneGeometry(420, 420, 200, 200);
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, this.waterMat);
    water.position.set(12, 0, 45);
    this.scene.add(water);

    // Distant islands for depth
    const islandMat = new THREE.MeshStandardMaterial({ color: "#0b1a1d", roughness: 1, flatShading: true });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const rad = 130 + (i % 3) * 22;
      const geo = new THREE.IcosahedronGeometry(1, 1);
      const isl = new THREE.Mesh(geo, islandMat);
      isl.scale.set(18 + (i % 4) * 8, 6 + (i % 3) * 5, 12 + (i % 2) * 6);
      isl.position.set(12 + Math.cos(a) * rad, -1.5, 45 + Math.sin(a) * rad);
      isl.rotation.y = a;
      this.scene.add(isl);
    }

    this.scene.add(this.boat.root);
    this.boat.body.add(this.pipCamera);
    this.pipCamera.position.set(0, 0.34, 0.56);
    this.pipCamera.rotation.set(0, Math.PI, 0); // cameras look down -z

    this.buildBuoys();

    // The rock field, the chest and its keeper are always out there, a dim
    // silhouette on the horizon. The kraken is only awake during a run.
    const field = buildRockField(this.dot);
    this.foam = field.foam;
    this.scene.add(field.rocks, field.foam);
    this.scene.add(this.chest.root);
    this.scene.add(this.krakenVis.root);
    this.scene.add(this.cthulhuVis.root, this.cthulhuLight);

    // Wake trail
    this.trailPositions = new Float32Array(600 * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(this.trailPositions, 3));
    trailGeo.setDrawRange(0, 0);
    this.trail = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.55 })
    );
    this.trail.frustumCulled = false;
    this.scene.add(this.trail);

    // Planned path
    const pathPts = [new THREE.Vector3(0, 0.2, 0), ...stations.map((s) => new THREE.Vector3(s.position[0], 0.2, s.position[1]))];
    this.pathLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pathPts),
      new THREE.LineDashedMaterial({ color: "#7ad9e0", dashSize: 0.8, gapSize: 0.7, transparent: true, opacity: 0.4 })
    );
    this.pathLine.computeLineDistances();
    this.pathLine.visible = false;
    this.scene.add(this.pathLine);

    // Prop froth
    const frothGeo = new THREE.BufferGeometry();
    frothGeo.setAttribute("position", new THREE.BufferAttribute(this.frothPos, 3));
    frothGeo.setAttribute("color", new THREE.BufferAttribute(this.frothCol, 3));
    this.froth = new THREE.Points(
      frothGeo,
      new THREE.PointsMaterial({
        size: 0.2,
        map: this.dot,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.froth.frustumCulled = false;
    this.scene.add(this.froth);

    this.pipObserver = new ResizeObserver(() => this.measurePip());
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();

    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ───────────── public API ─────────────

  on(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  setPhase(phase: Phase) {
    this.phase = phase;
    this.pathLine.visible = phase === "run" || phase === "control";
    const afloat = phase === "run" || phase === "complete" || phase === "explore" || phase === "lost";
    if (!afloat) {
      this.trailCount = 0;
      this.trail.geometry.setDrawRange(0, 0);
    }
    if (phase === "landing") {
      this.setAllWired(true);
    }
    if (phase === "landing" || phase === "build" || phase === "control") this.resetSecret();
    for (const b of this.buoys) b.label.style.display = afloat ? "" : "none";
  }

  // Unwired components are ghosted; wired ones are solid and glow briefly.
  setWired(ids: Set<ComponentId>, cables: CableSpec[]) {
    const instant = this.phase === "landing";
    this.boat.components.forEach((visual, id) => {
      const wired = ids.has(id);
      if (wired && !visual.wired && !instant) {
        visual.flash = 1;
        visual.drop = 1;
      }
      visual.wired = wired;
    });
    const keep = new Set<string>();
    for (const cable of cables) {
      const key = `${cable.from}>${cable.to}`;
      keep.add(key);
      if (!this.cables.has(key)) this.addCable(key, cable, instant);
    }
    let removed = false;
    this.cables.forEach((c, key) => {
      if (!keep.has(key)) {
        this.boat.body.remove(c.mesh);
        c.mesh.geometry.dispose();
        c.mesh.material.dispose();
        c.tex.dispose();
        this.cables.delete(key);
        removed = true;
      }
    });
    // Terminal slots are handed out in order, so start over once cables go.
    if (removed && this.cables.size === 0) {
      this.boat.components.forEach((v) => v.terminals.forEach((t) => (t.used = 0)));
      this.cableCount = 0;
    }
  }

  setAllWired(cables: boolean) {
    const all = new Set(this.boat.components.keys());
    this.setWired(
      all,
      cables
        ? [
            { from: "battery", to: "power", kind: "power" },
            { from: "power", to: "mcu", kind: "power" },
            { from: "power", to: "computer", kind: "power" },
            { from: "power", to: "thrusters", kind: "power" },
            { from: "mcu", to: "thrusters", kind: "signal" },
            { from: "mcu", to: "computer", kind: "signal" },
            { from: "gps", to: "mcu", kind: "signal" },
            { from: "camera", to: "computer", kind: "signal" },
            { from: "hydrophone", to: "computer", kind: "signal" },
          ]
        : []
    );
  }

  setHighlight(id: ComponentId | null) {
    this.highlight = id;
  }

  // Shift the rendered view so the boat sits in the part of the screen the
  // UI isn't covering. Fractions of the viewport size.
  setFraming(x: number, y: number) {
    this.framingTarget = { x, y };
  }

  setPipElement(el: HTMLElement | null) {
    if (this.pipEl) this.pipObserver.unobserve(this.pipEl);
    this.pipEl = el;
    if (el) this.pipObserver.observe(el);
    this.measurePip();
  }

  // Controllers can be swapped mid-mission, including between manual
  // (any order) and auto (in order), so re-derive the target each time.
  setController(cfg: ControllerConfig) {
    const prev = this.controller.id;
    this.controller = { ...cfg };
    if (this.phase !== "run" || prev === cfg.id) return;
    if (cfg.id === "teleop") {
      if (this.holding) {
        this.visited[this.targetIndex] = true;
        this.holding = false;
      }
      this.targetIndex = this.visited.filter(Boolean).length;
    } else if (!this.holding) {
      const next = this.visited.findIndex((v) => !v);
      this.targetIndex = next === -1 ? this.stations.length : next;
      if (prev === "teleop") this.legFrom = { x: this.state.x, z: this.state.z };
    }
  }

  setTeleop(input: TeleopInput) {
    this.teleop = { ...input };
  }

  setCamMode(mode: "chase" | "overview") {
    this.camMode = mode;
  }

  startRun(cfg: ControllerConfig) {
    this.controller = { ...cfg };
    this.state = createBoat();
    this.simTime = 0;
    this.targetIndex = 0;
    this.visited = this.stations.map(() => false);
    this.holding = false;
    this.completed = false;
    this.legFrom = { x: 0, z: 0 };
    this.announcedNear.clear();
    this.trailCount = 0;
    this.trailSamples = [];
    this.trail.geometry.setDrawRange(0, 0);
    this.nextBeaconPing = 0;
    this.buoys.forEach((b) => b.label.classList.remove("visited", "active"));
    this.resetSecret();
    this.setPhase("run");
    const name = { pid: `PID (Kp=${cfg.kp.toFixed(1)}, Kd=${cfg.kd.toFixed(1)})`, teleop: "manual" }[cfg.id];
    this.emit({ type: "log", text: `Mission armed. Controller: ${name}.`, level: "ok" });
    if (cfg.id !== "teleop") {
      this.emit({ type: "log", text: `Waypoint 1/${this.stations.length}: ${this.stations[0].shortTitle}.` });
    }
  }

  // After the debrief: free roam in manual, with the mystery pinger to
  // follow. The boat carries on from wherever it finished the mission.
  startExplore() {
    this.controller = { ...this.controller, id: "teleop" };
    this.teleop = { up: false, down: false, left: false, right: false };
    this.setPhase("explore");
    this.emit({
      type: "log",
      text: this.found ? "Back out on the water." : `Hydrophone: unlisted ${SECRET_KHZ} kHz chirp. Follow the bearing.`,
      level: "warn",
    });
  }

  // While a card is open the kraken holds still and can't attack.
  setKrakenFrozen(frozen: boolean) {
    this.krakenFrozen = frozen;
  }

  // A fresh kraken, a closed chest and a boat that hasn't been eaten.
  private resetSecret() {
    this.kraken = createKraken();
    this.krakenRise.x = this.krakenRise.v = 0;
    this.found = false;
    this.lidOpen = 0;
    this.chest.lid.rotation.x = 0;
    this.announcedCove = false;
    this.hintedSecret = false;
    this.dead = false;
    this.deathAge = 0;
    this.sink = 0;
    if (this.ghost) this.setGhostLook(false);
    this.ghost = false;
    this.cthulhu = createCthulhu();
    this.carried = false;
    this.boatScale = 1;
    this.warnedEdge = false;
  }

  // Free roam again from the dock, mortal, with a fresh kraken.
  respawnAtDock() {
    this.state = createBoat();
    this.trailCount = 0;
    this.trailSamples = [];
    this.trail.geometry.setDrawRange(0, 0);
    this.resetSecret();
  }

  // Back from the dead where it went down, now a ghost the kraken can't
  // hurt. It sulks off for a few seconds first.
  revive() {
    if (!this.dead) return;
    this.dead = false;
    this.deathAge = 0;
    this.sink = 0;
    this.ghost = true;
    this.setGhostLook(true);
    const s = this.state;
    s.u = s.v = s.r = s.tl = s.tr = 0;
    if (this.deathCause === "cthulhu") {
      // Spat back out inside the survey area, facing the middle.
      const p = pullInside(s.x, s.z);
      s.x = p.x;
      s.z = p.z;
      s.psi = Math.atan2(12 - s.x, 45 - s.z);
      this.cthulhu = createCthulhu();
      this.carried = false;
      this.boatScale = 1;
    }
    this.kraken.mode = "dive";
    this.kraken.timer = 4;
    this.addPing(s.x, s.z, 1);
    this.emit({ type: "log", text: "Revived as a ghost. Nothing can touch you now.", level: "ok" });
  }

  // See-through and glowing cyan. The wired parts are handled per frame in
  // updateBoatVisual; this does the hull, props and cables.
  private setGhostLook(on: boolean) {
    const parts = new Set<THREE.Material>();
    this.boat.components.forEach((v) => v.materials.forEach((m) => parts.add(m)));
    this.boat.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.Material;
      if (parts.has(mat)) return;
      if (on) {
        if (this.ghostSaved.has(mat)) return;
        const std = mat as THREE.MeshStandardMaterial;
        this.ghostSaved.set(mat, {
          opacity: mat.opacity,
          transparent: mat.transparent,
          depthWrite: mat.depthWrite,
          emissive: std.emissive?.clone(),
          emissiveIntensity: std.emissiveIntensity,
        });
        mat.transparent = true;
        mat.opacity = 0.3;
        mat.depthWrite = false;
        if (std.emissive) {
          std.emissive.copy(CYAN);
          std.emissiveIntensity = 0.6;
        }
      } else {
        const saved = this.ghostSaved.get(mat);
        if (!saved) return;
        mat.opacity = saved.opacity;
        mat.transparent = saved.transparent;
        mat.depthWrite = saved.depthWrite;
        const std = mat as THREE.MeshStandardMaterial;
        if (saved.emissive && std.emissive) {
          std.emissive.copy(saved.emissive);
          std.emissiveIntensity = saved.emissiveIntensity ?? 0;
        }
      }
      mat.needsUpdate = true;
    });
    if (!on) this.ghostSaved.clear();
  }

  // Called when the visitor closes a station card.
  resume() {
    if (this.controller.id !== "teleop" && this.holding) {
      const done = this.stations[this.targetIndex];
      this.visited[this.targetIndex] = true;
      this.holding = false;
      this.legFrom = { x: done.position[0], z: done.position[1] };
      const next = this.visited.findIndex((v) => !v);
      this.targetIndex = next === -1 ? this.stations.length : next;
      if (next !== -1) {
        this.emit({
          type: "log",
          text: `Waypoint ${next + 1}/${this.stations.length}: ${this.stations[next].shortTitle}.`,
        });
      }
    }
    if (this.visited.every(Boolean)) this.complete();
  }

  getTelemetry(): Telemetry {
    const ping = this.pingInfo();
    const k = this.kraken;
    return {
      x: this.state.x,
      z: this.state.z,
      psi: this.state.psi,
      u: this.state.u,
      r: this.state.r,
      tl: this.state.tl,
      tr: this.state.tr,
      battery: this.state.battery,
      distance: this.state.distance,
      elapsed: this.simTime,
      xte: this.lastXte,
      distToTarget: this.lastDist,
      targetIndex: this.targetIndex,
      visited: [...this.visited],
      holding: this.holding,
      trail: this.trailSamples,
      detections: this.detections,
      pingStrength: ping.strength,
      pingBin: ping.bin,
      pingBearing: ping.bearing,
      pingChirp: this.phase === "explore",
      ghost: this.ghost,
      edge: edgeDistance(this.state.x, this.state.z),
      cthulhu:
        this.cthulhu.mode === "wade" || this.cthulhu.mode === "grab"
          ? { x: this.cthulhu.x, z: this.cthulhu.z, dist: Math.hypot(this.cthulhu.x - this.state.x, this.cthulhu.z - this.state.z) }
          : null,
      // During the mission the mystery pinger is a faint second chirp.
      secretPing:
        this.phase === "run" ? clamp(1 - Math.hypot(COVE.x - this.state.x, COVE.z - this.state.z) / 170, 0.06, 1) * 0.55 : 0,
      secret:
        this.phase === "run" || this.phase === "explore"
          ? {
              kraken: { x: k.x, z: k.z, mode: k.mode, dist: Math.hypot(k.x - this.state.x, k.z - this.state.z) },
              found: this.found,
            }
          : null,
    };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.pipObserver.disconnect();
    this.buoys.forEach((b) => b.label.remove());
    this.cables.forEach((c) => c.tex.dispose());
    this.dot.dispose();
    this.pulseTex.dispose();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    this.renderer.dispose();
  }

  // ───────────── internals ─────────────

  private emit(e: WorldEvent) {
    this.listeners.forEach((l) => l(e));
  }

  private complete() {
    if (this.completed) return;
    this.completed = true;
    this.holding = false;
    this.emit({ type: "log", text: "All stations surveyed. Returning control.", level: "ok" });
    this.emit({
      type: "complete",
      stats: {
        elapsed: this.simTime,
        distance: this.state.distance,
        battery: this.state.battery,
        controller: this.controller.id,
      },
    });
  }

  private buildBuoys() {
    const tex = glowTexture();
    this.stations.forEach((station, i) => {
      const group = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: i % 2 ? "#e8eef0" : "#ff8a4a", roughness: 0.5 });
      const darkMat = new THREE.MeshStandardMaterial({ color: "#1b2226", roughness: 0.6 });
      const float = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.5, 20), bodyMat);
      float.position.y = 0.1;
      group.add(float);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.6, 10), darkMat);
      mast.position.y = 1.1;
      group.add(mast);
      const cage = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 4, 1, true), new THREE.MeshStandardMaterial({ color: "#1b2226", wireframe: true }));
      cage.position.y = 2.05;
      group.add(cage);
      const lamp = new THREE.MeshStandardMaterial({ color: "#062a2d", emissive: CYAN, emissiveIntensity: 1.5 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), lamp);
      bulb.position.y = 2.0;
      group.add(bulb);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      glow.scale.set(2.4, 2.4, 1);
      glow.position.y = 2.0;
      group.add(glow);
      group.position.set(station.position[0], 0, station.position[1]);
      this.scene.add(group);

      const label = document.createElement("div");
      label.className = "station-label";
      label.innerHTML = `<span class="station-num">${String(i + 1).padStart(2, "0")}</span><span class="station-name"></span><span class="station-dist"></span>`;
      (label.querySelector(".station-name") as HTMLElement).textContent = station.shortTitle;
      label.style.display = "none";
      this.labelLayer.appendChild(label);
      this.buoys.push({ group, lamp, glow, label, dist: label.querySelector(".station-dist") as HTMLElement, distText: "" });
    });
  }

  // Cables run like real ones: out of a terminal on the facing side of each
  // part, down onto the deck, around anything in the way, and in.
  private addCable(key: string, cable: CableSpec, instant: boolean) {
    const A = this.boat.components.get(cable.from)!;
    const B = this.boat.components.get(cable.to)!;
    const centre = (v: ComponentVisual) =>
      v.terminals.reduce((acc, t) => acc.add(t.p), new THREE.Vector3()).multiplyScalar(1 / v.terminals.length);
    const pick = (v: ComponentVisual, toward: THREE.Vector3) =>
      v.terminals.reduce((best, t) => (t.p.distanceTo(toward) < best.p.distanceTo(toward) ? t : best));
    const ta = pick(A, centre(B));
    const tb = pick(B, centre(A));
    // Several cables on one terminal fan out along the face.
    const slot = (t: Terminal) => {
      const k = t.used++;
      const amount = Math.ceil(k / 2) * 0.035 * (k % 2 ? -1 : 1);
      return t.p.clone().add(new THREE.Vector3(-t.n.z, 0, t.n.x).multiplyScalar(amount));
    };
    const pa = slot(ta);
    const pb = slot(tb);
    const a1 = pa.clone().addScaledVector(ta.n, 0.06);
    const b1 = pb.clone().addScaledVector(tb.n, 0.06);
    a1.y = surfaceY(a1.x);
    b1.y = surfaceY(b1.x);

    const lane = ((this.cableCount++ % 5) - 2) * 0.012;
    const dir = b1.clone().sub(a1);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const steps = Math.max(2, Math.round(dir.length() / 0.1));
    const points = [pa, a1];
    for (let i = 1; i < steps; i++) {
      const q = a1.clone().lerp(b1, i / steps).addScaledVector(perp, lane * Math.sin((Math.PI * i) / steps));
      (Object.keys(FOOTPRINTS) as ComponentId[]).forEach((id) => {
        if (id === cable.from || id === cable.to) return;
        const [x0, x1, z0, z1] = FOOTPRINTS[id]!;
        const m = 0.02;
        if (q.x > x0 - m && q.x < x1 + m && q.z > z0 - m && q.z < z1 + m) {
          // Step out through the nearest edge.
          const moves: Array<[number, number]> = [
            [x0 - m - q.x, 0],
            [x1 + m - q.x, 0],
            [0, z0 - m - q.z],
            [0, z1 + m - q.z],
          ];
          const [dx, dz] = moves.reduce((best, mv) => (Math.abs(mv[0] + mv[1]) < Math.abs(best[0] + best[1]) ? mv : best));
          q.x += dx;
          q.z += dz;
        }
      });
      q.y = surfaceY(q.x);
      points.push(q);
    }
    points.push(b1, pb);

    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
    const geo = new THREE.TubeGeometry(curve, CABLE_SEGMENTS, 0.0085, CABLE_RADIAL, false);
    const colour = cable.kind === "power" ? POWER : CYAN;
    const tex = this.pulseTex.clone();
    tex.repeat.x = Math.max(1, curve.getLength() / 0.22);
    tex.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({
      color: cable.kind === "power" ? "#3a1c16" : "#10292d",
      roughness: 0.45,
      metalness: 0.1,
      emissive: colour,
      emissiveMap: tex,
      emissiveIntensity: 1.6,
    });
    const mesh = new THREE.Mesh(geo, mat);
    if (!instant) geo.setDrawRange(0, 0);
    this.boat.body.add(mesh);
    // Wait for the parts to land before the cable snakes across.
    this.cables.set(key, { mesh, tex, kind: cable.kind, progress: instant ? 1 : 0, delay: instant ? 0 : 0.3 });
  }

  private updateCables(dt: number) {
    const load = (Math.abs(this.state.tl) + Math.abs(this.state.tr)) / 2;
    this.cables.forEach((c) => {
      if (c.progress < 1) {
        c.delay -= dt;
        if (c.delay <= 0) {
          c.progress = Math.min(1, c.progress + dt * 2.5);
          const segs = Math.ceil(c.progress * CABLE_SEGMENTS);
          c.mesh.geometry.setDrawRange(0, segs * CABLE_RADIAL * 6);
        }
      }
      // Power cables pulse harder when the thrusters are pulling current.
      c.tex.offset.x -= (c.kind === "power" ? 0.5 + load * 3 : 1.2) * dt;
    });
  }

  private updateFroth(dt: number, t: number) {
    const body = this.boat.body;
    const fx = Math.sin(this.state.psi);
    const fz = Math.cos(this.state.psi);
    const thrust = [this.state.tl, this.state.tr];
    const running = this.phase === "run" || this.phase === "complete" || this.phase === "explore";
    for (let side = 0; side < 2; side++) {
      const th = Math.abs(thrust[side]);
      this.frothAccum[side] += running && th > 0.08 ? (35 + 110 * th) * dt : 0;
      while (this.frothAccum[side] >= 1) {
        this.frothAccum[side] -= 1;
        this.tmpA.set(side === 0 ? 0.42 : -0.42, -0.13, -0.84).applyMatrix4(body.matrixWorld);
        const px = this.tmpA.x + (Math.random() - 0.5) * 0.12;
        const pz = this.tmpA.z + (Math.random() - 0.5) * 0.12;
        // Prop wash streams aft (forward in reverse), spreading sideways.
        const back = -Math.sign(thrust[side]) * (0.8 + 1.6 * th);
        const spread = (Math.random() - 0.5) * 1.0;
        this.spawnFroth(px, waveHeight(px, pz, t) + 0.04, pz, fx * back + fz * spread, 0.2 + Math.random() * 0.3, fz * back - fx * spread, 0.6 + Math.random() * 0.6);
      }
    }

    // The kraken churns the water as it swims, and a lot more when it
    // has reared up to chase.
    const kv = this.krakenVis.root;
    if (kv.visible && this.krakenRise.x > 0.15) {
      const k = this.kraken;
      this.frothAccum[2] += (8 + k.speed * 9) * this.krakenRise.x * dt;
      while (this.frothAccum[2] >= 1) {
        this.frothAccum[2] -= 1;
        const a = Math.random() * Math.PI * 2;
        const r = 1.2 + Math.random() * 1.4;
        const px = k.x + Math.sin(a) * r;
        const pz = k.z + Math.cos(a) * r;
        this.spawnFroth(px, waveHeight(px, pz, t) + 0.05, pz, Math.sin(a) * 0.6 - Math.sin(k.psi) * k.speed * 0.2, 0.4 + Math.random() * 0.8, Math.cos(a) * 0.6 - Math.cos(k.psi) * k.speed * 0.2, 0.7 + Math.random() * 0.6);
      }
    }
    if (!this.frothActive) return;

    let alive = false;
    const drag = Math.exp(-dt * 2.5);
    for (let i = 0; i < FROTH_COUNT; i++) {
      const j = i * 3;
      if (this.frothAge[i] >= this.frothLife[i]) {
        this.frothCol[j] = this.frothCol[j + 1] = this.frothCol[j + 2] = 0;
        continue;
      }
      alive = true;
      const age = (this.frothAge[i] += dt);
      this.frothVel[j] *= drag;
      this.frothVel[j + 2] *= drag;
      this.frothVel[j + 1] -= 1.4 * dt;
      const x = (this.frothPos[j] += this.frothVel[j] * dt);
      const z = (this.frothPos[j + 2] += this.frothVel[j + 2] * dt);
      this.frothPos[j + 1] = Math.max(this.frothPos[j + 1] + this.frothVel[j + 1] * dt, waveHeight(x, z, t) + 0.02);
      const f = Math.max(0, 1 - age / this.frothLife[i]);
      this.frothCol[j] = this.frothCol[j + 1] = this.frothCol[j + 2] = f * f * 0.65;
    }
    this.froth.geometry.attributes.position.needsUpdate = true;
    this.froth.geometry.attributes.color.needsUpdate = true;
    // One last upload with everything faded out, then go quiet.
    this.frothActive = alive;
  }

  private spawnFroth(px: number, py: number, pz: number, vx: number, vy: number, vz: number, life: number) {
    const i = this.frothCursor;
    this.frothCursor = (i + 1) % FROTH_COUNT;
    this.frothPos[i * 3] = px;
    this.frothPos[i * 3 + 1] = py;
    this.frothPos[i * 3 + 2] = pz;
    this.frothVel[i * 3] = vx;
    this.frothVel[i * 3 + 1] = vy;
    this.frothVel[i * 3 + 2] = vz;
    this.frothAge[i] = 0;
    this.frothLife[i] = life;
    this.frothActive = true;
  }

  // A burst of spray, thrown up and out.
  private splash(x: number, z: number, count: number, power: number) {
    for (let n = 0; n < count; n++) {
      const a = Math.random() * Math.PI * 2;
      const out = (0.3 + Math.random()) * power;
      this.spawnFroth(
        x + Math.sin(a) * 0.4,
        waveHeight(x, z, this.time) + 0.1,
        z + Math.cos(a) * 0.4,
        Math.sin(a) * out,
        0.6 + Math.random() * power * 0.5,
        Math.cos(a) * out,
        0.8 + Math.random() * 0.7
      );
    }
  }

  private measurePip() {
    if (!this.pipEl) {
      this.pipRect = null;
      return;
    }
    const rect = this.pipEl.getBoundingClientRect();
    const host = this.canvas.getBoundingClientRect();
    this.pipRect =
      rect.width > 0 && rect.height > 0
        ? { x: rect.left - host.left, y: host.bottom - rect.bottom, w: rect.width, h: rect.height }
        : null;
  }

  private addPing(x: number, z: number, strength: number) {
    this.pings[this.pingCursor].set(x, z, this.time, strength);
    this.pingCursor = (this.pingCursor + 1) % MAX_PINGS;
  }

  private pingInfo() {
    if (this.phase === "explore") {
      // Always faintly audible, so there's something to follow from
      // anywhere on the chart.
      const dx = COVE.x - this.state.x;
      const dz = COVE.z - this.state.z;
      const d = Math.hypot(dx, dz);
      const bearing = (wrapAngle(Math.atan2(dx, dz) - this.state.psi) * 180) / Math.PI;
      return { strength: clamp(1 - d / 170, 0.08, 1), bin: SECRET_BIN, bearing: -bearing };
    }
    if (this.phase !== "run") return { strength: 0, bin: 0, bearing: 0 };
    let idx = this.targetIndex;
    if (this.controller.id === "teleop") {
      // Hear the nearest unvisited station.
      let best = Infinity;
      idx = -1;
      this.stations.forEach((s, i) => {
        if (this.visited[i]) return;
        const d = Math.hypot(s.position[0] - this.state.x, s.position[1] - this.state.z);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
    }
    const st = this.stations[idx];
    if (!st) return { strength: 0, bin: 0, bearing: 0 };
    const dx = st.position[0] - this.state.x;
    const dz = st.position[1] - this.state.z;
    const d = Math.hypot(dx, dz);
    const bearing = (wrapAngle(Math.atan2(dx, dz) - this.state.psi) * 180) / Math.PI;
    return { strength: clamp(1 - d / 70, 0, 1), bin: st.pingBin, bearing: -bearing };
  }

  private resize() {
    const parent = this.canvas.parentElement ?? this.canvas;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.measurePip();
  }

  private stepSim(dt: number) {
    const N = this.stations.length;
    const teleop = this.controller.id === "teleop";
    const target = this.stations[Math.min(this.targetIndex, N - 1)];
    const leg: Leg = { from: this.legFrom, to: { x: target.position[0], z: target.position[1] } };

    const cmd = teleop ? teleopCommand(this.teleop, this.state) : autoCommand(this.state, leg, this.controller, this.holding);
    stepBoat(this.state, cmd, dt, this.simTime);
    this.simTime += dt;

    // The hard wall. Cthulhu should get the boat long before this.
    this.state.x = clamp(this.state.x, HARD.xMin, HARD.xMax);
    this.state.z = clamp(this.state.z, HARD.zMin, HARD.zMax);

    const impact = collideRocks(this.state);
    this.bonkCooldown -= dt;
    if (impact > 2.5 && this.bonkCooldown <= 0) {
      this.bonkCooldown = 2;
      this.shake = Math.max(this.shake, Math.min(0.6, impact / 12));
      this.splash(this.state.x, this.state.z, 14, 1.5);
      this.emit({ type: "log", text: "Bonk. Uncharted rock.", level: "warn" });
    }

    this.stepSecret(dt);
    if (this.phase === "explore" || this.dead) return;

    if (!teleop) {
      this.lastXte = crossTrack(this.state, leg);
      this.lastDist = Math.hypot(leg.to.x - this.state.x, leg.to.z - this.state.z);
      if (!this.holding && this.targetIndex < N && this.lastDist < ARRIVAL_RADIUS) {
        this.holding = true;
        this.addPing(this.state.x, this.state.z, 1);
        this.emit({ type: "log", text: `Station ${this.targetIndex + 1} reached. Holding position.`, level: "ok" });
        this.emit({ type: "station", index: this.targetIndex });
      }
    } else {
      this.lastXte = 0;
      let nearest = Infinity;
      this.stations.forEach((s, i) => {
        const d = Math.hypot(s.position[0] - this.state.x, s.position[1] - this.state.z);
        if (!this.visited[i]) nearest = Math.min(nearest, d);
        if (!this.visited[i] && d < ARRIVAL_RADIUS + 0.5) {
          this.visited[i] = true;
          this.targetIndex = this.visited.filter(Boolean).length;
          this.addPing(this.state.x, this.state.z, 1);
          this.emit({ type: "log", text: `Station ${i + 1} surveyed (${this.targetIndex}/${N}).`, level: "ok" });
          this.emit({ type: "station", index: i });
        }
      });
      this.lastDist = Number.isFinite(nearest) ? nearest : 0;
    }

    // Sensor flavour in the log.
    this.stations.forEach((s, i) => {
      if (this.visited[i] || this.announcedNear.has(i)) return;
      if (!teleop && i !== this.targetIndex) return;
      const d = Math.hypot(s.position[0] - this.state.x, s.position[1] - this.state.z);
      if (d < 16) {
        this.announcedNear.add(i);
        const text =
          s.sensor === "hydrophone"
            ? `Hydrophone: pinger ${i + 1} at ${s.pingKHz} kHz, range ≈ ${d.toFixed(0)} m.`
            : `Camera: buoy ${i + 1} detected, range ≈ ${d.toFixed(0)} m.`;
        this.emit({ type: "log", text });
      }
    });
  }

  // The rock field, the chest and the kraken: live during the mission and
  // in free roam afterwards.
  private stepSecret(dt: number) {
    const s = this.state;
    const dCove = Math.hypot(COVE.x - s.x, COVE.z - s.z);
    if (this.phase === "explore") {
      this.lastDist = dCove;
      this.lastXte = 0;
    }

    if (!this.hintedSecret && this.phase === "run" && this.simTime > 12) {
      this.hintedSecret = true;
      this.emit({ type: "log", text: `Hydrophone: faint ${SECRET_KHZ} kHz chirp. Not one of ours.` });
    }
    if (!this.announcedCove && dCove < 40) {
      this.announcedCove = true;
      this.emit({ type: "log", text: "Sonar: rock field. Something big is moving in it.", level: "warn" });
    }

    if (!this.found && dCove < TREASURE_RADIUS) {
      this.found = true;
      this.addPing(COVE.x, COVE.z, 1);
      // It backs off: the dive timer only runs once the card is closed.
      this.kraken.mode = "dive";
      this.kraken.timer = 3;
      this.emit({ type: "log", text: "Pinger located: a chest on the rock.", level: "ok" });
      this.emit({ type: "treasure" });
    }

    this.stepEdge(dt);
    if (this.dead || this.krakenFrozen) return;
    const k = this.kraken;
    const event = stepKraken(k, s, dt);
    if (event === "chase") {
      this.emit({ type: "log", text: "Sonar: large contact, closing fast!", level: "warn" });
    } else if (event === "lost") {
      this.emit({ type: "log", text: "Contact lost." });
    } else if (event === "caught") {
      if (this.ghost) {
        this.emit({ type: "log", text: "It swipes right through you. Spooky." });
      } else {
        this.kill();
      }
    }
  }

  // The edge of the map and the Cthulhu that guards it.
  private stepEdge(dt: number) {
    const s = this.state;
    const edge = edgeDistance(s.x, s.z);
    if (edge > 20) this.warnedEdge = false;
    else if (!this.warnedEdge && edge < 12) {
      this.warnedEdge = true;
      this.emit({ type: "log", text: "Nav: approaching the edge of the survey area.", level: "warn" });
    }
    const before = this.cthulhu.mode;
    const event = stepCthulhu(this.cthulhu, s, dt);
    if (event === "spawn") {
      this.cthulhuRise = -45;
      this.splash(this.cthulhu.x, this.cthulhu.z, 90, 5);
      this.shake = Math.max(this.shake, 0.4);
      this.emit({ type: "log", text: "Sonar: something HUGE is rising from the deep!", level: "warn" });
    } else if (event === "left") {
      this.emit({ type: "log", text: "Sonar: it's sinking back down. That was close." });
    } else if (event === "caught") {
      this.kill("cthulhu");
    }
    if (before === "wade" && this.cthulhu.mode === "grab") {
      this.shake = Math.max(this.shake, 0.5);
      this.emit({ type: "log", text: "Ph'nglui mglw'nafh Cthulhu R'lyeh wgah'nagl fhtagn.", level: "warn" });
    }
  }

  private kill(cause: "kraken" | "cthulhu" = "kraken") {
    const s = this.state;
    this.dead = true;
    this.deathCause = cause;
    this.deathAge = 0;
    this.holding = false;
    s.tl = s.tr = s.u = s.v = 0;
    this.shake = 1;
    this.splash(s.x, s.z, 90, 3.5);
    this.emit({
      type: "log",
      text: cause === "cthulhu" ? "⚠ Seized by Cthulhu. USV-01 is being eaten." : "⚠ Hull breach. USV-01 is going down.",
      level: "warn",
    });
  }

  // After a kill: drag the boat into the kraken and under, then report it.
  private stepDeath(dt: number) {
    const before = this.deathAge;
    this.deathAge += dt;
    if (this.deathCause === "cthulhu") {
      // Plucked off the water, raised to the face and eaten. The claw and
      // mouth positions come from the last frame's pose.
      if (this.cthulhu.mode !== "idle") stepCthulhu(this.cthulhu, this.state, dt);
      const s = this.state;
      const eat = THREE.MathUtils.smoothstep(this.deathAge, CTHULHU_EAT_AT, CTHULHU_EAT_AT + 0.5);
      if (eat < 1) {
        this.carried = true;
        const target = this.tmpA.copy(this.cthulhuHand).lerp(this.cthulhuMouth, eat);
        const pull = this.deathAge < 0.5 ? 1 - Math.exp(-dt * 8) : 1;
        s.x += (target.x - s.x) * pull;
        s.z += (target.z - s.z) * pull;
        this.carryY += (target.y - this.carryY) * pull;
        this.boatScale = 1 - eat;
        s.r += (1.5 - s.r) * (1 - Math.exp(-dt * 2));
        s.psi = wrapAngle(s.psi + s.r * dt);
      } else {
        // Gone. Leave the (hidden) boat at its feet so the camera orbits there.
        this.carried = false;
        this.boatScale = 0;
        s.x = this.cthulhu.x;
        s.z = this.cthulhu.z;
      }
      if (before < CTHULHU_EAT_AT + 0.5 && this.deathAge >= CTHULHU_EAT_AT + 0.5) {
        this.shake = Math.max(this.shake, 0.6);
        this.emit({ type: "log", text: "⚠ Crunch. Signal lost.", level: "warn" });
      }
    } else {
      const k = this.kraken;
      const pull = 1 - Math.exp(-dt * 1.6);
      this.state.x += (k.x - this.state.x) * pull;
      this.state.z += (k.z - this.state.z) * pull;
      this.state.r += (2.5 - this.state.r) * pull;
      this.state.psi = wrapAngle(this.state.psi + this.state.r * dt);
      this.sink = Math.min(3, Math.max(0, this.deathAge - 0.4) * 1.6);
    }
    const reportAt = this.deathCause === "cthulhu" ? CTHULHU_EAT_AT + 1.4 : 2;
    if (before < reportAt && this.deathAge >= reportAt) this.emit({ type: "destroyed", cause: this.deathCause });
  }

  private updateTrail(dt: number) {
    this.trailTimer += dt;
    if (this.trailTimer < 0.15) return;
    this.trailTimer = 0;
    const max = this.trailPositions.length / 3;
    if (this.trailCount >= max) {
      this.trailPositions.copyWithin(0, 3);
      this.trailCount = max - 1;
    }
    const i = this.trailCount * 3;
    this.trailPositions[i] = this.state.x;
    this.trailPositions[i + 1] = 0.12;
    this.trailPositions[i + 2] = this.state.z;
    this.trailCount += 1;
    this.trail.geometry.setDrawRange(0, this.trailCount);
    (this.trail.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    if (this.trailCount % 3 === 0) {
      this.trailSamples = [...this.trailSamples.slice(-240), [this.state.x, this.state.z]];
    }
  }

  private updateBoatVisual(t: number, dt: number) {
    const { root, body, components, props, mast, lights } = this.boat;
    const { x, z, u, r, psi } = this.state;
    const speed = clamp(u / TOP_SPEED, 0, 1);
    const accel = (u - this.prevU) / Math.max(dt, 1e-3);
    this.prevU = u;
    this.accelS += (clamp(accel, -8, 8) - this.accelS) * Math.min(1, dt * 6);

    // Heave rides the waves with a little lag and lifts as the hull gets
    // up to speed.
    root.position.set(x, this.heave.step(waveHeight(x, z, t) * 0.8 + 0.02 + speed * 0.035, dt) - this.sink, z);
    if (this.carried) root.position.y = this.carryY;
    else this.carryY = root.position.y;
    root.scale.setScalar(Math.max(this.boatScale, 1e-3));
    root.visible = this.boatScale > 0.01;
    const idleSway = this.phase === "run" || this.phase === "explore" ? 0 : Math.sin(t * 0.35) * 0.06;
    root.rotation.y = psi + idleSway;

    const slope = waveSlope(x, z, t);
    const c = Math.cos(psi);
    const s = Math.sin(psi);
    const along = slope.dx * s + slope.dz * c;
    const across = slope.dx * c - slope.dz * s;
    // Bow lifts under acceleration and at speed; the hull banks into turns.
    body.rotation.x = this.pitch.step(-along * 0.8 - speed * 0.06 - this.accelS * 0.02, dt);
    body.rotation.z = this.roll.step(clamp(across * 0.8 - u * r * 0.05, -0.3, 0.3), dt) + this.sink * 0.35;
    // The GPS mast is springy: it whips back on acceleration and out in turns.
    mast.rotation.x = this.mastX.step(-this.accelS * 0.035, dt);
    mast.rotation.z = this.mastZ.step(u * r * 0.04, dt);

    props[0].rotation.z += (this.state.tl * 38 + 0.6) * dt;
    props[1].rotation.z -= (this.state.tr * 38 + 0.6) * dt;

    const c1 = 1.70158;
    components.forEach((visual, id) => {
      visual.flash = Math.max(0, visual.flash - dt * 1.2);
      visual.drop = Math.max(0, visual.drop - dt * 2.4);
      // Newly wired parts drop onto the deck and settle with a small bounce.
      const k = 1 - visual.drop;
      const ease = 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
      const offset = visual.drop > 0 ? 0.6 * (1 - ease) : 0;
      visual.meshes.forEach((m, i) => (m.position.y = visual.base[i].y + offset));
      const hl = this.highlight === id;
      const pulse = hl ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
      const opacity = visual.wired ? Math.min(1, 0.3 + k * 1.4) : hl ? 0.55 : 0.16;
      for (const m of visual.materials) {
        m.opacity = this.ghost ? opacity * 0.35 : opacity;
        m.depthWrite = visual.wired && !this.ghost;
        m.emissiveIntensity = (visual.wired ? 0.12 : 0) + visual.flash * 1.8 + pulse + (this.ghost ? 0.7 : 0);
      }
    });

    // Lights come on once the boat has power; the status LED blinks once
    // the computer is up.
    const powered = components.get("battery")!.wired && components.get("power")!.wired && !this.dead;
    lights.forEach((l, i) => {
      const on = i === 3 ? powered && components.get("computer")!.wired && Math.sin(t * 5) > -0.2 : powered;
      l.bulb.visible = l.sprite.visible = on;
    });
  }

  private updateBuoys(t: number) {
    const showLabels = this.phase === "run" || this.phase === "complete" || this.phase === "explore";
    const w = this.width;
    const h = this.height;
    const v = this.tmpA;
    this.stations.forEach((station, i) => {
      const b = this.buoys[i];
      const [x, z] = station.position;
      b.group.position.y = waveHeight(x, z, t) * 0.9;
      const slope = waveSlope(x, z, t);
      b.group.rotation.set(-slope.dz * 0.5, 0, slope.dx * 0.5);

      const active =
        this.phase === "run" &&
        !this.visited[i] &&
        (this.controller.id === "teleop" || i === this.targetIndex);
      const done = this.visited[i];
      const blink = active ? 0.6 + 0.4 * Math.max(0, Math.sin(t * 4 + i)) : done ? 0.35 : 0.55;
      b.lamp.emissiveIntensity = 1 + blink * 2;
      b.glow.material.opacity = blink;
      b.lamp.emissive.set(done ? "#7dffb0" : "#00EFFF");
      b.glow.material.color.set(done ? "#7dffb0" : "#ffffff");

      if (!showLabels) return;
      v.set(x, 3.0, z).project(this.camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      b.label.style.opacity = visible ? "1" : "0";
      if (!visible) return;
      b.label.style.transform = `translate(-50%, -100%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      b.label.classList.toggle("visited", done);
      b.label.classList.toggle("active", active);
      const d = Math.hypot(x - this.state.x, z - this.state.z);
      // Only the station being steered for (or one close by) gets its full
      // name, so distant labels don't pile up on the horizon.
      const steering = active && this.controller.id !== "teleop";
      b.label.classList.toggle("compact", !steering && d > 22 && this.phase === "run");
      const text = done ? "✓" : `${d.toFixed(0)} m`;
      if (text !== b.distText) {
        b.dist.textContent = text;
        b.distText = text;
      }
    });
  }

  private updateBeacons() {
    if (this.phase === "explore") {
      // The mystery pinger: a faint ring on the water, now and then.
      if (this.found || this.time < this.nextBeaconPing) return;
      this.nextBeaconPing = this.time + 3.4;
      this.addPing(COVE.x, COVE.z, 0.3);
      return;
    }
    if (this.phase !== "run") return;
    if (this.time < this.nextBeaconPing) return;
    this.nextBeaconPing = this.time + 2.6;
    this.stations.forEach((s, i) => {
      const active = !this.visited[i] && (this.controller.id === "teleop" || i === this.targetIndex);
      if (active) this.addPing(s.position[0], s.position[1], this.controller.id === "teleop" ? 0.45 : 0.7);
    });
  }

  private updateCamera(dt: number) {
    const boatPos = this.boat.root.position;
    const desiredPos = this.tmpA;
    const desiredLook = this.tmpB;
    let stiffness = 2.5;
    let fov = 50;
    const orbitSpeed = this.reducedMotion ? 0 : 0.07;

    if (this.phase === "landing" || this.phase === "complete" || this.phase === "lost") {
      this.orbitAngle += dt * orbitSpeed;
      const wide = this.phase !== "landing";
      // Eaten by Cthulhu: stand well back so it fills the frame as it sinks.
      const giant = this.phase === "lost" && this.deathCause === "cthulhu";
      const radius = giant ? 60 : this.phase === "lost" ? 13 : wide ? 9 : 5.4;
      desiredPos.set(boatPos.x + Math.sin(this.orbitAngle) * radius, giant ? 12 : 1.7 + (wide ? 2.5 : 0), boatPos.z + Math.cos(this.orbitAngle) * radius);
      desiredLook.set(boatPos.x, giant ? 12 : 0.3, boatPos.z);
      stiffness = 1.5;
    } else if (this.phase === "build" || this.phase === "control") {
      this.orbitAngle += dt * orbitSpeed * 1.2;
      // Back off on portrait screens so the whole boat fits across.
      const dist = 3.4 * (this.camera.aspect < 0.9 ? 1.75 : 1);
      desiredPos.set(boatPos.x + Math.sin(this.orbitAngle) * dist, 2.1 * (dist / 3.4), boatPos.z + Math.cos(this.orbitAngle) * dist);
      desiredLook.set(boatPos.x, 0.15, boatPos.z);
    } else if (this.dead && this.deathCause === "cthulhu") {
      // Being eaten: stand off from Cthulhu, on the side the camera is
      // already on, and watch the claw carry the boat up to its face.
      const c = this.cthulhu;
      let dx = this.camPos.x - c.x;
      let dz = this.camPos.z - c.z;
      const len = Math.hypot(dx, dz) || 1;
      dx /= len;
      dz /= len;
      desiredPos.set(c.x + dx * 52, 10, c.z + dz * 52);
      desiredLook.copy(this.cthulhuHead).lerp(this.boat.root.position, 0.4);
      stiffness = 1.8;
      fov = 58;
    } else if (this.camMode === "overview") {
      desiredPos.set(this.state.x - 6, 46, this.state.z - 30);
      desiredLook.set(this.state.x, 0, this.state.z + 4);
      stiffness = 1.6;
    } else {
      // Chase cam: pulls back and widens with speed for a sense of pace.
      const speed = clamp(this.state.u / TOP_SPEED, 0, 1);
      const fx = Math.sin(this.state.psi);
      const fz = Math.cos(this.state.psi);
      const back = 7.5 + speed * 2;
      // With Cthulhu close, back off and look up at it.
      const w = this.cthulhuFocus;
      const ground = this.carried ? Math.min(this.carryY, 6) : 0;
      desiredPos.set(boatPos.x - fx * (back + w * 14), ground + 3.4 + speed * 0.5 + w * 4, boatPos.z - fz * (back + w * 14));
      desiredLook.set(boatPos.x + fx * 4, 0.4, boatPos.z + fz * 4);
      if (w > 0) desiredLook.lerp(this.cthulhuHead, w * 0.75);
      stiffness = 3.4;
      fov = 50 + speed * 10 + w * 14;
    }
    this.fov += (fov - this.fov) * (1 - Math.exp(-dt * 2));
    if (Math.abs(this.camera.fov - this.fov) > 0.02) {
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
    }
    const k = 1 - Math.exp(-dt * stiffness);
    this.camPos.lerp(desiredPos, k);
    this.camLook.lerp(desiredLook, k * 1.4);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    if (this.shake > 0.001) {
      this.shake *= Math.exp(-dt * 3);
      const a = this.reducedMotion ? 0.08 : 0.35;
      this.camera.position.x += (Math.random() - 0.5) * this.shake * a;
      this.camera.position.y += (Math.random() - 0.5) * this.shake * a;
    }

    // Framing offset so the boat isn't hidden behind the UI panel.
    const kf = 1 - Math.exp(-dt * 3);
    this.framing.x += (this.framingTarget.x - this.framing.x) * kf;
    this.framing.y += (this.framingTarget.y - this.framing.y) * kf;
    const w = this.width;
    const h = this.height;
    if (Math.abs(this.framing.x) > 0.001 || Math.abs(this.framing.y) > 0.001) {
      this.camera.setViewOffset(w, h, -this.framing.x * w, -this.framing.y * h, w, h);
    } else if (this.camera.view) {
      this.camera.clearViewOffset();
    }
  }

  private updateDetections() {
    this.detections = [];
    if ((this.phase !== "run" && this.phase !== "explore") || !this.pipEl) return;
    const v = this.tmpA;
    if (this.phase === "explore") {
      // The classifier has never seen either of these before.
      const k = this.kraken;
      if (this.krakenRise.x > 0.3) {
        this.detect(k.x, 0.6, k.z, 9, "unknown_large", clamp(0.22 + 0.25 * Math.sin(this.time * 3.1), 0.12, 0.47));
      }
      if (this.chest.root.visible) this.detect(COVE.x, ISLET.h, COVE.z, 1.8, this.found ? "chest" : "chest?", 0.81);
      return;
    }
    this.stations.forEach((s, i) => {
      if (this.visited[i]) return;
      const d = Math.hypot(s.position[0] - this.state.x, s.position[1] - this.state.z);
      if (d > 40) return;
      v.set(s.position[0], 1.1, s.position[1]).project(this.pipCamera);
      if (v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) return;
      const size = clamp(3.2 / Math.max(d, 1), 0.04, 0.6);
      this.detections.push({
        x: (v.x + 1) / 2 - size * 0.35,
        y: (1 - v.y) / 2 - size * 0.7,
        w: size * 0.7,
        h: size * 1.4,
        label: `buoy_${i + 1}`,
        conf: clamp(0.99 - d / 120, 0.55, 0.99),
      });
    });
  }

  private updateCthulhu(t: number, dt: number) {
    const c = this.cthulhu;
    const v = this.cthulhuVis;
    if (c.mode === "idle") {
      v.root.visible = false;
      this.cthulhuLight.intensity = 0;
      this.cthulhuRise = -45;
      this.cthulhuFocus += (0 - this.cthulhuFocus) * (1 - Math.exp(-dt * 2));
      return;
    }
    v.root.visible = true;

    // Wading it heaves up out of the sea and strides in, arms swinging;
    // grabbing it leans right over with a claw outstretched; eating it lifts
    // the boat to its face, the tentacles part, and then it sinks away.
    let rise = 0;
    let riseRate = 1.3;
    let lean = 0.1;
    let reach = 0;
    let lift = 0;
    let splay = 0;
    if (c.mode === "grab") {
      lean = 0.38;
      reach = 1;
      splay = 0.4;
    } else if (c.mode === "consume") {
      const eaten = c.t > CTHULHU_EAT_AT + 0.6;
      lean = c.t < 0.4 ? 0.38 : 0.12;
      reach = 1;
      lift = c.t > 0.25 ? 1 : 0;
      splay = c.t > 0.8 && !eaten ? 1 : 0;
      if (c.t > CTHULHU_EAT_AT + 2.2) {
        rise = -60;
        riseRate = 0.35;
        lift = 0;
        reach = 0;
      }
    } else if (c.mode === "leave") {
      rise = -60;
      riseRate = 0.5;
      lean = 0;
    }
    const k = (rate: number) => 1 - Math.exp(-dt * rate);
    this.cthulhuRise += (rise - this.cthulhuRise) * k(riseRate);
    this.cthulhuLean += (lean - this.cthulhuLean) * k(3);
    this.cthulhuReach += (reach - this.cthulhuReach) * k(5);
    this.cthulhuLift += (lift - this.cthulhuLift) * k(2.6);
    this.cthulhuSplay += (splay - this.cthulhuSplay) * k(4);

    const stride = t * (1.2 + c.speed * 0.05);
    const moving = clamp(c.speed / 10, 0, 1);
    v.root.position.set(c.x, this.cthulhuRise + waveHeight(c.x, c.z, t) * 0.3, c.z);
    v.root.rotation.y = c.psi;
    v.bob.position.y = Math.abs(Math.sin(stride)) * 1.2 * moving;
    v.bob.rotation.z = Math.sin(stride) * 0.05 * moving + Math.sin(t * 0.7) * 0.02;
    v.lean.rotation.x = this.cthulhuLean;
    v.head.rotation.x = -this.cthulhuLean * 0.5 + Math.sin(t * 0.9) * 0.04;
    v.head.rotation.y = Math.sin(t * 0.5) * 0.06;

    // Arms. The right one (side 1) does the grabbing.
    const reachK = this.cthulhuReach;
    const liftK = this.cthulhuLift;
    for (const arm of v.arms) {
      const swing = Math.sin(stride + (arm.side > 0 ? 0 : Math.PI)) * 0.35 * moving;
      const grabber = arm.side > 0;
      const restS = -0.45 + swing;
      const restE = -0.8;
      const reachS = grabber ? -1.15 : -0.7;
      const reachE = grabber ? -0.35 : -1.1;
      const liftS = grabber ? -2.0 : -0.7;
      const liftE = grabber ? -1.95 : -1.1;
      let sx = THREE.MathUtils.lerp(restS, reachS, reachK);
      let ex = THREE.MathUtils.lerp(restE, reachE, reachK);
      if (grabber) {
        sx = THREE.MathUtils.lerp(sx, liftS, liftK);
        ex = THREE.MathUtils.lerp(ex, liftE, liftK);
      }
      arm.shoulder.rotation.set(sx, 0, arm.side * (0.12 + 0.1 * reachK) * (grabber ? 1 - liftK * 0.9 : 1));
      arm.elbow.rotation.x = ex;
      arm.hand.rotation.x = grabber ? -0.3 * reachK + 0.5 * liftK : 0;
      // Claws flex while reaching and clench shut on the boat.
      const clench = grabber && c.mode === "consume" ? 1 : 0;
      arm.fingers.forEach((f, i) => {
        f.rotation.x = 0.25 + Math.sin(t * 3 + i) * 0.08 * (1 - clench) + clench * 0.9;
      });
    }

    // Face tentacles hang and writhe, curling at the tips, and peel open
    // like a flower to feed.
    const splayK = this.cthulhuSplay;
    const dir = this.ctDir;
    const q = this.ctQuat;
    for (const tn of v.tentacles) {
      const n = tn.pts.length - 1;
      const ds = tn.length / n;
      dir.set(tn.side * (0.25 + splayK * 1.1), -0.85 + splayK * 0.8, 0.5 + splayK * 0.4).normalize();
      tn.pts[0].copy(tn.root);
      const hang = 1 - splayK * 0.85;
      for (let k = 1; k <= n; k++) {
        const s = k / n;
        const droop = hang * (s < 0.4 ? 1.6 : s > 0.7 ? -5 : 0) - splayK * 1.2 * s;
        const pitchK = droop + Math.sin(t * 2.1 - s * 5 + tn.phase) * 1.3;
        const yawK = Math.sin(t * 1.5 - s * 4 + tn.phase * 1.7) * 1.1 + tn.side * (0.5 + splayK * 1.5) * s;
        dir.applyQuaternion(q.setFromAxisAngle(AXIS_X, pitchK / n));
        dir.applyQuaternion(q.setFromAxisAngle(AXIS_Y, yawK / n));
        tn.pts[k].copy(tn.pts[k - 1]).addScaledVector(dir, ds);
      }
      tn.tube.update(tn.pts);
    }

    // Wings half-folded, flexing; they flare wide for the grab.
    const flare = Math.max(reachK, splayK);
    for (const w of v.wings) {
      w.pivot.rotation.y = w.side * (0.9 - flare * 0.65 + Math.sin(t * 1.6) * 0.06);
      w.pivot.rotation.z = w.side * (0.15 + flare * 0.25);
    }

    // Eyes burn brighter as it closes in; the mouth glows when it opens.
    const pulse = 0.75 + 0.25 * Math.sin(t * 4);
    v.eyeGlows.forEach((g) => {
      g.material.opacity = pulse * (c.mode === "leave" ? 0.5 : 1);
      g.scale.setScalar(6 + reachK * 3);
    });
    v.mouthGlow.material.opacity = splayK * pulse;
    v.mouth.scale.setScalar(Math.max(0.01, splayK));
    v.mouth.visible = splayK > 0.02;

    // Where the claw and mouth are, for carrying and eating the boat.
    v.root.updateMatrixWorld();
    v.arms[0].grip.getWorldPosition(this.cthulhuHand);
    v.mouth.getWorldPosition(this.cthulhuMouth);
    v.head.getWorldPosition(this.cthulhuHead);
    // Its eyes light up the water (and the boat) in front of it.
    this.cthulhuLight.position.set(this.cthulhuHead.x + Math.sin(c.psi) * 14, this.cthulhuHead.y + 6, this.cthulhuHead.z + Math.cos(c.psi) * 14);
    this.cthulhuLight.intensity = 40 * clamp((this.cthulhuRise + 30) / 30, 0, 1) * pulse;

    // White water churning round its waist as it wades.
    if (this.cthulhuRise > -20 && c.mode !== "leave") {
      this.cthulhuSpray += (30 + c.speed * 4) * dt;
      while (this.cthulhuSpray >= 1) {
        this.cthulhuSpray -= 1;
        const a = Math.random() * Math.PI * 2;
        const r = 7 + Math.random() * 2;
        const px = c.x + Math.sin(a) * r;
        const pz = c.z + Math.cos(a) * r;
        this.spawnFroth(px, waveHeight(px, pz, t) + 0.1, pz, Math.sin(a) * 3, 1.5 + Math.random() * 3, Math.cos(a) * 3, 0.8 + Math.random() * 0.8);
      }
    }

    // The chase cam tilts up to take it in while it's close.
    const d = Math.hypot(c.x - this.state.x, c.z - this.state.z);
    const focus = c.mode === "leave" || this.cthulhuRise < -30 ? 0 : clamp(1.4 - d / 90, 0, 1);
    this.cthulhuFocus += (focus - this.cthulhuFocus) * k(2);
  }

  private updateSecret(t: number, dt: number) {
    const chest = this.chest;
    if (chest.root.visible) {
      chest.led.visible = Math.sin(t * 6) > 0.3;
      this.lidOpen += ((this.found ? 1 : 0) - this.lidOpen) * (1 - Math.exp(-dt * 3));
      chest.lid.rotation.x = -1.2 * this.lidOpen;
      chest.glow.material.opacity = 0.3 + 0.2 * Math.sin(t * 2.4) + this.lidOpen * 0.5;
      chest.glow.scale.setScalar(2.2 + this.lidOpen * 1.8);
      chest.gold.emissiveIntensity = 0.5 + this.lidOpen * 1.2;
    }

    // Foam rings ride the swell around each rock.
    const m = this.tmpMatrix;
    [ISLET, ...ROCKS].forEach((rock, i) => {
      const r = rock.r * (1 + 0.06 * Math.sin(t * 1.7 + i));
      m.makeScale(r, 1, r);
      m.setPosition(rock.x, waveHeight(rock.x, rock.z, t) + 0.03, rock.z);
      this.foam.setMatrixAt(i, m);
    });
    this.foam.instanceMatrix.needsUpdate = true;

    const kv = this.krakenVis;
    const awake = this.phase === "run" || this.phase === "explore" || this.phase === "complete" || this.phase === "lost";
    if (!awake) {
      kv.root.visible = false;
      return;
    }
    const k = this.kraken;
    // After a kill it stays reared up over the wreck for a moment, then
    // sinks away with it.
    const chasing = this.dead ? this.deathAge < 2.2 : k.mode === "chase" || k.mode === "alert";
    // Roaming, it's a hump in the water; chasing, it rears up.
    const target = chasing ? 1 : k.mode === "dive" || this.dead ? 0 : 0.55;
    const rise = clamp(this.krakenRise.step(target, dt), 0, 1.15);
    kv.root.visible = rise > 0.02;
    if (!kv.root.visible) return;

    kv.root.position.set(k.x, 0, k.z);
    kv.root.rotation.y = k.psi;
    kv.body.position.y = -3.5 + 3.2 * Math.sqrt(rise) + waveHeight(k.x, k.z, t) * 0.8;
    kv.body.rotation.x = -0.12 * rise + Math.sin(t * 1.3) * 0.04;

    const speed = 1.4 + rise * 2.4;
    kv.tentacles.forEach((ten) => {
      // Raised arms tower up during a chase; while roaming one now and then
      // flicks out of the water.
      const flick = Math.max(0, Math.sin(t * 0.5 + ten.phase)) ** 3;
      const up = ten.raised ? (chasing ? rise : rise * (0.35 + 0.9 * flick)) : rise * 0.4;
      ten.joints.forEach((joint, j) => {
        const wave = Math.sin(t * speed + ten.phase - j * 0.65);
        joint.rotation.x = j === 0 ? 1.2 - up * 0.8 + wave * 0.12 : 0.13 + wave * (0.16 + up * 0.2);
        joint.rotation.z = Math.sin(t * speed * 0.7 + ten.phase * 1.3 - j * 0.5) * 0.15;
      });
    });

    kv.eyeMat.color.copy(chasing ? EYE_ANGRY : EYE_CALM);
    for (const g of kv.eyeGlows) {
      g.material.color.copy(chasing ? GLOW_ANGRY : GLOW_CALM);
      g.material.opacity = 0.55 + (chasing ? 0.35 : 0) + 0.1 * Math.sin(t * 7);
      g.scale.setScalar(chasing ? 1.8 : 1.0);
    }
    kv.skin.emissiveIntensity = chasing ? 0.08 + 0.06 * Math.sin(t * 5) : 0.04;
  }

  // Add a camera detection box for something at (x, y, z) about `size`
  // metres across, if it is in view and in range.
  private detect(x: number, y: number, z: number, size: number, label: string, conf: number) {
    const d = Math.hypot(x - this.state.x, z - this.state.z);
    if (d > 45) return;
    const v = this.tmpB.set(x, y, z).project(this.pipCamera);
    if (v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) return;
    const w = clamp(size / Math.max(d, 1), 0.05, 0.9);
    this.detections.push({ x: (v.x + 1) / 2 - w / 2, y: (1 - v.y) / 2 - w * 0.6, w, h: w * 0.9, label, conf });
  }

  private adaptResolution(rawDt: number) {
    this.frameAvg += (Math.min(rawDt, 0.2) - this.frameAvg) * 0.05;
    this.frameTimer += rawDt;
    if (this.frameTimer < 2) return;
    this.frameTimer = 0;
    // Only ever step down, so a borderline machine doesn't flicker between
    // resolutions.
    if (this.frameAvg > 1 / 40 && this.pixelRatio > 0.75) {
      this.pixelRatio = Math.max(0.75, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
    }
  }

  private loop() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.adaptResolution(rawDt);
    this.time += dt;
    const t = this.time;
    this.waterMat.uniforms.uTime.value = t;

    if (this.dead) {
      this.stepDeath(dt);
    } else if (this.phase === "run" || this.phase === "explore") {
      const steps = Math.max(1, Math.round(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        this.stepSim(h);
        if (this.dead) break;
      }
      this.updateTrail(dt);
      this.updateBeacons();
    } else if (this.phase !== "complete" && this.phase !== "lost") {
      // Idle: settle the boat at the start, bow to +z.
      const k = Math.exp(-dt * 3);
      this.state.x *= k;
      this.state.z *= k;
      this.state.psi *= k;
      this.state.u = 0;
      this.state.v = 0;
      this.state.r = 0;
      this.state.tl = this.state.tr = this.phase === "landing" ? 0.05 : 0;
    }

    this.updateBoatVisual(t, dt);
    this.boat.root.updateMatrixWorld();
    this.updateFroth(dt, t);
    this.updateCables(dt);
    this.updateBuoys(t);
    this.updateSecret(t, dt);
    this.updateCthulhu(t, dt);
    this.updateCamera(dt);
    this.updateDetections();

    const r = this.renderer;
    r.setScissorTest(false);
    r.setViewport(0, 0, this.width, this.height);
    r.render(this.scene, this.camera);

    // Picture-in-picture: the boat's forward camera, drawn into the rect of
    // a DOM placeholder (measured only when the layout changes).
    const pip = this.pipRect;
    if ((this.phase === "run" || this.phase === "explore") && pip) {
      if (Math.abs(this.pipCamera.aspect - pip.w / pip.h) > 0.001) {
        this.pipCamera.aspect = pip.w / pip.h;
        this.pipCamera.updateProjectionMatrix();
      }
      r.setScissorTest(true);
      r.setScissor(pip.x, pip.y, pip.w, pip.h);
      r.setViewport(pip.x, pip.y, pip.w, pip.h);
      r.render(this.scene, this.pipCamera);
      r.setScissorTest(false);
    }
  }
}

export default World;
