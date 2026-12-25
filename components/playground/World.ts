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

const FROTH_COUNT = 260;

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
  private frothAccum = [0, 0];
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
  private simSpeed = 1;
  private state: BoatState = createBoat();
  private controller: ControllerConfig = { id: "teleop", kp: 1.6, kd: 0.6 };
  private teleop: TeleopInput = { up: false, down: false, left: false, right: false };
  private targetIndex = 0;
  private visited: boolean[];
  private holding = false;
  private completed = false;
  // Start of the current leg (for pure pursuit and cross-track error).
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
    if (phase !== "run" && phase !== "complete") {
      this.trailCount = 0;
      this.trail.geometry.setDrawRange(0, 0);
    }
    if (phase === "landing") {
      this.setAllWired(true);
    }
    for (const b of this.buoys) b.label.style.display = phase === "run" || phase === "complete" ? "" : "none";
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

  setSimSpeed(speed: number) {
    this.simSpeed = speed;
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
    this.setPhase("run");
    const name = { pid: `PID (Kp=${cfg.kp.toFixed(1)}, Kd=${cfg.kd.toFixed(1)})`, pursuit: "pure pursuit", bangbang: "bang-bang", teleop: "manual" }[cfg.id];
    this.emit({ type: "log", text: `Mission armed. Controller: ${name}.`, level: "ok" });
    if (cfg.id !== "teleop") {
      this.emit({ type: "log", text: `Waypoint 1/${this.stations.length}: ${this.stations[0].shortTitle}.` });
    }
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
    const running = this.phase === "run" || this.phase === "complete";
    for (let side = 0; side < 2; side++) {
      const th = Math.abs(thrust[side]);
      this.frothAccum[side] += running && th > 0.08 ? (35 + 110 * th) * dt : 0;
      while (this.frothAccum[side] >= 1) {
        this.frothAccum[side] -= 1;
        const i = this.frothCursor;
        this.frothCursor = (i + 1) % FROTH_COUNT;
        this.tmpA.set(side === 0 ? 0.42 : -0.42, -0.13, -0.84).applyMatrix4(body.matrixWorld);
        const px = this.tmpA.x + (Math.random() - 0.5) * 0.12;
        const pz = this.tmpA.z + (Math.random() - 0.5) * 0.12;
        this.frothPos[i * 3] = px;
        this.frothPos[i * 3 + 1] = waveHeight(px, pz, t) + 0.04;
        this.frothPos[i * 3 + 2] = pz;
        // Prop wash streams aft (forward in reverse), spreading sideways.
        const back = -Math.sign(thrust[side]) * (0.8 + 1.6 * th);
        const spread = (Math.random() - 0.5) * 1.0;
        this.frothVel[i * 3] = fx * back + fz * spread;
        this.frothVel[i * 3 + 1] = 0.2 + Math.random() * 0.3;
        this.frothVel[i * 3 + 2] = fz * back - fx * spread;
        this.frothAge[i] = 0;
        this.frothLife[i] = 0.6 + Math.random() * 0.6;
        this.frothActive = true;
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

    const cmd = teleop ? teleopCommand(this.teleop) : autoCommand(this.state, leg, this.controller, this.holding);
    stepBoat(this.state, cmd, dt, this.simTime);
    this.simTime += dt;

    // Keep the boat inside the survey area.
    this.state.x = clamp(this.state.x, -60, 90);
    this.state.z = clamp(this.state.z, -30, 130);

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
    root.position.set(x, this.heave.step(waveHeight(x, z, t) * 0.8 + 0.02 + speed * 0.035, dt), z);
    const idleSway = this.phase === "run" ? 0 : Math.sin(t * 0.35) * 0.06;
    root.rotation.y = psi + idleSway;

    const slope = waveSlope(x, z, t);
    const c = Math.cos(psi);
    const s = Math.sin(psi);
    const along = slope.dx * s + slope.dz * c;
    const across = slope.dx * c - slope.dz * s;
    // Bow lifts under acceleration and at speed; the hull banks into turns.
    body.rotation.x = this.pitch.step(-along * 0.8 - speed * 0.06 - this.accelS * 0.02, dt);
    body.rotation.z = this.roll.step(clamp(across * 0.8 - u * r * 0.05, -0.3, 0.3), dt);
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
        m.opacity = opacity;
        m.depthWrite = visual.wired;
        m.emissiveIntensity = (visual.wired ? 0.12 : 0) + visual.flash * 1.8 + pulse;
      }
    });

    // Lights come on once the boat has power; the status LED blinks once
    // the computer is up.
    const powered = components.get("battery")!.wired && components.get("power")!.wired;
    lights.forEach((l, i) => {
      const on = i === 3 ? powered && components.get("computer")!.wired && Math.sin(t * 5) > -0.2 : powered;
      l.bulb.visible = l.sprite.visible = on;
    });
  }

  private updateBuoys(t: number) {
    const showLabels = this.phase === "run" || this.phase === "complete";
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

    if (this.phase === "landing" || this.phase === "complete") {
      this.orbitAngle += dt * orbitSpeed;
      const radius = this.phase === "complete" ? 9 : 5.4;
      desiredPos.set(boatPos.x + Math.sin(this.orbitAngle) * radius, 1.7 + (this.phase === "complete" ? 2 : 0), boatPos.z + Math.cos(this.orbitAngle) * radius);
      desiredLook.set(boatPos.x, 0.3, boatPos.z);
      stiffness = 1.5;
    } else if (this.phase === "build" || this.phase === "control") {
      this.orbitAngle += dt * orbitSpeed * 1.2;
      // Back off on portrait screens so the whole boat fits across.
      const dist = 3.4 * (this.camera.aspect < 0.9 ? 1.75 : 1);
      desiredPos.set(boatPos.x + Math.sin(this.orbitAngle) * dist, 2.1 * (dist / 3.4), boatPos.z + Math.cos(this.orbitAngle) * dist);
      desiredLook.set(boatPos.x, 0.15, boatPos.z);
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
      desiredPos.set(boatPos.x - fx * back, 3.4 + speed * 0.5, boatPos.z - fz * back);
      desiredLook.set(boatPos.x + fx * 4, 0.4, boatPos.z + fz * 4);
      stiffness = 3.4;
      fov = 50 + speed * 10;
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
    if (this.phase !== "run" || !this.pipEl) return;
    const v = this.tmpA;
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

    if (this.phase === "run") {
      const steps = Math.max(1, Math.round((dt * this.simSpeed) / (1 / 120)));
      const h = (dt * this.simSpeed) / steps;
      for (let i = 0; i < steps; i++) this.stepSim(h);
      this.updateTrail(dt * this.simSpeed);
      this.updateBeacons();
    } else if (this.phase !== "complete") {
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
    this.updateCamera(dt);
    this.updateDetections();

    const r = this.renderer;
    r.setScissorTest(false);
    r.setViewport(0, 0, this.width, this.height);
    r.render(this.scene, this.camera);

    // Picture-in-picture: the boat's forward camera, drawn into the rect of
    // a DOM placeholder (measured only when the layout changes).
    const pip = this.pipRect;
    if (this.phase === "run" && pip) {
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
