export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProjectMedia {
  type: "image" | "video" | "placeholder";
  src?: string;
  poster?: string;
  alt?: string;
  // Videos only: play muted on a loop, like an animated figure.
  loop?: boolean;
  // Only used when type === "placeholder" — describes the image/diagram
  // that should go here. Swap the entry for a real image when it exists.
  placeholderLabel?: string;
  width: number;
  height: number;
  caption?: string;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface ProjectBodySection {
  heading: string;
  body?: string;
  bullets?: string[];
  media?: ProjectMedia[];
}

export type ProjectCategory = "field" | "research" | "software";

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  field: "Field robotics & embedded systems",
  research: "Research, simulation & applied ML",
  software: "Software systems",
};

export interface Project {
  slug: string;
  title: string;
  // Terser label for the homepage table's "Project" column — falls back
  // to `title` when omitted.
  shortTitle?: string;
  status: string;
  period?: string;
  category: ProjectCategory;
  metaLine: string;
  // Short teaser/result shown on the homepage table, the projects index,
  // and in meta descriptions.
  teaser: string;
  // Even shorter line for the homepage "Result" column — falls back to
  // `teaser` when omitted.
  result?: string;
  // The opening pitch on the detail page: the problem and why it matters.
  overview: string;
  // Datasheet-style quick facts shown under the overview.
  atAGlance: SpecRow[];
  // Case-study sections on the detail page.
  sections: ProjectBodySection[];
  // "What this shows" — the robotics / IoT / systems-engineering skills
  // the project demonstrates. Keep these short and skimmable.
  demonstrates: string[];
  stack: string[];
  media: ProjectMedia;
  links: ProjectLink[];
  // Shown in the homepage "Featured field work" table.
  featured: boolean;
}

/**
 * Content rules for this file:
 * - Only facts from Griffin's resumes, the existing site, and the reports,
 *   slides and code in project_docs/ (and the folders it links to).
 * - Project media lives in public/projects/<slug>/.
 * - Anything not yet known is a string starting with "TODO" — the detail
 *   page renders those as amber callouts so they're easy to spot and fill.
 *   `grep -n TODO data/projects.ts` lists everything still open.
 * - Placeholders (type: "placeholder") mark where photos/diagrams should go.
 */
export const PROJECTS: Project[] = [
  // ───────────────────────── Field robotics ─────────────────────────
  {
    slug: "edge-acoustic-monitoring",
    title: "Edge-Deployed Hydro-Acoustic Monitoring",
    shortTitle: "Edge acoustic monitoring",
    status: "MASc thesis · In progress",
    period: "Sept 2026 – Present",
    category: "field",
    metaLine: "UBC Marine Robotics Lab · MASc thesis",
    teaser:
      "Benchmarking and compressing underwater vessel-classification models so they can run on the vehicle itself, with accuracy, latency and energy measured for each.",
    result:
      "Benchmarking and compressing acoustic vessel classifiers for edge hardware on robotic platforms.",
    overview:
      "Listening for vessels from a small robotic platform means the classifier has to run on the vehicle, within a limited compute and energy budget, rather than streaming raw audio back to shore. My thesis takes underwater acoustic vessel classification from large pretrained models to compact ones that fit on edge hardware, and measures what each step costs in accuracy, latency and energy. The end goal is a detection and classification subsystem that can run continuously on an autonomous vehicle and feed later localization and tracking.",
    atAGlance: [
      { label: "Role", value: "MASc researcher, thesis lead" },
      { label: "Lab", value: "UBC Marine Robotics Lab (Dr. Adrien Desjardins)" },
      { label: "Task", value: "Underwater acoustic vessel detection & classification" },
      { label: "Edge hardware", value: "Candidates include the lab's NVIDIA Jetson Orin; desktop GPU as reference" },
      { label: "Data", value: "Public hydrophone datasets (ShipsEar, DS3500), with more planned" },
      { label: "Platforms", value: "UUV · USV · BSV" },
    ],
    sections: [
      {
        heading: "The plan",
        body: "The work is split into phases, each building on the last:",
        bullets: [
          "Baseline: a preprocessing pipeline, a leakage-free evaluation protocol, and baseline accuracy for a range of pretrained audio models.",
          "Optimization and edge deployment: knowledge distillation, quantization and pruning to produce a family of models for different hardware and power budgets, measured for accuracy, robustness, latency and energy.",
          "Vehicle-oriented evaluation: a continuous streaming pipeline, including cascaded inference where a small always-on detector wakes a larger classifier only when needed.",
        ],
      },
      {
        heading: "Benchmarking pretrained models",
        body: "I built a benchmarking framework that fine-tunes pretrained audio models on the same underwater dataset and measures each one the same way.",
        bullets: [
          "Eight model families compared side by side, including BEATs, Perch 2.0, ConvNeXt-Tiny, PANNs CNN14, HTS-AT, Audio Mamba and DASS.",
          "Records classification metrics alongside latency, throughput, memory, power and energy per clip, reading power from NVML, RAPL, macOS powermetrics or Jetson tegrastats depending on the machine.",
          "Data is split by recording, never by clip, and a split fails to load if a recording appears on both sides.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/accuracy_vs_latency.png",
            alt: "Scatter plot of test accuracy against latency per clip for DASS-small, ConvNeXt-Tiny, BEATs and Perch 2.0",
            width: 712,
            height: 437,
            caption: "Accuracy vs. latency for four tuned models on a desktop GPU reference (early results)",
          },
        ],
      },
      {
        heading: "Early findings",
        bullets: [
          "Splitting clips at random let slices of the same recording appear in both training and test sets. Holding out whole recordings dropped every model's accuracy by 25 to 40 points, which shows how much leakage can inflate reported results.",
          "Post-training int8 quantization kept accuracy within about a point for BEATs, DASS-small and ConvNeXt-Tiny, and cut ConvNeXt-Tiny's latency and energy per clip.",
          "Quantized models only ran faster once compiled, so the deployment toolchain matters as much as the model.",
        ],
      },
    ],
    demonstrates: [
      "Deploying ML within real compute and power limits",
      "Measuring energy and latency on physical hardware, not just accuracy",
      "Rigorous test design: catching data leakage that inflated results",
      "Owning a research pipeline end to end, from training to hardware",
    ],
    stack: ["PyTorch", "Edge ML", "Quantization", "Distillation", "Jetson Orin", "Energy benchmarking"],
    media: {
      type: "placeholder",
      placeholderLabel: "Hero image: spectrogram of a vessel passing, or the edge device in its enclosure",
      width: 712,
      height: 360,
    },
    links: [],
    featured: true,
  },
  {
    slug: "bio-inspired-surface-vehicle",
    title: "Bio-Inspired Surface Vehicle",
    shortTitle: "Bio-inspired surface vehicle",
    status: "Built & water-tested",
    period: "Jan – Sept 2026",
    category: "field",
    metaLine: "UBC Marine Robotics Lab",
    teaser:
      "A surface vehicle driven by a servo-actuated tail fin instead of a propeller. I designed and built it end to end, from the structure and waterproofing to the battery, power regulation and ESP32 electronics.",
    result:
      "Built end to end (structure, waterproofing, power, ESP32) and water-tested.",
    overview:
      "Most small surface vehicles push themselves along with a propeller. This one swims with a tail fin shaped like a whale's fluke, driven by servos beneath the hull. I designed and built the vehicle end to end: the mechanical structure, the waterproofing, and the power and electronics integration. Then I calibrated its servos and IMU while optimizing the propulsion mechanism, first on a bench-top test tank and then in the lab's water tank.",
    atAGlance: [
      { label: "Role", value: "Designer & builder, end to end" },
      { label: "Controller", value: "ESP32 (Adafruit HUZZAH32)" },
      { label: "Power", value: "Battery + two BECs" },
      { label: "Actuation", value: "Two servos in series driving a fluke-shaped tail" },
      { label: "Sensing", value: "IMU (calibrated in-house)" },
      { label: "Operation", value: "Remote control with a handheld game controller" },
    ],
    sections: [
      {
        heading: "What I built",
        bullets: [
          "Mechanical structure of the vehicle, designed and built from scratch, including the tail assembly that mounts beneath the hull.",
          "Waterproofing for the electronics so the vehicle could operate on the water.",
          "Power and electronics integration: a battery and two BECs powering an ESP32 controller and servos, housed in a sealed enclosure on deck.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/tail_cad.jpg",
            alt: "CAD model of the tail assembly: a mounting post, two servos in series and a fluke-shaped fin",
            width: 344,
            height: 182,
            caption: "Tail assembly CAD: two servos in series",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/IMG_1886_2.jpg",
            alt: "The yellow hull with the electronics box and the tail assembly mounted",
            width: 344,
            height: 258,
            caption: "Hull, electronics enclosure and tail",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/IMG_0773.jpg",
            alt: "Open electronics enclosure showing wiring, battery leads and controller board",
            width: 344,
            height: 459,
            caption: "Electronics enclosure during wiring",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/IMG_1318_2.jpg",
            alt: "Three fluke-shaped tail fins of different sizes laid side by side",
            width: 344,
            height: 459,
            caption: "Tail fin iterations",
          },
        ],
      },
      {
        heading: "Bench testing & calibration",
        bullets: [
          "Built a bench-top test rig: the hull sits on an aluminium frame with the tail swimming in a glass tank below, so the propulsion can be watched and adjusted up close.",
          "Calibrated the vehicle's servos and IMU while optimizing its bio-inspired propulsion mechanism.",
        ],
        media: [
          {
            type: "video",
            src: "/projects/bio-inspired-surface-vehicle/bench_tail.mp4",
            poster: "/projects/bio-inspired-surface-vehicle/bench_tail_poster.jpg",
            alt: "Tail fin beating in the bench-top test tank, driven from a game controller",
            width: 344,
            height: 194,
            caption: "Bench-top tank, tail driven from the controller",
            loop: true,
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/IMG_0774.jpg",
            alt: "Bench-top test rig with the hull above a glass tank",
            width: 344,
            height: 258,
            caption: "Bench-top test rig",
          },
        ],
      },
      {
        heading: "On the water",
        bullets: [
          "Swam under its own tail-fin propulsion in the lab's water tank, steered remotely.",
          "TODO: Test results, e.g. speed, endurance or efficiency compared with a baseline.",
        ],
      },
    ],
    demonstrates: [
      "Power distribution design (battery, BECs) for a mobile robot",
      "Embedded integration on an ESP32 with servos and an IMU",
      "Waterproofing electronics for marine operation",
      "Building test rigs and iterating on real hardware",
    ],
    stack: ["ESP32", "Servos", "IMU", "Power (BECs)", "Waterproofing", "CAD"],
    media: {
      type: "video",
      src: "/projects/bio-inspired-surface-vehicle/tank_swim.mp4",
      poster: "/projects/bio-inspired-surface-vehicle/tank_swim_poster.jpg",
      alt: "The vehicle swimming across the lab's water tank",
      width: 712,
      height: 401,
      caption: "Swimming in the lab tank",
      loop: true,
    },
    links: [],
    featured: true,
  },
  {
    slug: "water-quality-usv",
    title: "Water-Quality Sensing & Sampling USV",
    shortTitle: "Water-quality sampling USV",
    status: "Team project · Field-deployed",
    period: "Jan – Sept 2026",
    category: "field",
    metaLine: "UBC Marine Robotics Lab · 6-person team",
    teaser:
      "A BlueBoat uncrewed surface vehicle fitted to stream live water-quality readings and take a sealed water sample on command. I built the deck that carries the payload.",
    result:
      "BlueBoat USV for live water-quality sensing and remote water sampling; field-tested at Spanish Banks.",
    overview:
      "Water monitoring usually means fixed stations that can't move, or people in boats taking samples by hand. Our six-person team fitted a Blue Robotics BlueBoat with a flow-through system that does both jobs at once: it streams live salinity readings to the operator and the cloud, and fills a sealed 1 L water sample on command for lab analysis. We shaped the requirements around conversations with the Tsawwassen First Nation and Environment and Climate Change Canada. I built the structural deck, the reconfigurable platform every other subsystem bolts onto.",
    atAGlance: [
      { label: "Platform", value: "Blue Robotics BlueBoat USV" },
      { label: "Operation", value: "Remotely operated" },
      { label: "Payload", value: "Flow-through salinity and flow sensing, 1 L water sampler" },
      { label: "My role", value: "Built the structural deck" },
      { label: "Team", value: "6 graduate students, supervised by Dr. Adrien Desjardins" },
      { label: "Tested", value: "Lab tank, then a field deployment at Spanish Banks, Vancouver" },
    ],
    sections: [
      {
        heading: "The system",
        body: "The work was split into four subsystems: the structural deck, the flow system, the sensing electronics, and controls and communications. A pump draws seawater through a sensing chamber and, when the operator flips the solenoids, into a sample container.",
        bullets: [
          "An ESP32 reads the salinity probe, flow sensors and GPS (with a dissolved-oxygen optode wired in but not yet working), and sends time-stamped readings every 2 s over USB to the boat's Raspberry Pi and over a separate cellular link to the cloud.",
          "A custom board drives the pump and solenoid valves from the operator's controller, with an optocoupler isolating the logic from the main power bus.",
          "A web dashboard shows the live readings on the operator's laptop.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/water-quality-usv/Blue_boat.png",
            alt: "High-level diagram: BlueBoat with communications and controls, power supply, and a flow-through system feeding sensing and hydraulic subsystems",
            width: 712,
            height: 355,
            caption: "High-level system design",
          },
          {
            type: "image",
            src: "/projects/water-quality-usv/integrated_implementation.png",
            alt: "Inside the watertight hull: relay, power, 9 V node, integrated board and Raspberry Pi",
            width: 551,
            height: 244,
            caption: "Pump and solenoid electronics inside the watertight hull",
          },
        ],
      },
      {
        heading: "My contribution: the structural deck",
        body: "The deck was the first system designed, before anyone knew exactly what would mount on it. It had to carry a 15 kg payload in rough water, sag less than 1 cm under a 30 kgf load, weigh under 1.5 kg, resist corrosion, and let the team move components around freely.",
        bullets: [
          "A pegboard layout: M4 holes on an 8 cm grid across a roughly 62 × 44.5 cm sheet, spaced to cost only about 5% of the deck's strength and stiffness.",
          "Beam-deflection calculations for aluminium, stainless steel, acrylic and Dibond composite showed every bare sheet would exceed the 1.5 kg budget, so two aluminium L-channel struts were added as a spine.",
          "The final design, a 3 mm Dibond sheet on two struts, predicted 8.5 mm of sag under 30 kgf and weighed 1.4 kg with fasteners.",
          "Plastic washers isolate the thin aluminium skins from the stainless fasteners to limit corrosion.",
          "Load-tested with 15 kg of water across the 57 cm unsupported span, with no detectable sag.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/water-quality-usv/deck_cad.png",
            alt: "CAD render of the pegboard deck with two struts underneath",
            width: 344,
            height: 200,
            caption: "Deck CAD: pegboard sheet on two struts",
          },
          {
            type: "image",
            src: "/projects/water-quality-usv/deck_load_test.jpg",
            alt: "A 15 L water container on the deck during the load test",
            width: 344,
            height: 258,
            caption: "Load test with 15 kg of water",
          },
          {
            type: "image",
            src: "/projects/water-quality-usv/deck_installed.jpg",
            alt: "The bare pegboard deck installed on the BlueBoat in the lab",
            width: 344,
            height: 459,
            caption: "Deck installed on the BlueBoat",
          },
        ],
      },
      {
        heading: "Lessons from the build",
        bullets: [
          "The pegboard paid off during integration: the flow system could be laid out and rearranged without drilling.",
          "Waterjet-cutting the holes caused bubbling in the Dibond around each hole, and the BlueBoat's folding cable housing bent the deck edges. A next version should drill the holes, add cut-outs for the housing, and consider plain aluminium as a better-understood material.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/water-quality-usv/deck_layout_with_flow.jpg",
            alt: "Layout drawing of the flow system on the deck, with pump, manifold, sensing chamber and sampling container",
            width: 344,
            height: 536,
            caption: "Flow-system layout on the deck",
          },
          {
            type: "image",
            src: "/projects/water-quality-usv/boat_tank.jpg",
            alt: "The integrated boat in the salt water tank",
            width: 344,
            height: 295,
            caption: "Integrated system in the salt water tank",
          },
        ],
      },
      {
        heading: "Deployment",
        body: "We tested the integrated system in UBC's salt water tank, then took it to Spanish Banks beach in Vancouver.",
        bullets: [
          "In the tank, the pump, solenoids, sample collection, salinity and flow sensing, and cloud upload all passed. A full 1 L sample took about 30 s to fill.",
          "At Spanish Banks we collected a field sample and recorded salinity readings between about 16.8 and 18.0 PSU, which matches the low salinity expected there from Fraser River inflow.",
          "The field test also surfaced real problems: an intermittent wireless link, a pump that blew its fuse, likely from sand and sediment, a failing pre-arm check that kept the motors off, and an optode that never reported data. Each was traced to a likely cause for the next iteration.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/water-quality-usv/spanish_banks.jpg",
            alt: "Team members standing in shallow water with the boat at Spanish Banks",
            width: 344,
            height: 258,
            caption: "Field deployment at Spanish Banks",
          },
          {
            type: "image",
            src: "/projects/water-quality-usv/sb_dep_data.png",
            alt: "Plot of measured salinity rising from about 16.8 to 18.0 PSU over the deployment",
            width: 712,
            height: 429,
            caption: "Salinity recorded during the Spanish Banks deployment",
          },
        ],
      },
    ],
    demonstrates: [
      "Requirements-driven mechanical design with hand calculations, then verified by test",
      "Payload integration on a commercial robotic platform",
      "Working inside a multi-subsystem team with clear interfaces",
      "Running field tests and turning failures into a fix list",
    ],
    stack: ["BlueBoat USV", "Structural design", "ESP32", "Raspberry Pi", "Sensor integration", "Field testing"],
    media: {
      type: "image",
      src: "/projects/water-quality-usv/deploy_boat_water.jpg",
      alt: "The BlueBoat with its deck and flow-through payload on the water",
      width: 712,
      height: 593,
      caption: "On the water at Spanish Banks",
    },
    links: [],
    featured: true,
  },
  {
    slug: "underwater-rov",
    title: "Underwater ROV — Sea Urchin Survey",
    shortTitle: "Underwater ROV",
    status: "Fielded",
    period: "Sept 2025",
    category: "field",
    metaLine: "UBC Marine Robotics Lab, with the Sc'ianew First Nation",
    teaser:
      "Assembled a BlueROV, tested it in the lab tank, and deployed it from a boat with the Sc'ianew First Nation for sea urchin population monitoring.",
    result:
      "Fielded with the Sc'ianew First Nation for sea urchin monitoring.",
    overview:
      "A survey vehicle only proves itself in the water, on the day, with partners counting on it. I assembled a Blue Robotics BlueROV, checked it out in the lab's test tank, and then deployed it from a boat in partnership with the Sc'ianew First Nation to support sea urchin population monitoring.",
    atAGlance: [
      { label: "Platform", value: "Blue Robotics BlueROV (tethered)" },
      { label: "Partner", value: "Sc'ianew First Nation" },
      { label: "Mission", value: "Sea urchin population monitoring" },
      { label: "Field certs", value: "ROC(M) VHF radio · Pleasure Craft Operator Card · Wilderness First Aid" },
    ],
    sections: [
      {
        heading: "Build & checkout",
        bullets: [
          "Assembled the BlueROV and readied it for field use, with its tether reel and topside laptop.",
          "Test-drove it in the lab's water tank before taking it to sea.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/underwater-rov/DA91CFC2-32E4-44FE-A484-CDAAD446CB60.jpg",
            alt: "The assembled BlueROV on a lab bench",
            width: 344,
            height: 459,
            caption: "Assembled BlueROV",
          },
          {
            type: "image",
            src: "/projects/underwater-rov/IMG_7158.jpg",
            alt: "BlueROV on a lab bench connected by its yellow tether to the reel and topside laptop",
            width: 344,
            height: 258,
            caption: "Tether and topside setup",
          },
          {
            type: "video",
            src: "/projects/underwater-rov/tank_test.mp4",
            poster: "/projects/underwater-rov/tank_test_poster.jpg",
            alt: "The BlueROV manoeuvring in the lab's water tank",
            width: 712,
            height: 401,
            caption: "Tank test before deployment",
            loop: true,
          },
        ],
      },
      {
        heading: "Field deployment",
        bullets: [
          "Deployed from a boat with the Sc'ianew First Nation to support sea urchin population monitoring.",
          "TODO: Number of dives and what the survey produced.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/underwater-rov/IMG_7177.jpg",
            alt: "The survey boat on the water",
            width: 344,
            height: 258,
            caption: "Survey boat on site",
          },
          {
            type: "image",
            src: "/projects/underwater-rov/IMG_7175_2.jpg",
            alt: "A red sea urchin held up on the boat",
            width: 344,
            height: 258,
            caption: "A red sea urchin from the survey",
          },
        ],
      },
    ],
    demonstrates: [
      "Vehicle assembly and checkout before deployment",
      "Real field operations with an external partner",
      "Marine field readiness (VHF radio, boating and first-aid certifications)",
    ],
    stack: ["BlueROV", "Field ops", "Subsea"],
    media: {
      type: "image",
      src: "/projects/underwater-rov/IMG_7181.jpg",
      alt: "The survey boat on the water beneath a rocky, forested shoreline",
      width: 712,
      height: 534,
      caption: "Survey day",
    },
    links: [],
    featured: true,
  },
  {
    slug: "monocopter",
    title: "Monocopter Flight Avionics",
    shortTitle: "Monocopter avionics",
    status: "Flown",
    period: "May – Sept 2020",
    category: "field",
    metaLine: "Research Assistant, Royal Military College of Canada",
    teaser:
      "Designed, programmed and built the flight avionics for a 375 g single-bladed helicopter, ending in a successful test flight.",
    result:
      "Flight avionics for a 375 g single-bladed helicopter; successful test flight.",
    overview:
      "A monocopter is a helicopter with a single spinning blade, so the whole aircraft rotates. That makes sensing and control unusual. I designed, programmed and manufactured the flight avionics for a 375 g monocopter, built the data link to watch it in real time, and automated the wind-tunnel testing behind it. The project ended in a successful test flight.",
    atAGlance: [
      { label: "Vehicle", value: "375 g single-bladed helicopter" },
      { label: "Role", value: "Research Assistant (avionics)" },
      { label: "Hardware", value: "Arduino-based avionics" },
      { label: "Telemetry", value: "Bluetooth, real time" },
      { label: "Outcome", value: "Successful test flight" },
    ],
    sections: [
      {
        heading: "Avionics",
        bullets: [
          "Designed, programmed and manufactured the flight avionics.",
          "Calibrated the onboard IMU.",
          "Built a Bluetooth data-acquisition link for real-time monitoring of the vehicle.",
        ],
        media: [
          {
            type: "placeholder",
            placeholderLabel: "Diagram or photo: the avionics board and its sensors",
            width: 712,
            height: 300,
          },
        ],
      },
      {
        heading: "Test automation",
        bullets: [
          "Automated wind-tunnel data acquisition with a custom script, saving 2 hours of labour per run and eliminating operator error.",
        ],
      },
    ],
    demonstrates: [
      "Flight avionics design, from board to firmware",
      "IMU calibration and real-time telemetry",
      "Test automation that saves time and removes human error",
    ],
    stack: ["Arduino", "C/C++", "IMU", "Bluetooth"],
    media: {
      type: "video",
      src: "/projects/monocopter_testflight.mp4",
      poster: "/projects/monocopter_thumbnail.png",
      alt: "Monocopter test flight",
      width: 256,
      height: 455,
      caption: "Test flight",
    },
    links: [],
    featured: true,
  },

  // ─────────────────── Research, simulation & applied ML ───────────────────
  {
    slug: "davinci-pick-and-place",
    title: "Autonomous Pick-and-Place on a da Vinci Surgical Robot",
    shortTitle: "da Vinci pick-and-place",
    status: "Course project · 4-person team",
    category: "research",
    metaLine: "EECE 589, UBC · da Vinci Research Kit (dVRK)",
    teaser:
      "A vision-guided pick-and-place controller for a da Vinci surgical robot, built with camera calibration, ArUco tracking and a state-machine controller. It placed a foam cube within 1 cm of its target on 40.6% of runs.",
    result:
      "Vision-guided pick-and-place on a da Vinci robot; 40.6% success over 32 runs.",
    overview:
      "The da Vinci Surgical System is normally teleoperated by a surgeon. The da Vinci Research Kit (dVRK) opens it up so researchers can write their own control software. Our four-person team set out to make it pick up a small foam cube and place it on a target on its own, using only its endoscopic camera to see the scene. We also tried to build a simulator of the robot so future controllers could be developed and trained safely before touching the hardware.",
    atAGlance: [
      { label: "Robot", value: "da Vinci Classic with the dVRK, at UBC's RCL" },
      { label: "Team", value: "Patrick Chen, Michael Frew, Dominic Klukas, Griffin Staples" },
      { label: "My role", value: "Isaac Sim integration, custom ArUco hand-eye calibration, calibration and controller troubleshooting" },
      { label: "Perception", value: "Endoscope stereo camera, ArUco markers; markerless tracking explored" },
      { label: "Simulators", value: "NVIDIA Isaac Sim, CoppeliaSim" },
      { label: "Result", value: "40.6% success over 32 runs (ArUco tracking)" },
    ],
    sections: [
      {
        heading: "The task & software framework",
        body: "The robot's patient-side manipulator (PSM) had to find a 2.5 cm foam cube, grasp it, and place it on a target marked by an ArUco marker, all seen through the endoscopic camera manipulator (ECM).",
        bullets: [
          "The team built a common interface between controller, perception and robot, exposing get_state() and set_action(), so the same controller could drive the real robot or a simulator.",
          "The interface also rejects commands outside a predefined workspace to protect the hardware, and records data on a separate thread so logging never slows the control loop.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/dvrk-interface.png",
            alt: "Block diagram: controller and perception talk to the robot back-end through an interface with a safety check and data recorder",
            width: 712,
            height: 293,
            caption: "One interface for the real robot and the simulator",
          },
        ],
      },
      {
        heading: "Simulation",
        body: "I developed the NVIDIA Isaac Sim integration and its control scripts, and helped debug the CoppeliaSim version.",
        bullets: [
          "The imported robot looked complete, but once actuated, some joints ignored their mechanical relationships. These were fixed by adding the missing joint constraints by hand.",
          "With time running short, the team focused on CoppeliaSim, which proved more compatible, and wrote a bridge exposing a standard ROS 2 interface so existing dVRK control code could drive it.",
          "Mismatches between the simulators and the real robot ultimately stopped controller development in simulation, so the team prioritized a working controller on the hardware.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/isaac_sim_joint_problem.jpg",
            alt: "The da Vinci instrument in Isaac Sim with joints bent into an unrealistic pose",
            width: 344,
            height: 273,
            caption: "Unrealistic joint motion in Isaac Sim, before the fix",
          },
        ],
      },
      {
        heading: "Hand-eye calibration",
        body: "To turn what the camera sees into robot motion, the system needs the exact transform between the camera and the arm. Computing it through the robot's full kinematic chain was not accurate enough, so the team fixed the camera and calibrated the camera-to-arm transform directly.",
        bullets: [
          "I wrote a custom calibration: an ArUco marker fixed to the gripper is moved through a sequence of poses, and the transform is fitted from the known arm positions and the detected marker positions.",
          "The final transform came from a dVRK-specific procedure from Johns Hopkins University using a 3D-printed marker mount, which gave a 3.4 mm average reprojection error over 100 points.",
          "A polynomial correction fitted to that error brought it down to 0.49 mm on the collected data, which made reliable grasps possible.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/hand_eye_calibration_flat.jpg",
            alt: "Custom calibration setup with an ArUco marker attached directly to the instrument",
            width: 344,
            height: 296,
            caption: "My custom ArUco calibration setup",
          },
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/dvrk-frames.jpg",
            alt: "Photo of the robot annotated with the world, ECM, PSM, gripper and camera coordinate frames",
            width: 344,
            height: 253,
            caption: "Coordinate frames linking camera and gripper",
          },
        ],
      },
      {
        heading: "Perception & control",
        bullets: [
          "ArUco markers on the cube and target gave a reliable baseline for tracking.",
          "The team also tried markerless tracking, with GroundingDINO for detection, RAFT for stereo depth and an edge-based estimate of the cube's rotation. It located the cube well, but its depth estimates were unreliable, and inference was too heavy for the dVRK computer, so it ran on a second machine over TCP at about 0.5 s per frame.",
          "The controller is a finite state machine: observe, approach, grasp, verify the grasp, transport, place and verify the placement. On an error it returns to observing, and too many retries count as a failure.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/controller-fsm.png",
            alt: "State diagram of the controller from initialize and observe through grasp, transport, place and verify",
            width: 712,
            height: 200,
            caption: "Controller state machine",
          },
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/markerless_tracking_Result.jpg",
            alt: "Markerless detection of the red cube with its centre and angle overlaid",
            width: 344,
            height: 243,
            caption: "Markerless detection of the cube's centre and angle",
          },
        ],
      },
      {
        heading: "Results",
        bullets: [
          "Tested on 32 runs with the cube placed at a random spot in view and the target fixed.",
          "With ArUco tracking, 40.6% of runs ended with the cube within 1 cm of the target. Runs that finished had a mean placement error of 7.68 mm and a mean orientation error of 4.80°.",
          "The markerless pipeline did not complete a successful run.",
          "The main limits were open-loop steps between camera checks, little tolerance to pose error in the grasp, images taken while the arm was still settling, and no recovery in some states. The dVRK itself also crashed under heavy computation and from overheating control boxes.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/v3_run_log_initial_xy_success.png",
            alt: "Scatter plot of starting cube positions marked as success or failure",
            width: 344,
            height: 295,
            caption: "Success by the cube's starting position",
          },
          {
            type: "image",
            src: "/projects/davinci-pick-and-place/hand_eye_accuracy_target_to_actual.png",
            alt: "3D plot of hand-eye calibration error across the workspace",
            width: 344,
            height: 281,
            caption: "Calibration error across the workspace (mean 3.4 mm)",
          },
        ],
      },
    ],
    demonstrates: [
      "Camera-to-robot calibration and coordinate transforms on real hardware",
      "Integrating perception, control and safety limits through one interface",
      "Simulation setup (Isaac Sim, CoppeliaSim, ROS 2) and debugging robot models",
      "Honest evaluation: measuring success rate and error over repeated trials",
    ],
    stack: ["Python", "ROS 2", "dVRK", "ArUco", "NVIDIA Isaac Sim", "CoppeliaSim"],
    media: {
      type: "image",
      src: "/projects/davinci-pick-and-place/System_Setup.jpg",
      alt: "Experimental setup: the PSM gripper, a red foam cube and an ArUco target on a cardboard platform, seen with the ECM camera above",
      width: 712,
      height: 527,
      caption: "Setup: PSM gripper, cube, ArUco target and endoscopic camera (ECM)",
    },
    links: [
      {
        label: "View the code",
        href: "https://github.com/mooshifrew/DVRK-project",
        external: true,
      },
    ],
    featured: false,
  },
  {
    slug: "bio-inspired-swimmer-control",
    title: "Speed & Heading Control of a Bio-Inspired Swimmer",
    shortTitle: "Swimmer control",
    status: "Course project",
    period: "Jan – Apr 2026",
    category: "research",
    metaLine: "MECH 509, UBC",
    teaser:
      "A nonlinear simulator of a fish-like swimmer with a jointed tail, linearized into a state-space model and controlled with LQR to hold a commanded speed and turn up to 180°.",
    overview:
      "Swimming animals are efficient, agile and quiet, which is why a fish-like autonomous underwater vehicle is attractive. But a swimmer that moves by beating its tail has no off-the-shelf controller. In this project I modelled a 2D swimmer with a jointed tail, built a nonlinear simulator for it, linearized it into a state-space model, and designed LQR controllers for its forward speed and heading.",
    atAGlance: [
      { label: "Context", value: "MECH 509 course project, solo" },
      { label: "Model", value: "2D swimmer with an n-link tail; fluid forces from blade element theory" },
      { label: "Inputs", value: "Tail-beat frequency, steering bias" },
      { label: "Controller", value: "LQR (speed, then speed + heading)" },
      { label: "Tools", value: "Python" },
    ],
    sections: [
      {
        heading: "Modelling & simulation",
        bullets: [
          "Wrote the swimmer's 2D equations of motion, split into actuated tail joints and the unactuated body.",
          "Modelled the fluid's lift and drag on each tail segment with blade element theory.",
          "Simulated swimmers with 1, 3 and 5 tail links.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-swimmer-control/sim_a.gif",
            alt: "Animation of a simulated swimmer with a three-link tail",
            width: 712,
            height: 113,
            caption: "Nonlinear simulation, 3-link tail",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-swimmer-control/sim_b.gif",
            alt: "Animation of a simulated swimmer with a five-link tail",
            width: 712,
            height: 107,
            caption: "Nonlinear simulation, 5-link tail",
          },
        ],
      },
      {
        heading: "Linearization",
        body: "A beating tail never reaches a steady state, so I linearized the model about its average velocity over one full tail-beat cycle, using the body-frame surge, sway and yaw velocities as states.",
        bullets: [
          "Linearized about a 20° tail amplitude, 45° phase offset, 3 Hz beat frequency and zero steering bias.",
          "Removed small cross-coupling terms that should be zero for a symmetric swimmer.",
          "Checked the result: the model is fully controllable, not observable from speed alone, and not stable on its own, though close to marginally stable.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-swimmer-control/lti_vs_nonlinear.gif",
            alt: "Animation comparing the linear model's position with the oscillating nonlinear swimmer",
            width: 712,
            height: 147,
            caption: "Linear model (red line) tracking the oscillating nonlinear swimmer",
          },
        ],
      },
      {
        heading: "Speed and heading control",
        bullets: [
          "Tuned an LQR surge-speed controller that reached sub-second response times. On the nonlinear swimmer the response was about twice as fast as the linear model predicted.",
          "Speed control alone couldn't change direction, so I added heading to the state and designed a combined speed and heading LQR. It turned the swimmer through heading changes of up to 180°.",
          "Limits: a large turning radius at higher speeds, small speed dips while turning, and some overshoot from applying an averaged model to an oscillating system.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-swimmer-control/plot_14.png",
            alt: "Surge speed step responses for several LQR weightings, linear and nonlinear",
            width: 712,
            height: 345,
            caption: "Surge-speed step responses for different LQR weights",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-swimmer-control/plot_22.png",
            alt: "Heading responses to 45, 90 and 180 degree commands, linear and nonlinear",
            width: 712,
            height: 421,
            caption: "Heading changes of 45°, 90° and 180°",
          },
        ],
      },
      {
        heading: "Next steps",
        bullets: [
          "Add position control for station keeping.",
          "Vary other parameters such as tail amplitude and phase.",
          "Raise simulation fidelity, and try neural and minimum-energy controllers.",
        ],
      },
    ],
    demonstrates: [
      "Deriving and simulating the dynamics of an unconventional robot",
      "Linearization, controllability and stability analysis",
      "LQR design and validation against the full nonlinear model",
    ],
    stack: ["Python", "State-space control", "LQR", "Simulation"],
    media: {
      type: "image",
      src: "/projects/bio-inspired-swimmer-control/heading_sim.gif",
      alt: "Animation of the simulated swimmer following its commanded heading",
      width: 712,
      height: 205,
      caption: "Simulated swimmer under speed and heading control",
    },
    links: [],
    featured: false,
  },
  {
    slug: "bio-inspired-heat-fin",
    title: "Mushroom-Gill MEMS Heat Sink",
    shortTitle: "Bio-inspired heat sink",
    status: "Design study · Simulation",
    period: "Sept – Dec 2025",
    category: "research",
    metaLine: "MECH 521, UBC",
    teaser:
      "A heat sink for small sensors and electronics, patterned on mushroom gills and designed to be manufacturable. In simulation it cut thermal resistance by up to 34% against a pin-fin design of the same size.",
    overview:
      "Small sensors and MEMS devices produce heat that can skew their readings or damage them. Most micro heat sinks in the literature assume a fan or pump pushing coolant through them, or use shapes that are hard to make. I designed a heat sink for slow, unforced flow, inspired by mushroom gills, which often grow on the forest floor where the air barely moves. Then I compared it in simulation against a conventional pin-fin design and checked how it could actually be manufactured.",
    atAGlance: [
      { label: "Context", value: "MECH 521 course project, solo" },
      { label: "Inspiration", value: "Radial gills under a mushroom cap" },
      { label: "Tools", value: "SolidWorks, SolidWorks Flow Simulation" },
      { label: "Conditions", value: "Water at 20 °C, 100 W from a silicon chip, Re 10–100" },
      { label: "Result", value: "Up to 34% lower thermal resistance than pin-fin" },
    ],
    sections: [
      {
        heading: "Design",
        body: "I modelled three designs with the same 100 mm² footprint and 3 mm height: a conventional pin-fin, an idealized gill design that closely copies a mushroom, and a simplified gill design with wider gills and channels.",
        bullets: [
          "Gills of varying height run radially from the centre to the rim, with shorter gills along the edge to keep the density high, like a real mushroom cap.",
          "The simplified design trades fidelity for manufacturability: a 22:1 maximum aspect ratio instead of 87:1.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/pin_fin_design.png",
            alt: "CAD model of the pin-fin heat sink",
            width: 344,
            height: 247,
            caption: "Pin-fin baseline",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/ideal_gill_design.jpg",
            alt: "CAD model of the idealized gill heat sink with a domed profile",
            width: 344,
            height: 231,
            caption: "Idealized gill design",
          },
        ],
      },
      {
        heading: "Simulation & results",
        body: "I ran conjugate heat transfer simulations in SolidWorks Flow Simulation at Reynolds numbers of 10, 50 and 100, with each heat sink dissipating 100 W from a silicon chip into 20 °C water.",
        bullets: [
          "Thermal resistance at Re 50: 1.92 °C/W for the pin-fin, 1.50 for the idealized gill and 1.28 for the simplified gill.",
          "The simplified gill design cut thermal resistance by up to 34%, likely from its larger surface area and a radial shape that draws in fluid from every direction.",
          "Unexpectedly, the simplified design beat the idealized one by up to 15%, suggesting the idealized gills are too thin or too tightly packed for fluid to flow freely.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/pf_t_Re50.png",
            alt: "Temperature contours on the pin-fin heat sink at Reynolds number 50",
            width: 344,
            height: 210,
            caption: "Pin-fin temperature, Re 50",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/s_t_Re50.png",
            alt: "Temperature contours on the simplified gill heat sink at Reynolds number 50",
            width: 344,
            height: 208,
            caption: "Simplified gill temperature, Re 50",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/s_v_Re50.png",
            alt: "Flow trajectories drawn in around the simplified gill heat sink and rising from its centre",
            width: 344,
            height: 233,
            caption: "Flow drawn in from all sides (simplified gill)",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-heat-fin/pf_v_Re50.png",
            alt: "Flow trajectories around the pin-fin heat sink",
            width: 344,
            height: 218,
            caption: "Flow around the pin-fin",
          },
        ],
      },
      {
        heading: "Can it be made?",
        bullets: [
          "Deep reactive ion etching (DRIE) can reach about 50:1 aspect ratios commercially, so the simplified design is feasible while the idealized one at 87:1 is not.",
          "Proposed a six-step DRIE process on a 3 mm silicon wafer with a hard mask, and weighed alternatives such as micro wire EDM and LIGA.",
          "Flagged the risks of a 2 mm deep etch, such as footing, scalloping and mask erosion, which may call for shorter gills.",
        ],
      },
    ],
    demonstrates: [
      "Thermal design for electronics and sensors",
      "Simulation-driven design comparison against a baseline",
      "Designing for manufacturability, not just performance",
    ],
    stack: ["SolidWorks", "CFD / conjugate heat transfer", "MEMS fabrication"],
    media: {
      type: "image",
      src: "/projects/bio-inspired-heat-fin/simple_gill_design.jpg",
      alt: "CAD model of the simplified mushroom-gill heat sink",
      width: 600,
      height: 446,
      caption: "Simplified mushroom-gill heat sink",
    },
    links: [],
    featured: false,
  },
  {
    slug: "kidney-transplant-ml",
    title: "Explainable ML for Kidney Transplant Outcomes",
    shortTitle: "Kidney transplant ML",
    status: "Research",
    period: "Jan – Apr 2025",
    category: "research",
    metaLine: "Machine Learning Research Assistant, UBC, with the urology lab",
    teaser:
      "Built explainable ML models with UBC's urology lab to predict negative outcomes after kidney transplants.",
    overview:
      "In a clinical setting a prediction is only useful if people can see why it was made. Working with UBC's urology lab, I built explainable machine learning models to predict negative outcomes after kidney transplants, so that each prediction comes with the factors behind it.",
    atAGlance: [
      { label: "Role", value: "Machine Learning Research Assistant" },
      { label: "Partner", value: "UBC urology lab" },
      { label: "Data", value: "TODO: dataset size / source (as much as you can share)" },
      { label: "Models", value: "TODO: model types and explainability method" },
    ],
    sections: [
      {
        heading: "Approach",
        bullets: [
          "Built explainable ML models to predict negative outcomes after kidney transplants.",
          "TODO: How the models were evaluated and validated.",
        ],
        media: [
          {
            type: "placeholder",
            placeholderLabel: "Chart: feature importance / explanation plot",
            width: 712,
            height: 300,
          },
        ],
      },
      {
        heading: "Results",
        bullets: ["TODO: Key metric(s) and what the explanations revealed."],
      },
    ],
    demonstrates: [
      "Careful model evaluation on real-world data",
      "Explainability, the same discipline needed for trustworthy diagnostics and fault detection",
      "Working with domain experts outside engineering",
    ],
    stack: ["Explainable ML", "Model evaluation"],
    media: {
      type: "placeholder",
      placeholderLabel: "Hero image: model explanation figure",
      width: 712,
      height: 360,
    },
    links: [],
    featured: false,
  },
  {
    slug: "blood-pressure-monitor",
    title: "Optical Blood Pressure Monitor",
    shortTitle: "Blood pressure monitor",
    status: "Undergraduate design thesis",
    period: "2020",
    category: "research",
    metaLine: "Queen's University, Engineering Physics",
    teaser:
      "Designed and prototyped a lightweight, low-cost ambulatory monitor that measures blood pressure optically instead of with a cuff and stethoscope.",
    overview:
      "The traditional way to measure blood pressure uses a cuff and a stethoscope, which is hard to do on the move. For my Engineering Physics design thesis I designed and prototyped a lightweight, low-cost ambulatory monitor that measures blood pressure optically, with a machine learning model turning the signal into a reading.",
    atAGlance: [
      { label: "Context", value: "4th-year design thesis, Queen's Engineering Physics" },
      { label: "Sensing", value: "Optical" },
      { label: "Model", value: "ML trained on an open-source ECG dataset" },
    ],
    sections: [
      {
        heading: "Hardware",
        bullets: [
          "Designed and prototyped a lightweight, low-cost ambulatory blood pressure monitor.",
          "TODO: Sensor and board used in the prototype.",
        ],
      },
      {
        heading: "Signal to reading",
        bullets: [
          "Trained an ML model on an open-source ECG dataset to predict blood pressure.",
        ],
      },
    ],
    demonstrates: [
      "Sensor hardware prototyping",
      "Building a full pipeline from raw signal to a useful measurement",
    ],
    stack: ["Hardware prototyping", "Optical sensing", "Python", "Keras"],
    media: {
      type: "image",
      src: "/projects/BP_Schematic.png",
      alt: "A schematic of an optical blood pressure monitor",
      width: 256,
      height: 202,
    },
    links: [
      {
        label: "View the repo",
        href: "https://github.com/griffstaples/EngPhysThesis",
        external: true,
      },
    ],
    featured: false,
  },

  // ───────────────────────── Software systems ─────────────────────────
  {
    slug: "comment-explorer",
    title: "Comment Explorer",
    status: "Live · 0 → 85 users",
    period: "2023",
    category: "software",
    metaLine: "Founder & developer, self-employed",
    teaser:
      "An LLM-powered web app for analyzing YouTube comment sections, built end to end and grown from 0 to 85 users.",
    overview:
      "Comment Explorer analyzes a video's comment section for sentiment, emotional content and subjects, and lets you ask questions about the comments directly through a ChatGPT integration. I founded it and built the whole system, from the Python analysis backend to the web front end, and grew it to 85 users.",
    atAGlance: [
      { label: "Role", value: "Founder, sole developer" },
      { label: "Backend", value: "Python, FastAPI" },
      { label: "Frontend", value: "Next.js, TypeScript" },
      { label: "Users", value: "0 → 85" },
    ],
    sections: [
      {
        heading: "What it does",
        bullets: [
          "Sentiment, emotional-content and subject analysis of a video's comments.",
          "A ChatGPT integration to query the comments directly.",
        ],
      },
    ],
    demonstrates: [
      "Shipping and running a complete system for real users",
      "Backend and data-pipeline design",
    ],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "LLMs"],
    media: {
      type: "image",
      src: "/projects/CommentExplorerDashboard.png",
      alt: "An image of the Comment Explorer analysis",
      width: 300,
      height: 238,
    },
    links: [
      { label: "Try it live", href: "https://www.commentexplorer.com", external: true },
    ],
    featured: false,
  },
  {
    slug: "embedding-dictionary",
    title: "Embedding Dictionary",
    status: "Live",
    period: "2023",
    category: "software",
    metaLine: "Self-directed",
    teaser:
      "Explore the English language in embedding space with a fuzzy nearest-neighbours search for related words.",
    overview:
      "Embedding Dictionary lets you explore English in embedding space: type a word and a fuzzy nearest-neighbours search surfaces related words from its embedding.",
    atAGlance: [
      { label: "Backend", value: "Python, FastAPI" },
      { label: "Frontend", value: "Next.js, TypeScript" },
    ],
    sections: [
      {
        heading: "How it works",
        bullets: [
          "Words are mapped into an embedding space.",
          "A fuzzy nearest-neighbours search finds related words.",
        ],
      },
    ],
    demonstrates: ["Search over high-dimensional data", "Full-stack delivery"],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript"],
    media: {
      type: "image",
      src: "/projects/EmbeddingDictionaryGraph.jpg",
      alt: "An image showing the nearest neighbours in an embedding space map",
      width: 300,
      height: 238,
    },
    links: [
      {
        label: "Try it live",
        href: "https://www.embeddingdictionary.com",
        external: true,
      },
    ],
    featured: false,
  },
  {
    slug: "crypto-currency-trader",
    title: "Crypto-Currency Trader",
    status: "Personal project",
    category: "software",
    metaLine: "Self-directed",
    teaser:
      "An automated bot that trades cryptocurrency through Binance's API, following an algorithmic strategy driven by a Keras model.",
    overview:
      "An automated trading bot built on Binance's API. It follows an algorithmic strategy, with a model trained in Keras driving trade decisions.",
    atAGlance: [
      { label: "Interface", value: "Binance API" },
      { label: "Model", value: "Keras" },
    ],
    sections: [
      {
        heading: "How it works",
        bullets: [
          "Trades through Binance's API without manual input.",
          "Trade decisions are driven by a model trained in Keras.",
        ],
      },
    ],
    demonstrates: ["Automated decision loops against a live external system", "Applied ML"],
    stack: ["Python", "Keras", "Binance API"],
    media: {
      type: "image",
      src: "/projects/CryptoDiagram.png",
      alt: "A schematic of the cryptocurrency trading software",
      width: 256,
      height: 207,
    },
    links: [
      {
        label: "View the repo",
        href: "https://github.com/griffstaples/CryptocurrencyTrader",
        external: true,
      },
    ],
    featured: false,
  },
];

export const getProjectBySlug = (slug: string): Project | undefined =>
  PROJECTS.find((project) => project.slug === slug);

export const isTodo = (text: string): boolean => /^TODO\b/.test(text.trim());
