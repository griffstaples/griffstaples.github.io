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

interface ComponentVisual {
  meshes: THREE.Mesh[];
  materials: THREE.MeshStandardMaterial[];
  anchor: THREE.Vector3; // in boat-local coordinates, where cables attach
  glow: THREE.Color;
  wired: boolean;
  flash: number;
}

const makeMat = (color: string, glow: THREE.Color, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.2,
    emissive: glow.clone(),
    emissiveIntensity: 0,
    transparent: true,
    ...opts,
  });

const buildBoat = () => {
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
  const add = (
    id: ComponentId,
    glow: THREE.Color,
    anchor: THREE.Vector3,
    parts: Array<{ geo: THREE.BufferGeometry; color: string; pos: [number, number, number]; rot?: [number, number, number] }>
  ) => {
    const visual: ComponentVisual = { meshes: [], materials: [], anchor, glow, wired: true, flash: 0 };
    for (const part of parts) {
      const mat = makeMat(part.color, glow);
      const mesh = new THREE.Mesh(part.geo, mat);
      mesh.position.set(...part.pos);
      if (part.rot) mesh.rotation.set(...part.rot);
      body.add(mesh);
      visual.meshes.push(mesh);
      visual.materials.push(mat);
    }
    components.set(id, visual);
  };

  add("computer", CYAN, new THREE.Vector3(0, 0.42, -0.05), [
    { geo: new THREE.BoxGeometry(0.4, 0.2, 0.34), color: "#39434a", pos: [0, 0.31, -0.05] },
    { geo: new THREE.BoxGeometry(0.3, 0.02, 0.24), color: "#5a6a74", pos: [0, 0.42, -0.05] },
  ]);
  add("battery", POWER, new THREE.Vector3(0.42, 0.3, -0.3), [
    { geo: new THREE.BoxGeometry(0.2, 0.1, 0.34), color: "#3b3330", pos: [0.42, 0.24, -0.3] },
  ]);
  add("power", POWER, new THREE.Vector3(0.42, 0.28, 0.2), [
    { geo: new THREE.BoxGeometry(0.16, 0.06, 0.18), color: "#4a3c36", pos: [0.42, 0.22, 0.2] },
  ]);
  add("mcu", CYAN, new THREE.Vector3(-0.42, 0.28, -0.25), [
    { geo: new THREE.BoxGeometry(0.17, 0.05, 0.22), color: "#2f3a52", pos: [-0.42, 0.22, -0.25] },
  ]);
  add("gps", CYAN, new THREE.Vector3(-0.42, 0.28, 0.25), [
    { geo: new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), color: "#8a979e", pos: [-0.42, 0.48, 0.25] },
    { geo: new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), color: "#e6ecee", pos: [-0.42, 0.77, 0.25] },
  ]);
  add("camera", CYAN, new THREE.Vector3(0, 0.3, 0.46), [
    { geo: new THREE.BoxGeometry(0.12, 0.08, 0.08), color: "#222a2e", pos: [0, 0.26, 0.47] },
    { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.03, 14), color: "#10181b", pos: [0, 0.26, 0.52], rot: [Math.PI / 2, 0, 0] },
  ]);
  add("hydrophone", CYAN, new THREE.Vector3(0, 0.2, 0.3), [
    { geo: new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), color: "#8a979e", pos: [0, -0.25, 0.3] },
    { geo: new THREE.CapsuleGeometry(0.035, 0.09, 4, 10), color: "#1d2427", pos: [0, -0.72, 0.3] },
  ]);

  // Thrusters: a housing under each hull plus a spinning prop.
  const props: THREE.Group[] = [];
  const thrusterParts: Array<{ geo: THREE.BufferGeometry; color: string; pos: [number, number, number]; rot?: [number, number, number] }> = [];
  for (const side of [1, -1]) {
    thrusterParts.push({
      geo: new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14),
      color: "#2b3236",
      pos: [0.42 * side, -0.13, -0.66],
      rot: [Math.PI / 2, 0, 0],
    });
  }
  add("thrusters", POWER, new THREE.Vector3(0.0, 0.2, -0.5), thrusterParts);
  const propMat = new THREE.MeshStandardMaterial({ color: "#a8b4ba", metalness: 0.6, roughness: 0.3 });
  for (const side of [1, -1]) {
    const prop = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.01), propMat);
      blade.position.x = 0.07;
      const holder = new THREE.Group();
      holder.rotation.z = (b * Math.PI * 2) / 3;
      holder.add(blade);
      prop.add(holder);
    }
    prop.position.set(0.42 * side, -0.13, -0.79);
    body.add(prop);
    props.push(prop);
  }
  // Index 0 = left (+x when facing +z), 1 = right.
  return { root, body, components, props };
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
}

// ───────────────────────── World ─────────────────────────

type Listener = (e: WorldEvent) => void;

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
  private pipCamera = new THREE.PerspectiveCamera(62, 16 / 10, 0.1, 300);
  private clock = new THREE.Clock();
  private waterMat: THREE.ShaderMaterial;
  private boat = buildBoat();
  private buoys: BuoyVisual[] = [];
  private cables = new Map<string, THREE.Mesh>();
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
  private controller: ControllerConfig = { id: "pid", kp: 1.6, kd: 0.9 };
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
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
    const waterGeo = new THREE.PlaneGeometry(420, 420, 280, 280);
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
    this.boat.components.forEach((visual, id) => {
      const wired = ids.has(id);
      if (wired && !visual.wired) visual.flash = 1;
      visual.wired = wired;
    });
    const keep = new Set<string>();
    for (const cable of cables) {
      const key = `${cable.from}>${cable.to}`;
      keep.add(key);
      if (!this.cables.has(key)) this.addCable(key, cable);
    }
    this.cables.forEach((mesh, key) => {
      if (!keep.has(key)) {
        this.boat.body.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        this.cables.delete(key);
      }
    });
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
    this.pipEl = el;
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
    this.buoys.forEach((b) => b.label.remove());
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
      this.buoys.push({ group, lamp, glow, label });
    });
  }

  private addCable(key: string, cable: CableSpec) {
    const a = this.boat.components.get(cable.from)!.anchor;
    const b = this.boat.components.get(cable.to)!.anchor;
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y = Math.max(a.y, b.y) + 0.12 + a.distanceTo(b) * 0.12;
    const curve = new THREE.CatmullRomCurve3([a.clone(), mid, b.clone()]);
    const color = cable.kind === "power" ? POWER : CYAN;
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.011, 6, false),
      new THREE.MeshStandardMaterial({ color: "#111", emissive: color, emissiveIntensity: 1.2 })
    );
    this.boat.body.add(mesh);
    this.cables.set(key, mesh);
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
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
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

  private updateBoatVisual(t: number) {
    const { root, body, components, props } = this.boat;
    const x = this.state.x;
    const z = this.state.z;
    root.position.set(x, waveHeight(x, z, t) * 0.8 + 0.02, z);
    root.rotation.y = this.state.psi;
    const slope = waveSlope(x, z, t);
    const c = Math.cos(this.state.psi);
    const s = Math.sin(this.state.psi);
    // Slope along the bow → pitch; across → roll. Plus a little squat
    // under thrust.
    const along = slope.dx * s + slope.dz * c;
    const across = slope.dx * c - slope.dz * s;
    body.rotation.x = -along * 0.8 - this.state.u * 0.012;
    body.rotation.z = across * 0.8 + this.state.r * 0.05;

    props[0].rotation.z += this.state.tl * 0.9 + 0.01;
    props[1].rotation.z -= this.state.tr * 0.9 + 0.01;

    components.forEach((visual, id) => {
      visual.flash = Math.max(0, visual.flash - 0.02);
      const hl = this.highlight === id;
      const pulse = hl ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
      for (const m of visual.materials) {
        m.opacity = visual.wired ? 1 : hl ? 0.55 : 0.16;
        m.depthWrite = visual.wired;
        m.emissiveIntensity = (visual.wired ? 0.12 : 0) + visual.flash * 1.8 + pulse;
      }
      for (const mesh of visual.meshes) mesh.scale.setScalar(1 + visual.flash * 0.25);
    });
  }

  private updateBuoys(t: number) {
    const showLabels = this.phase === "run" || this.phase === "complete";
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const v = new THREE.Vector3();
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
      b.label.style.transform = `translate(-50%, -100%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      b.label.classList.toggle("visited", done);
      b.label.classList.toggle("active", active);
      const d = Math.hypot(x - this.state.x, z - this.state.z);
      // Only the station being steered for (or one close by) gets its full
      // name, so distant labels don't pile up on the horizon.
      b.label.classList.toggle("compact", !active && d > 22 && this.phase === "run");
      (b.label.querySelector(".station-dist") as HTMLElement).textContent = done ? "✓" : `${d.toFixed(0)} m`;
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
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    let stiffness = 2.5;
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
      const fx = Math.sin(this.state.psi);
      const fz = Math.cos(this.state.psi);
      desiredPos.set(boatPos.x - fx * 7.5, 3.4, boatPos.z - fz * 7.5);
      desiredLook.set(boatPos.x + fx * 4, 0.4, boatPos.z + fz * 4);
      stiffness = 2.2;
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
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (Math.abs(this.framing.x) > 0.001 || Math.abs(this.framing.y) > 0.001) {
      this.camera.setViewOffset(w, h, -this.framing.x * w, -this.framing.y * h, w, h);
    } else if (this.camera.view) {
      this.camera.clearViewOffset();
    }
  }

  private updateDetections() {
    this.detections = [];
    if (this.phase !== "run" || !this.pipEl) return;
    const v = new THREE.Vector3();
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

  private loop() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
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
      this.state.x *= 0.95;
      this.state.z *= 0.95;
      this.state.psi *= 0.95;
      this.state.u = 0;
      this.state.r = 0;
      this.state.tl = this.state.tr = this.phase === "landing" ? 0.05 : 0;
    }

    this.updateBoatVisual(t);
    this.updateBuoys(t);
    this.updateCamera(dt);
    this.updateDetections();

    const r = this.renderer;
    r.setScissorTest(false);
    r.setViewport(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);
    r.render(this.scene, this.camera);

    // Picture-in-picture: the boat's forward camera, drawn into the rect of
    // a DOM placeholder.
    if (this.phase === "run" && this.pipEl) {
      const rect = this.pipEl.getBoundingClientRect();
      const host = this.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const x = rect.left - host.left;
        const y = host.bottom - rect.bottom;
        this.pipCamera.aspect = rect.width / rect.height;
        this.pipCamera.updateProjectionMatrix();
        r.setScissorTest(true);
        r.setScissor(x, y, rect.width, rect.height);
        r.setViewport(x, y, rect.width, rect.height);
        r.render(this.scene, this.pipCamera);
        r.setScissorTest(false);
      }
    }
  }
}

export default World;
