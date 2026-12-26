/**
 * Everything the playground says about Griffin lives here, so swapping a
 * mission station or rewording a wiring hint never means touching the 3D
 * or simulation code.
 *
 * Station copy is pulled from data/projects.ts by slug, so the game stays in
 * sync with the project pages. Reorder or replace STATION_PICKS to change the
 * mission.
 */
import { PROJECTS, Project, ProjectMedia } from "data/projects";
import { ComponentId, ControllerId, WireKind } from "./types";

// ───────────────────────── Mission stations ─────────────────────────

interface StationPick {
  slug: string;
  kicker: string;
  // Which atAGlance rows to show on the card (by label), in order.
  factLabels: string[];
  // Override the project's own `result` line when it doesn't read well
  // standing alone on a card.
  result?: string;
  // How the vehicle "finds" this station, for flavour in the log.
  sensor: "hydrophone" | "camera";
  // World position (x, z) in metres. The vehicle starts at (0, 0), bow +z.
  position: [number, number];
}

const STATION_PICKS: StationPick[] = [
  {
    slug: "edge-acoustic-monitoring",
    kicker: "MASc thesis · Edge ML",
    factLabels: ["Onboard compute", "Onboard model", "Testing so far"],
    sensor: "hydrophone",
    position: [8, 26],
  },
  {
    slug: "bio-inspired-surface-vehicle",
    kicker: "Designed & built end to end",
    factLabels: ["Controller", "Sensing", "Best results"],
    sensor: "camera",
    position: [-18, 46],
  },
  {
    slug: "underwater-rov",
    kicker: "Field deployment",
    factLabels: ["Platform", "Partner", "Field certs"],
    sensor: "hydrophone",
    position: [-4, 74],
  },
  {
    slug: "davinci-pick-and-place",
    kicker: "Manipulation · Vision",
    factLabels: ["Robot", "Perception", "Result"],
    sensor: "camera",
    position: [24, 88],
  },
  {
    slug: "mda-microprep",
    kicker: "Space hardware · Industry",
    factLabels: ["Hardware", "Customer", "Partners"],
    result:
      "High-reliability control software and operator GUI for a centrifuge built for the International Space Station.",
    sensor: "hydrophone",
    position: [44, 62],
  },
];

export interface Station {
  slug: string;
  title: string;
  shortTitle: string;
  kicker: string;
  result: string;
  facts: Array<{ label: string; value: string }>;
  media: ProjectMedia | null;
  sensor: StationPick["sensor"];
  position: [number, number];
  // Spectrogram row of this station's acoustic pinger (0 = lowest freq).
  pingBin: number;
  pingKHz: number;
}

const findProject = (slug: string): Project => {
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) {
    throw new Error(`playground: no project with slug "${slug}"`);
  }
  return project;
};

export const STATIONS: Station[] = STATION_PICKS.map((pick, i) => {
  const project = findProject(pick.slug);
  const facts = pick.factLabels
    .map((label) => project.atAGlance.find((row) => row.label === label))
    .filter((row): row is { label: string; value: string } => !!row);
  const pingKHz = 12 + i * 6;
  return {
    slug: project.slug,
    title: project.title,
    shortTitle: project.shortTitle ?? project.title,
    kicker: pick.kicker,
    result: pick.result ?? project.result ?? project.teaser,
    facts,
    media: project.media.type === "placeholder" ? null : project.media,
    sensor: pick.sensor,
    position: pick.position,
    pingKHz,
    // The spectrogram spans 0–48 kHz over 64 rows.
    pingBin: Math.round((pingKHz / 48) * 64),
  };
});

// ───────────────────────── Wiring board ─────────────────────────

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NodeDef extends Rect {
  id: ComponentId;
  title: string;
  subtitle: string;
  // Layout used on narrow (portrait) screens.
  portrait: Rect;
}

export type PortSide = "left" | "right" | "top" | "bottom";

interface PortPlacement {
  side: PortSide;
  x: number;
  y: number;
  label?: string;
}

export interface PortDef {
  id: string;
  node: ComponentId;
  label: string;
  kind: WireKind;
  side: PortSide;
  x: number;
  y: number;
  portrait: PortPlacement;
}

export type GoalId =
  | "power"
  | "logic"
  | "propulsion"
  | "brain"
  | "nav"
  | "perception";

export interface ConnectionDef {
  a: string;
  b: string;
  kind: WireKind;
  goal: GoalId;
  log: string;
}

// The board has two hand-placed layouts: a wide one (1000 × 570 viewBox)
// and a tall one for phones (480 × 850), so text stays legible on both.
export const BOARD = {
  landscape: { w: 1000, h: 570, title: 16, subtitle: 12, label: 11 },
  portrait: { w: 480, h: 850, title: 17, subtitle: 12.5, label: 13 },
};

export const NODES: NodeDef[] = [
  {
    id: "battery",
    title: "Battery",
    subtitle: "4S LiPo · 14.8 V",
    x: 30,
    y: 30,
    w: 190,
    h: 90,
    portrait: { x: 46, y: 16, w: 180, h: 84 },
  },
  {
    id: "power",
    title: "Power module",
    subtitle: "PDB + regulator",
    x: 30,
    y: 220,
    w: 190,
    h: 150,
    portrait: { x: 46, y: 170, w: 180, h: 130 },
  },
  {
    id: "mcu",
    title: "Microcontroller",
    subtitle: "Real-time autopilot",
    x: 400,
    y: 30,
    w: 210,
    h: 170,
    portrait: { x: 46, y: 380, w: 180, h: 150 },
  },
  {
    id: "computer",
    title: "Onboard computer",
    subtitle: "Edge GPU · Linux",
    x: 400,
    y: 330,
    w: 210,
    h: 190,
    portrait: { x: 46, y: 620, w: 180, h: 160 },
  },
  {
    id: "thrusters",
    title: "Thrusters ×2",
    subtitle: "Brushless + ESCs",
    x: 780,
    y: 30,
    w: 190,
    h: 110,
    portrait: { x: 300, y: 160, w: 160, h: 110 },
  },
  {
    id: "gps",
    title: "GPS + IMU",
    subtitle: "Pos. + attitude",
    x: 780,
    y: 190,
    w: 190,
    h: 80,
    portrait: { x: 300, y: 440, w: 160, h: 90 },
  },
  {
    id: "camera",
    title: "Camera",
    subtitle: "1080p · bow",
    x: 780,
    y: 320,
    w: 190,
    h: 80,
    portrait: { x: 300, y: 630, w: 160, h: 80 },
  },
  {
    id: "hydrophone",
    title: "Hydrophone",
    subtitle: "+ ADC · 96 kHz",
    x: 780,
    y: 440,
    w: 190,
    h: 100,
    portrait: { x: 300, y: 740, w: 160, h: 90 },
  },
];

export const PORTS: PortDef[] = [
  {
    id: "bat.out",
    node: "battery",
    label: "OUT",
    kind: "power",
    side: "bottom",
    x: 125,
    y: 120,
    portrait: { side: "bottom", x: 136, y: 100 },
  },
  {
    id: "pm.in",
    node: "power",
    label: "BATT IN",
    kind: "power",
    side: "top",
    x: 125,
    y: 220,
    portrait: { side: "top", x: 136, y: 170 },
  },
  {
    id: "pm.reg",
    node: "power",
    label: "5V REG",
    kind: "power",
    side: "right",
    x: 220,
    y: 275,
    portrait: { side: "left", x: 46, y: 255, label: "REG" },
  },
  {
    id: "pm.vbat",
    node: "power",
    label: "VBAT",
    kind: "power",
    side: "right",
    x: 220,
    y: 335,
    portrait: { side: "right", x: 226, y: 255 },
  },
  {
    id: "mcu.pwr",
    node: "mcu",
    label: "PWR",
    kind: "power",
    side: "left",
    x: 400,
    y: 85,
    portrait: { side: "left", x: 46, y: 430 },
  },
  {
    id: "mcu.pwm",
    node: "mcu",
    label: "PWM OUT",
    kind: "signal",
    side: "right",
    x: 610,
    y: 70,
    portrait: { side: "right", x: 226, y: 410, label: "PWM" },
  },
  {
    id: "mcu.gps",
    node: "mcu",
    label: "GPS",
    kind: "signal",
    side: "right",
    x: 610,
    y: 150,
    portrait: { side: "right", x: 226, y: 490 },
  },
  {
    id: "mcu.ser",
    node: "mcu",
    label: "SERIAL",
    kind: "signal",
    side: "bottom",
    x: 505,
    y: 200,
    portrait: { side: "bottom", x: 136, y: 530 },
  },
  {
    id: "sbc.ser",
    node: "computer",
    label: "SERIAL",
    kind: "signal",
    side: "top",
    x: 505,
    y: 330,
    portrait: { side: "top", x: 136, y: 620 },
  },
  {
    id: "sbc.pwr",
    node: "computer",
    label: "PWR",
    kind: "power",
    side: "left",
    x: 400,
    y: 395,
    portrait: { side: "left", x: 46, y: 690 },
  },
  {
    id: "sbc.cam",
    node: "computer",
    label: "USB",
    kind: "signal",
    side: "right",
    x: 610,
    y: 380,
    portrait: { side: "right", x: 226, y: 680 },
  },
  {
    id: "sbc.aud",
    node: "computer",
    label: "I²S AUDIO",
    kind: "signal",
    side: "right",
    x: 610,
    y: 470,
    portrait: { side: "right", x: 226, y: 750, label: "I²S" },
  },
  {
    id: "thr.sig",
    node: "thrusters",
    label: "PWM IN",
    kind: "signal",
    side: "left",
    x: 780,
    y: 68,
    portrait: { side: "bottom", x: 380, y: 270, label: "PWM" },
  },
  {
    id: "thr.pwr",
    node: "thrusters",
    label: "VBAT IN",
    kind: "power",
    side: "left",
    x: 780,
    y: 112,
    portrait: { side: "top", x: 345, y: 160, label: "VBAT" },
  },
  {
    id: "gps.dat",
    node: "gps",
    label: "UART",
    kind: "signal",
    side: "left",
    x: 780,
    y: 230,
    portrait: { side: "left", x: 300, y: 490 },
  },
  {
    id: "cam.dat",
    node: "camera",
    label: "USB",
    kind: "signal",
    side: "left",
    x: 780,
    y: 360,
    portrait: { side: "left", x: 300, y: 680 },
  },
  {
    id: "hyd.dat",
    node: "hydrophone",
    label: "I²S",
    kind: "signal",
    side: "left",
    x: 780,
    y: 480,
    portrait: { side: "left", x: 300, y: 775 },
  },
];

export const PORT_BY_ID: Record<string, PortDef> = Object.fromEntries(
  PORTS.map((p) => [p.id, p]),
);

export const GOALS: Array<{ id: GoalId; label: string }> = [
  { id: "power", label: "Get power out of the battery" },
  { id: "logic", label: "Power the brains (regulated)" },
  { id: "propulsion", label: "Make the thrusters spin" },
  { id: "brain", label: "Let the computer talk to the autopilot" },
  { id: "nav", label: "Tell the autopilot where it is" },
  { id: "perception", label: "Give it eyes and ears" },
];

export const CONNECTIONS: ConnectionDef[] = [
  {
    a: "bat.out",
    b: "pm.in",
    kind: "power",
    goal: "power",
    log: "Battery → power module. Main bus live at 14.8 V.",
  },
  {
    a: "pm.reg",
    b: "mcu.pwr",
    kind: "power",
    goal: "logic",
    log: "Regulated 5 V → microcontroller. Autopilot booting.",
  },
  {
    a: "pm.reg",
    b: "sbc.pwr",
    kind: "power",
    goal: "logic",
    log: "Regulated rail → onboard computer. Linux is up.",
  },
  {
    a: "pm.vbat",
    b: "thr.pwr",
    kind: "power",
    goal: "propulsion",
    log: "Battery rail → ESCs. Thrusters armed, mind your fingers.",
  },
  {
    a: "mcu.pwm",
    b: "thr.sig",
    kind: "signal",
    goal: "propulsion",
    log: "PWM → ESCs. 1500 µs is neutral.",
  },
  {
    a: "mcu.ser",
    b: "sbc.ser",
    kind: "signal",
    goal: "brain",
    log: "MAVLink link up: computer ⇄ autopilot.",
  },
  {
    a: "gps.dat",
    b: "mcu.gps",
    kind: "signal",
    goal: "nav",
    log: "GPS + IMU → state estimator. 11 satellites, fix acquired.",
  },
  {
    a: "cam.dat",
    b: "sbc.cam",
    kind: "signal",
    goal: "perception",
    log: "Camera → computer. 1080p at 30 fps.",
  },
  {
    a: "hyd.dat",
    b: "sbc.aud",
    kind: "signal",
    goal: "perception",
    log: "Hydrophone → computer. Streaming 96 kHz audio.",
  },
];

export const connectionKey = (a: string, b: string) => [a, b].sort().join("|");

export const CONNECTION_BY_KEY: Record<string, ConnectionDef> =
  Object.fromEntries(CONNECTIONS.map((c) => [connectionKey(c.a, c.b), c]));

/**
 * Why a connection is wrong, in one or two friendly sentences. Order
 * matters: the most specific (and most educational) explanation wins.
 */
export const explainBadConnection = (
  a: PortDef,
  b: PortDef,
): { text: string; smoke: boolean } => {
  const has = (id: string) => a.id === id || b.id === id;
  const nodeHas = (node: ComponentId) => a.node === node || b.node === node;
  const other = (id: string) => (a.id === id ? b : a);

  if (a.node === b.node) {
    return {
      text: "Connecting a part to itself? Bold, but try wiring it to something else.",
      smoke: false,
    };
  }
  if (has("bat.out")) {
    return {
      text: "Magic smoke! That's raw 14.8 V straight from the battery. Everything goes through the power module first.",
      smoke: true,
    };
  }
  if (has("pm.in")) {
    return {
      text: "The power module's input comes straight from the battery, nowhere else.",
      smoke: false,
    };
  }
  if (has("pm.vbat") && (has("mcu.pwr") || has("sbc.pwr"))) {
    return {
      text: "Magic smoke! The battery rail is unregulated and noisy. Logic boards want the regulated 5 V output.",
      smoke: true,
    };
  }
  if (has("pm.reg") && has("thr.pwr")) {
    return {
      text: "A small regulator can't feed two thrusters pulling tens of amps. It'd brown out the moment they spin up. Motors run off VBAT.",
      smoke: false,
    };
  }
  if (a.kind !== b.kind) {
    const powerPort = a.kind === "power" ? a : b;
    const isSource = powerPort.id === "pm.reg" || powerPort.id === "pm.vbat";
    return {
      text: isSource
        ? "Magic smoke! That's a power rail going into a data pin."
        : "That's a power input. It wants a supply rail, not a data line.",
      smoke: isSource,
    };
  }
  if (a.kind === "power") {
    return {
      text: "Two power inputs connected together: no source, so no current. Feed them from the power module.",
      smoke: false,
    };
  }
  if (has("cam.dat") && nodeHas("mcu")) {
    return {
      text: "A microcontroller can't digest a 1080p video stream. Cameras belong on the onboard computer.",
      smoke: false,
    };
  }
  if (has("hyd.dat") && nodeHas("mcu")) {
    return {
      text: "96 kHz audio feeding a neural-net classifier is a job for the onboard computer, not the microcontroller.",
      smoke: false,
    };
  }
  if (has("gps.dat") && nodeHas("computer")) {
    return {
      text: "In this design the autopilot owns the state estimate, so GPS + IMU plug into the microcontroller.",
      smoke: false,
    };
  }
  if (has("thr.sig") && nodeHas("computer")) {
    return {
      text: "Leave hard real-time PWM to the microcontroller. The computer sends it commands over serial.",
      smoke: false,
    };
  }
  if (has("mcu.ser") || has("sbc.ser")) {
    const o = has("mcu.ser") ? other("mcu.ser") : other("sbc.ser");
    if (o.node === "camera" || o.node === "hydrophone" || o.node === "gps") {
      return {
        text: "Close, but that sensor has its own port. Serial is the computer ⇄ autopilot link.",
        smoke: false,
      };
    }
  }
  const sensors: ComponentId[] = ["camera", "hydrophone", "gps"];
  if (sensors.includes(a.node) && sensors.includes(b.node)) {
    return {
      text: "Two sensors talking to each other, and nobody's listening.",
      smoke: false,
    };
  }
  return {
    text: "Those two ports don't speak the same protocol.",
    smoke: false,
  };
};

// ───────────────────────── Controllers ─────────────────────────

export interface ControllerInfo {
  id: ControllerId;
  name: string;
  tag: string;
  blurb: string;
}

export const CONTROLLERS: ControllerInfo[] = [
  {
    id: "teleop",
    name: "Manual (teleop)",
    tag: "Default · you drive",
    blurb:
      "WASD, arrow keys or the on-screen pad. Visit the buoys in any order.",
  },
  {
    id: "pid",
    name: "PID heading",
    tag: "Classic",
    blurb:
      "Points the bow at the next buoy. Tune the gains; the current pushes it off the line.",
  },
  {
    id: "pursuit",
    name: "Pure pursuit",
    tag: "Path tracking",
    blurb:
      "Chases a point just ahead on the planned line, steering in smooth arcs.",
  },
  {
    id: "bangbang",
    name: "Bang-bang",
    tag: "Not recommended",
    blurb:
      "Full left or full right, nothing in between. Zig-zags. Fun to watch.",
  },
];

export const LINKS = {
  site: "/home",
  contact: "/home#contact-title",
  resume: "/GriffinStaples_Resume.pdf",
  github: "https://github.com/griffstaples",
  linkedin: "https://www.linkedin.com/in/griffinstaples",
};

// ───────────────────────── The secret ─────────────────────────

// Shown when the visitor finds the mystery pinger after the mission.
export const SECRET = {
  teaser: "Something off the chart is chirping.",
  kicker: "Easter egg",
  title: "You found Big Griff",
  fact: "I once helped birth a calf. The calf was named Big Griff.",
  ask: "Mention Big Griff when you get in touch.",
  tag: "BIG GRIFF",
};

// Shown when the kraken (or Cthulhu at the edge of the map) gets you.
export const DEATH = {
  title: "You died!",
  kraken: {
    text: "The kraken that roams these jagged rocks guards his treasure well.",
    retry: "Face the Kraken again as the sentient, feeling robot that you are",
  },
  cthulhu: {
    text: "You tried to leave the map. Great Cthulhu, who waits at the edge of the world, rose from the deep and ate you.",
    retry: "Try again as the sentient, feeling robot that you are",
  },
  revive: "Revive as an invincible ghost",
  skip: "Cut the crap and show me the static website",
};
