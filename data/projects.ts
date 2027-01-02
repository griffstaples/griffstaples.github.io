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

export type ProjectCategory = "field" | "research" | "work" | "software";

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  field: "Field robotics & embedded systems",
  research: "Research, simulation & applied ML",
  work: "Software engineering work",
  software: "Software side projects",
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
  stack: string[];
  // Hero image at the top of the detail page.
  media: ProjectMedia;
  // Optional image for the 4:3 project cards and list thumbnails, when
  // the hero doesn't crop well to that shape. Falls back to `media`.
  cardMedia?: ProjectMedia;
  links: ProjectLink[];
  // Highlighted on the homepage and at the top of /projects. Everything
  // else is listed in the collapsible archive on /projects.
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
      "Real-time vessel classification running onboard a BlueBoat USV, field-tested at Jericho Beach, plus the benchmarking and compression work that fits acoustic models onto edge hardware.",
    result:
      "Real-time acoustic vessel classification onboard a BlueBoat USV, field-tested at Jericho Beach.",
    overview:
      "Listening for vessels from a moving robot means the classifier has to run on the vehicle. Remote sites rarely have the bandwidth to stream raw audio to shore, and analysing it after the deployment is too late to act on. My thesis builds that onboard capability, from benchmarking and compressing acoustic models so they fit on edge hardware to putting them on real vehicles. This fall, Grace Quan and I built a self-contained acoustic classification system for a BlueBoat uncrewed surface vehicle and took it from the bench to a saltwater tank, the ocean at Jericho Beach and the UBC ponds. The work is ongoing, and deployments on the lab's underwater, surface and bio-inspired vehicles are next.",
    atAGlance: [
      { label: "Role", value: "MASc researcher" },
      {
        label: "Lab",
        value: "UBC Marine Robotics Lab (Dr. Adrien Desjardins)",
      },
      {
        label: "Task",
        value: "Underwater acoustic vessel detection & classification",
      },
      {
        label: "Onboard compute",
        value: "NVIDIA Jetson Orin Nano (8 GB) + Raspberry Pi 5",
      },
      {
        label: "Onboard model",
        value: "EfficientAT CNN, 0.52 M parameters, distilled from DASS-small",
      },
      {
        label: "Testing so far",
        value:
          "Bench · saltwater tank · Jericho Beach on a BlueBoat · UBC ponds",
      },
      {
        label: "Data",
        value: "UniqueShip, DeepShip, DS3500 and ShipsEar hydrophone datasets",
      },
      { label: "Platforms", value: "USV (deployed) · UUV and BSV (planned)" },
    ],
    sections: [
      {
        heading: "A classifier that rides on the boat",
        body: "The acoustic classification system bolts onto a Blue Robotics BlueBoat and runs on its own power and its own comms, so it never touches the vehicle's battery or control link.",
        bullets: [
          "Two Aquarian A5 hydrophones feed a HiFiBerry ADC on a Raspberry Pi 5, which streams 96 kHz audio to an NVIDIA Jetson Orin Nano.",
          "The Jetson turns each 5 s of audio into a log-mel spectrogram and classifies it onboard. Only the predictions go to shore, over a cellular modem to a ThingsBoard Cloud dashboard.",
          "A thermocouple and the Jetson's own sensors report enclosure and chip temperatures with every prediction.",
          "The electronics sit in a sealed enclosure with potted cable penetrators, powered by a 25,000 mAh battery pack, well under the BlueBoat's 15 kg payload limit.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/enclosure-internals.jpg",
            alt: "Inside the sealed enclosure: a Raspberry Pi with audio board, a Sequans cellular modem and an NVIDIA Jetson Orin Nano",
            width: 344,
            height: 459,
            caption:
              "Raspberry Pi, cellular modem and Jetson inside the enclosure",
          },
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/blueboat-mounted.jpg",
            alt: "The enclosure mounted between the BlueBoat's hulls, with a hydrophone on a rail below it",
            width: 344,
            height: 459,
            caption: "Mounted on the BlueBoat, hydrophone on its rail",
          },
        ],
      },
      {
        heading: "Real time, with room to spare",
        body: "The onboard model is a 0.52 M-parameter EfficientAT CNN, distilled from a larger DASS-small teacher after DASS ran out of memory compiling on the Jetson. It keeps the workstation's accuracy at a fraction of the energy.",
        bullets: [
          "31.3 ms to resample and classify each 5 s clip on the Jetson, a real-time factor of 0.006.",
          "The same accuracy as on an RTX 5090 workstation (0.665 against 0.666), at 52 mJ per clip for the whole board.",
          "Trained and tested on UniqueShip with whole vessels held out of training, so the score reflects ships the model has never heard.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/thingsboard-dashboard.png",
            alt: "ThingsBoard dashboard showing the current classification, confidence score, signal level, cellular signal, temperatures and class probabilities",
            width: 712,
            height: 298,
            caption:
              "The shore-side dashboard: live class, confidence, signal level and temperatures",
          },
        ],
      },
      {
        heading: "From the bench to the ocean",
        body: "We tested in steps, each adding realism: first the bench, then a saltwater tank, then a field deployment at Jericho Beach, with follow-up tests in the tank and the UBC ponds.",
        bullets: [
          "At Jericho Beach the system ran for 4 hours on about a quarter of its battery, an estimated 15 to 16 hours on a full charge.",
          "All 1,920 predictions from the main 96-minute run reached the cloud, sent every 3 s. Only 4 arrived more than 6 s late.",
          "Inside the sealed box, the Jetson peaked at 47.4 °C, far below the 99 °C where it starts to throttle.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/bench-live-stream.jpg",
            alt: "Live plot of the hydrophone signal, spectrum and spectrogram streamed from the Raspberry Pi",
            width: 344,
            height: 459,
            caption: "Bench: live hydrophone stream on the Jetson",
          },
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/tank-setup.jpg",
            alt: "An underwater speaker in a frame, hung in a saltwater test tank",
            width: 344,
            height: 459,
            caption: "Tank: the underwater speaker",
          },
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/jericho-shore-station.jpg",
            alt: "Shore station under a tent at Jericho Beach, with the BlueBoat on the water and cargo ships in the distance",
            width: 344,
            height: 258,
            caption: "Jericho Beach: the shore station",
          },
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/jericho-team.jpg",
            alt: "Three team members under a tent on the beach with the BlueBoat and the acoustic enclosure",
            width: 344,
            height: 258,
            caption: "The Jericho Beach field team",
          },
        ],
      },
      {
        heading: "What the field tests taught us",
        body: "Playing ship recordings through an underwater speaker turned out to be a harder test than the classifier itself, and tracking down why mapped out the whole acoustic chain.",
        bullets: [
          "Recordings played back underwater were classified at about chance. The spectra suggest why: the speaker is rated only above 200 Hz, and the share of power below 300 Hz fell from 39% in the original files to under 2% once recorded. My benchmarks show that low band is exactly what the models rely on most.",
          "Sine sweeps in the pond, away from the tank walls, showed the playback chain adding harmonics, pointing at the speaker and amplifier rather than the water.",
          "BlueBoat propeller noise is 18 to 34 dB above background, but almost all of it is above 1 kHz. That leaves the band where most ship noise lives largely clear for classifying while under way.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/propeller-noise.png",
            alt: "Spectra of BlueBoat propeller noise at four power levels against background noise, and a bar chart of the level above background",
            width: 712,
            height: 336,
            caption:
              "BlueBoat propeller noise in the UBC ponds, at four power levels",
          },
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/ubc-pond.jpg",
            alt: "The UBC test pond on a clear day, with two people at the far edge",
            width: 712,
            height: 320,
            caption: "Follow-up tests at the UBC ponds",
          },
        ],
      },
      {
        heading: "Benchmarking and compressing models",
        body: "Behind the vehicle work is a benchmarking framework I built for the thesis. It fine-tunes pretrained audio models and measures accuracy, latency, throughput, memory, power and energy the same way on every machine, and it has run fourteen experiments so far.",
        bullets: [
          "Eight model families compared side by side, including BEATs, Perch 2.0, ConvNeXt-Tiny, PANNs CNN14, HTS-AT, Audio Mamba and DASS.",
          "With knowledge distillation, a 0.5 M-parameter student came within about 2 points of its 29.5 M-parameter DASS-small teacher (0.666 against 0.688, on one fold).",
          "int8 post-training quantization changed accuracy by less than a point for BEATs, DASS and ConvNeXt, but only ran faster once compiled. The deployment toolchain matters as much as the model.",
          "Band-removal tests showed every model depends on sound below 1 kHz, and loses 14 to 27 points without 0 to 100 Hz.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/accuracy_vs_size.png",
            alt: "Two line charts of test accuracy against model size for EfficientAT students trained head-only, fully fine-tuned and with knowledge distillation",
            width: 712,
            height: 282,
            caption:
              "Small distilled students stay close to the 29.5 M-parameter teacher",
          },
        ],
      },
      {
        heading: "Testing the test set",
        bullets: [
          "Splitting clips at random lets slices of the same recording land in both training and test. Holding out whole recordings, then whole vessels, then later years lowers accuracy every time: on DS3500 it falls from 0.95 to 0.61.",
          "Every result here uses the stricter splits, so the numbers reflect vessels a deployed system would actually meet for the first time.",
          "Of the conditions logged with each recording, distance matters most, at about 11 points per km. Speed, wind and waves barely register.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/edge-acoustic-monitoring/accuracy_vs_split.png",
            alt: "Dot plot showing test accuracy falling on four datasets as the split between training and test gets stricter",
            width: 712,
            height: 409,
            caption:
              "Accuracy falls each time the test set shares less with training",
          },
        ],
      },
      {
        heading: "What's next",
        body: "This is a work in progress, and the next steps take it onto more vehicles and into real conditions:",
        bullets: [
          "Deployments on the lab's underwater (UUV), surface (USV) and bio-inspired (BSV) vehicles.",
          "Tests against real passing vessels, and a low-frequency speaker for controlled playback.",
          "Self-noise mitigation, so classification keeps working while the vehicle is under way.",
          "Pruning and lower-bit quantization, measured on the Jetson for accuracy, latency and energy.",
          "A cascaded pipeline, where a small always-on detector wakes a larger classifier only when needed.",
        ],
      },
    ],
    stack: [
      "PyTorch",
      "Knowledge distillation",
      "Quantization",
      "Jetson Orin Nano",
      "Raspberry Pi 5",
      "Hydrophones",
      "ThingsBoard",
      "Cellular IoT",
      "BlueBoat",
    ],
    media: {
      type: "image",
      src: "/projects/edge-acoustic-monitoring/blueboat-acoustic-deployment.jpg",
      alt: "The BlueBoat with the acoustic enclosure on the water at Jericho Beach, an underwater speaker in the foreground and cargo ships on the horizon",
      width: 712,
      height: 531,
      caption:
        "The BlueBoat and its acoustic payload at Jericho Beach, with the underwater speaker in the foreground",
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
      "A 3.8 kg surface vehicle that swims with a servo-driven, whale-style tail instead of a propeller. I designed and built it end to end, then built the telemetry and tracking to measure its speed and efficiency across a series of tail designs.",
    result:
      "Built end to end and tank-tested: up to 0.24 m/s, best cost of transport 1.67 J/(kg·m).",
    overview:
      "Most small surface vehicles push themselves along with a propeller. This one swims with a tail fin shaped like a whale's fluke, driven by servos beneath the hull. I designed and built the vehicle end to end: the mechanical structure, the waterproofing, and the power and electronics integration. Then I calibrated its servos and IMU, first on a bench-top test tank and then in the lab's water tank. Over the summer I logged more than 1,000 instrumented runs there, measuring speed and energy use for each tail design, beat frequency and amplitude.",
    atAGlance: [
      { label: "Role", value: "Designer & builder, end to end" },
      { label: "Controller", value: "ESP32 (Adafruit HUZZAH32)" },
      { label: "Power", value: "Battery + two BECs" },
      { label: "Mass", value: "3.76 kg" },
      {
        label: "Actuation",
        value: "Servo-driven fluke tail: two joints at first, then one",
      },
      {
        label: "Sensing",
        value: "BNO085 IMU, servo current and power, camera tracking",
      },
      {
        label: "Operation",
        value: "Xbox controller or automated test sweeps over Wi-Fi",
      },
      {
        label: "Best results",
        value: "0.24 m/s top speed; 1.67 J/(kg·m) lowest cost of transport",
      },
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
          "First water test on 4 May 2026, driven from an Xbox controller.",
        ],
        media: [
          {
            type: "video",
            src: "/projects/bio-inspired-surface-vehicle/bench_tail.mp4",
            poster:
              "/projects/bio-inspired-surface-vehicle/bench_tail_poster.jpg",
            alt: "Tail fin beating in the bench-top test tank, driven from a game controller",
            width: 344,
            height: 194,
            caption: "Bench-top tank, tail driven from the controller",
            loop: true,
          },
        ],
      },
      {
        heading: "Telemetry and test automation",
        bullets: [
          "The ESP32 runs its own Wi-Fi network and streams IMU readings, plus the servo's current, power, energy and temperature, to a laptop over UDP. Python loggers save every run to CSV.",
          "Drive commands go the other way at 20 Hz, from an Xbox controller or a test script. Each packet carries a sequence number so dropped packets show up on the boat.",
          "A camera tracks a fiducial tag on the deck for position and heading, time-synced to the boat over NTP.",
          "Wrote a test harness that sweeps a grid of tail-beat frequencies (0.2–2 Hz) and amplitudes (5–40°), logging speed and energy for each run.",
          "The IMU's timing is best-effort rather than evenly spaced, which distorts an FFT. I used Lomb–Scargle methods to analyse and filter it instead.",
          "Measured the electronics' idle draw (0.21 W) and subtracted it, so cost of transport counts only the energy spent swimming.",
        ],
      },
      {
        heading: "Tail experiments",
        body: "The first tail was double-articulated, with two servos in series. The front servo carried the load of the whole chain, and in June it overheated and melted mid-test (the current log caught the spike). I simplified the design to a single-joint tail to reduce the load on the servo, and added a temperature sensor inside the waterproof servo case to guard against overheating. From late June to late July I compared tail size, length and stiffness, and added keel fins.",
        bullets: [
          "Long whale tails tapered from 3 mm to 1 mm thick, in high, medium and low stiffness, plus short, small and large versions.",
          "Ran swims down the full length of the tank. Automated runs with an elastic-band reset turned out less reliable at low speeds, so the final data sets were taken run by run.",
          "Found that the servo couldn't complete oscillations above about 2.5 Hz, which capped the beat frequency.",
          "Measured hull drag by pulling the boat with a falling weight on a labmate's low-friction rig. The cleanest run fits about 0.30 N + 3.7 v² N (R² 0.92).",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/burnt-servo.jpg",
            alt: "The failed front servo with its case opened, showing a scorched circuit board and melted components",
            width: 400,
            height: 300,
            caption: "The front servo after it overheated",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/servo-temperature-sensor.jpg",
            alt: "The replacement servo in its black waterproof case, with a temperature sensor taped against it",
            width: 225,
            height: 300,
            caption: "Temperature sensor in the servo case",
          },
        ],
      },
      {
        heading: "Results",
        bullets: [
          "Top speed: 0.24 m/s, with the normal tail and keel fins beating at 2 Hz and 20°.",
          "Most efficient: the medium-stiffness long tail, at 1.67 J/(kg·m) (0.7 Hz, 10°). The stiff and soft versions of the same tail both needed about 2.15 J/(kg·m).",
          "Stiffness matters: the stiff tail reached 0.21 m/s, while the soft tail managed only 0.06 m/s.",
          "Efficiency peaked at Strouhal numbers near 0.2, close to the range where swimming animals cruise.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/medstiff-cot-surface.png",
            alt: "3D surface of cost of transport against commanded tail angle and beat frequency for the medium-stiffness tail, lowest at small angles and low frequencies",
            width: 344,
            height: 356,
            caption: "Medium-stiffness tail: cost of transport",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/medstiff-speed-surface.png",
            alt: "3D surface of top speed against commanded tail angle and beat frequency for the medium-stiffness tail, rising toward larger angles and higher frequencies",
            width: 344,
            height: 356,
            caption: "Medium-stiffness tail: top speed",
          },
          {
            type: "image",
            src: "/projects/bio-inspired-surface-vehicle/cot-vs-strouhal.png",
            alt: "Scatter plot of cost of transport against Strouhal number, with a clear minimum near a Strouhal number of 0.2",
            width: 712,
            height: 553,
            caption:
              "Medium-stiffness tail: cost of transport is lowest near a Strouhal number of 0.2",
          },
        ],
      },
    ],
    stack: [
      "ESP32",
      "Servos",
      "BNO085 IMU",
      "Power (BECs)",
      "Waterproofing",
      "CAD",
      "Python",
      "UDP / Wi-Fi",
      "NumPy / SciPy",
      "pandas",
    ],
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
      "A BlueBoat uncrewed surface vehicle fitted to stream live water-quality readings and take a sealed water sample on command. I built the structural deck and worked as the team's systems engineer, helping across the build and keeping requirements flowing between subteams.",
    result:
      "BlueBoat USV for live water-quality sensing and remote water sampling; field-tested at Spanish Banks.",
    overview:
      "Water monitoring usually means fixed stations that can't move, or people in boats taking samples by hand. Our six-person team fitted a Blue Robotics BlueBoat with a flow-through system that does both jobs at once: it streams live salinity readings to the operator and the cloud, and fills a sealed 1 L water sample on command for lab analysis. We shaped the requirements around conversations with the Tsawwassen First Nation and Environment and Climate Change Canada. I built the structural deck, the reconfigurable platform every other subsystem bolts onto. I also acted as the team's systems engineer: I helped on each subsystem, from electrical and waterproofing to construction, and made sure the subteams were communicating their requirements to each other.",
    atAGlance: [
      { label: "Platform", value: "Blue Robotics BlueBoat USV" },
      { label: "Operation", value: "Remotely operated" },
      {
        label: "Payload",
        value: "Flow-through salinity and flow sensing, 1 L water sampler",
      },
      {
        label: "My role",
        value: "Systems engineer; built the structural deck",
      },
      {
        label: "Team",
        value: "6 graduate students, supervised by Dr. Adrien Desjardins",
      },
      {
        label: "Tested",
        value: "Lab tank, then a field deployment at Spanish Banks, Vancouver",
      },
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
        heading: "My role: systems engineer",
        body: "I helped a little everywhere. Beyond building the structural deck (below), I worked on the electrical system, the waterproofing and the construction of the boat, and made sure each subteam knew what the others needed from it.",
        bullets: [
          "Kept requirements flowing between the deck, flow, sensing and controls subteams, so that space, power, mounting and waterproofing needs were agreed before parts were built.",
          "Pitched in on the electrical system, waterproofing and construction wherever the build needed hands.",
        ],
      },
      {
        heading: "The structural deck",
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
    stack: [
      "BlueBoat USV",
      "Systems engineering",
      "Structural design",
      "Electrical integration",
      "Waterproofing",
      "ESP32",
      "Raspberry Pi",
      "Sensor integration",
      "Field testing",
    ],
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
    status: "Deployed",
    period: "Sept 2025",
    category: "field",
    metaLine: "UBC Marine Robotics Lab, with the Sc'ianew First Nation",
    teaser:
      "Assembled a BlueROV, tested it in the lab tank, and deployed it from a boat. The purpose of this deployment was to evaluate the BlueROV's abilities as a platform for sea urchin population monitoring.",
    result:
      "Deployed with the Sc'ianew First Nation for sea urchin monitoring.",
    overview:
      "As a first project in the UBC Marine Robotics Lab, I assembled a Blue Robotics BlueROV, validated it in the lab's test tank, and then deployed it from a boat in partnership with the Sc'ianew First Nation to evaluate its potential for sea urchin population monitoring.",
    atAGlance: [
      { label: "Platform", value: "Blue Robotics BlueROV (tethered)" },
      { label: "Partner", value: "Sc'ianew First Nation" },
      {
        label: "Mission",
        value: "Sea urchin population monitoring feasibility",
      },
      {
        label: "Field certs",
        value:
          "ROC(M) VHF radio · Pleasure Craft Operator Card · Wilderness First Aid",
      },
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
          "Completed two dives.",
          "The survey produced video of sea urchins under real-world lighting and with the motion of turbulent coastal water, to be used to train a YOLO model to detect and count urchins on a future deployment.",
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
          {
            type: "image",
            src: "/projects/underwater-rov/topside-on-boat.jpg",
            alt: "Griffin at a laptop in the survey boat's cabin, with the ROV's tether reel and topside gear beside him",
            width: 712,
            height: 320,
            caption: "At the topside laptop on the survey boat",
          },
        ],
      },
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
      "Designed, programmed and built the flight avionics for a 375 g single-bladed helicopter that steers by pulsing its motor at the right point in each rotation. It ended in a successful test flight.",
    result:
      "Flight avionics for a 375 g single-bladed helicopter; successful test flight.",
    overview:
      "A monocopter is a helicopter with a single blade, so the whole aircraft spins several times a second. There is no fixed front, and in the version that flew the only thing to control was the motor's throttle. At the Royal Military College of Canada I designed, programmed and built the flight avionics for a 375 g monocopter. The firmware tracks where the vehicle is pointing as it spins and steers it by pulsing the motor at the right moment in each rotation. A Bluetooth link let us watch it in real time. The project ended in a successful test flight.",
    atAGlance: [
      { label: "Vehicle", value: "375 g single-bladed helicopter" },
      { label: "Role", value: "Research Assistant (avionics)" },
      { label: "Flight computer", value: "Arduino Nano" },
      {
        label: "Sensors",
        value: "MPU-9250 9-axis IMU (accelerometer, gyroscope, magnetometer)",
      },
      { label: "Power", value: "3S LiPo, 12 A ESC driving a brushless motor" },
      { label: "Telemetry", value: "HC-05 Bluetooth to a laptop, about 40 Hz" },
      { label: "Outcome", value: "Successful test flight, August 2020" },
    ],
    sections: [
      {
        heading: "Knowing where it's pointing",
        bullets: [
          "Wrote the flight firmware for an Arduino Nano and an MPU-9250 9-axis IMU, building on an open-source sensor driver.",
          "Calibrated the IMU at every start-up: a self-test against factory trim values, accelerometer and gyro bias removal, and the magnetometer's factory sensitivity plus offsets I measured by hand.",
          "Fused all nine axes with a Mahony filter into yaw, pitch and roll, with yaw corrected for local magnetic declination. The magnetometer heading tells the steering logic where the blade is in each rotation.",
          "Wired the Nano to the IMU over I²C, the HC-05 over serial, a three-channel RC receiver, the ESC, a status LED and a calibration button. The diagram below is reconstructed from the firmware's pin map and photos of the build.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/monocopter/avionics-wiring.svg",
            alt: "Wiring diagram: a 3S LiPo feeds the ESC, which drives the motor and likely supplies 5 V to the Arduino Nano. The Nano drives the ESC on D6, reads the MPU-9250 IMU over I2C on A4 and A5 with its interrupt on D2, talks to the HC-05 on D0 and D1, reads three RC receiver channels on A0 to A2, drives the flap servo on D9 and the status LED on D13, and reads the calibration button on D8.",
            width: 712,
            height: 525,
            caption:
              "Avionics wiring, reconstructed from the firmware and photos",
          },
          {
            type: "image",
            src: "/projects/monocopter/avionics-bench.jpg",
            alt: "The soldered avionics board with the Arduino Nano, MPU-9250 IMU, HC-05 module and status LED, wired to the ESC and RC receiver on a workbench",
            width: 344,
            height: 459,
            caption: "Avionics, ESC and receiver on the bench",
          },
          {
            type: "image",
            src: "/projects/monocopter/avionics-bay.jpg",
            alt: "The avionics bay of the finished monocopter, with the Nano, HC-05 module and LiPo battery packed into a foam body",
            width: 344,
            height: 258,
            caption: "Avionics bay in the finished vehicle",
          },
        ],
      },
      {
        heading: "Steering something that spins",
        body: "With one blade and one motor, thrust is the only control. To move in a direction, the firmware cuts thrust during a 60° slice of every rotation, so the average push over a rotation is uneven, causing the vehicle to move in the desired direction.",
        bullets: [
          "Turns the pilot's stick into a target direction, and cuts more thrust the further the stick is pushed.",
          "Predicts when the blade will reach the target heading from the current heading and gyro spin rate, starting 40 ms early to cover actuator lag.",
          "Reads three channels from a standard RC receiver with pin-change interrupts on the Nano's port registers. Each pulse is timed to the microsecond without blocking the sensor loop.",
          "A button-driven routine at power-up records each stick's end points, so a transmitter can be calibrated in the field.",
          "Also wrote a Python keyboard controller that sends direction and throttle commands over Bluetooth every 100 ms.",
          "Drafted an automatic hover-hold loop, a PID controller on accelerometer moving averages using a small moving-average library I wrote. It wasn't enabled for the test flight.",
          "After the flight, added a servo-driven flap on the wing. It deflects by up to 10°, scaled by how far the stick is pushed, during the same slice of each rotation, so the wing helps steer as well as the motor.",
        ],
        media: [
          {
            type: "video",
            src: "/projects/monocopter/hand-spin-test.mp4",
            poster: "/projects/monocopter/hand-spin-test-poster.jpg",
            alt: "Griffin spinning the avionics by hand on the end of a rod, with the status LED lit",
            width: 712,
            height: 401,
            caption: "Spinning the avionics by hand on a test rod",
            loop: true,
          },
        ],
      },
      {
        heading: "Watching it in real time",
        bullets: [
          "An HC-05 Bluetooth module streams timestamped accelerometer, gyro, magnetometer and attitude readings at about 40 Hz.",
          "A Python logger on the laptop saves each session to CSV, and a plotting script turns it into graphs for review.",
          "Logged 11 test sessions over three days in late August 2020. On a powered run the body spun steadily at 1,000–1,150 °/s, about three turns a second.",
          "Wrote setup notes for the Nano and HC-05 so the next student could pick it up: the voltage divider for the radio's input, the serial pins it shares with uploads, and AT-command configuration.",
        ],
      },
      {
        heading: "Cutting the weight",
        body: "The first build carried its avionics on a breadboard. Its body and electronics weighed about 300 g, and the foam wing another 226 g. For the second version I soldered the avionics onto a 26 g perfboard and built a new wing, bringing the whole vehicle down to 375 g.",
        media: [
          {
            type: "image",
            src: "/projects/monocopter/v1-body-on-scale.jpg",
            alt: "The first version's body, with breadboard avionics, ESC and battery, on a scale reading 302.2 g",
            width: 344,
            height: 459,
            caption: "First version: body and electronics, 302 g",
          },
          {
            type: "image",
            src: "/projects/monocopter/v1-foam-wing-on-scale.jpg",
            alt: "The first version's foam wing balanced on a scale reading 226.1 g",
            width: 344,
            height: 459,
            caption: "First version: foam wing, 226 g",
          },
          {
            type: "video",
            src: "/projects/monocopter/v1-spin-up.mp4",
            poster: "/projects/monocopter/v1-spin-up-poster.jpg",
            alt: "The first version spinning up on the workshop floor",
            width: 256,
            height: 455,
            caption: "First version spinning up",
            loop: true,
          },
          {
            type: "image",
            src: "/projects/monocopter/v2-avionics-board-on-scale.jpg",
            alt: "The soldered avionics board on a scale reading 25.8 g",
            width: 344,
            height: 459,
            caption: "Soldered avionics board, 25.8 g",
          },
          {
            type: "image",
            src: "/projects/monocopter/v2-vehicle-on-scale.jpg",
            alt: "The second version, with its new wing and foam body, on a scale reading 375.77 g",
            width: 344,
            height: 258,
            caption: "Second version, complete: 375.8 g",
          },
        ],
      },
    ],
    stack: [
      "Arduino Nano",
      "C/C++",
      "MPU-9250 IMU",
      "Mahony filter",
      "HC-05 Bluetooth",
      "Python",
      "pySerial",
    ],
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
      {
        label: "Team",
        value: "Patrick Chen, Michael Frew, Dominic Klukas, Griffin Staples",
      },
      {
        label: "My role",
        value:
          "Isaac Sim integration, custom ArUco hand-eye calibration, calibration and controller troubleshooting",
      },
      {
        label: "Perception",
        value:
          "Endoscope stereo camera, ArUco markers; markerless tracking explored",
      },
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
    stack: [
      "Python",
      "ROS 2",
      "dVRK",
      "ArUco",
      "NVIDIA Isaac Sim",
      "CoppeliaSim",
    ],
    media: {
      type: "image",
      src: "/projects/davinci-pick-and-place/System_Setup.jpg",
      alt: "Experimental setup: the PSM gripper, a red foam cube and an ArUco target on a cardboard platform, seen with the ECM camera above",
      width: 712,
      height: 527,
      caption:
        "Setup: PSM gripper, cube, ArUco target and endoscopic camera (ECM)",
    },
    links: [
      {
        label: "View the code",
        href: "https://github.com/mooshifrew/DVRK-project",
        external: true,
      },
    ],
    featured: true,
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
      {
        label: "Model",
        value:
          "2D swimmer with an n-link tail; fluid forces from blade element theory",
      },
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
            caption:
              "Linear model (red line) tracking the oscillating nonlinear swimmer",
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
    featured: true,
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
      {
        label: "Conditions",
        value: "Water at 20 °C, 100 W from a silicon chip, Re 10–100",
      },
      {
        label: "Result",
        value: "Up to 34% lower thermal resistance than pin-fin",
      },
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
    slug: "blood-pressure-monitor",
    title: "Optical Blood Pressure Monitor",
    shortTitle: "Blood pressure monitor",
    status: "Undergraduate design thesis",
    period: "2018–2019",
    category: "research",
    metaLine: "Queen's University, Engineering Physics",
    teaser:
      "Designed a cuffless, wrist-worn monitor that estimates blood pressure from an optical pulse signal, and built the signal processing and neural network to test the idea on 653 recordings.",
    overview:
      "Cuff monitors are bulky, inflate over and over, and usually capture only a single day. For my Engineering Physics thesis, an eight-month research and design project, I designed a wristband that measures blood pressure optically every 20 minutes, day and night, with no cuff. I compared four cuffless sensing methods, specified the hardware down to a $44 parts list, and wrote the Python pipeline that cleans the optical signal, extracts its features and predicts blood pressure with a neural network.",
    atAGlance: [
      {
        label: "Context",
        value: "8-month design thesis, Queen's Engineering Physics",
      },
      {
        label: "Sensing",
        value:
          "Reflectance PPG: 940 nm LED and two photodiodes over the radial artery",
      },
      {
        label: "Data",
        value: "653 PPG recordings from 219 patients (open PPG-BP dataset)",
      },
      {
        label: "Model",
        value: "Keras network, two hidden layers (17 and 12 nodes)",
      },
      {
        label: "Error",
        value: "Diastolic 8.2 ± 6.8 mmHg, systolic 13.3 ± 11.3 mmHg",
      },
      {
        label: "Design budget",
        value: "About $44 in parts, 2.2 mW average, ~5 days per charge",
      },
    ],
    sections: [
      {
        heading: "Choosing how to sense it",
        body: "I compared four cuffless methods against the design goals: magnetic sensing of blood flow (GMR), photoplethysmography (PPG), ultrasound time of flight and Doppler ultrasound. The two ultrasound methods lost on cost, complexity and the need for coupling gel. PPG beat GMR because the research behind it is stronger, it costs less and it doesn't pick up noise from the Earth's magnetic field. PPG is the optical pulse sensing already used in pulse oximeters and fitness watches.",
      },
      {
        heading: "A wristband design",
        bullets: [
          "Reflectance PPG worn on the inside of the wrist, over the radial artery, which sits only about 2.7 mm below the skin.",
          "A 940 nm near-infrared LED sits between two photodiodes spaced 1–2 cm along the artery. The delay between their signals gives the pulse transit time, one of the strongest known indicators of blood pressure.",
          "Near-infrared reaches deeper than green light, so the signal comes from the artery rather than surface capillaries. It is also less sensitive to contact pressure and more consistent across skin tones.",
          "An accelerometer on the sensor module measures wrist motion, so readings taken during movement can be corrected or flagged.",
          "Analog gain of about 1000 and a 0.5–12 Hz band-pass filter feed an Arduino Nano. Readings appear briefly on an OLED display and are logged with the date and time to a microSD card.",
        ],
      },
      {
        heading: "Power, storage and cost",
        bullets: [
          "A reading every 20 minutes from a 10 s signal, with the LED and display switched off between readings: 2.2 mW average and 52 mA peak.",
          "Two 60 mAh LiPo cells give about 5 days per charge. The goal was one full day.",
          "A week of readings is about 25 KB, so a 1 MB microSD card is plenty.",
          "The sample parts list totals about $44, at the low end of the $30–200 range of existing monitors.",
        ],
      },
      {
        heading: "Cleaning the signal",
        body: "A physical prototype was outside the thesis scope, so I developed and tested the processing on an open dataset built for PPG blood pressure research. It has 2.1 s recordings sampled at 1 kHz, each paired with cuff readings and patient information.",
        bullets: [
          "A moving average blunted the sharp systolic peak. A Savitzky–Golay filter (window 99, order 2) removed the noise and kept the waveform's shape.",
          "Smoothed first and second derivatives locate the diastolic peak and the dicrotic notch after each systolic peak.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/blood-pressure-monitor/filter-comparison.png",
            alt: "Raw PPG pulse with a Savitzky–Golay filtered curve that follows the peak and a moving average curve that flattens it",
            width: 712,
            height: 526,
            caption:
              "Savitzky–Golay (black) keeps the peak that the moving average (red) flattens",
          },
        ],
      },
      {
        heading: "From features to a prediction",
        bullets: [
          "Pulled features from each waveform: systolic peak height, augmentation index (diastolic peak over systolic peak), systolic-to-diastolic and systolic-to-notch spacing, and pulse width at half maximum.",
          "Combined these with each patient's sex, age, weight, BMI and heart rate, normalised the inputs and shuffled them.",
          "Trained separate Keras networks for systolic and diastolic pressure: two hidden layers (sigmoid, then ELU), stochastic gradient descent with momentum and gradient clipping, and a 70/30 train/validation split.",
          "Tuned the layer sizes and learning parameters to 17 and 12 nodes, a learning rate of 0.01 and a clipping value of 1.",
        ],
      },
      {
        heading: "Results",
        body: "The networks predicted diastolic pressure to within 8.2 ± 6.8 mmHg and systolic to within 13.3 ± 11.3 mmHg. That falls short of the 5 ± 8 mmHg AAMI standard for clinical monitors. Plotting each feature against blood pressure showed why: the dataset is small and noisy, and it has no pulse transit time, the signal the two-photodiode design was built to capture.",
        media: [
          {
            type: "image",
            src: "/projects/blood-pressure-monitor/training-curves.png",
            alt: "Mean absolute error against training epoch for the systolic and diastolic networks, with train and validation curves",
            width: 712,
            height: 268,
            caption:
              "Training and validation error: systolic (left), diastolic (right)",
          },
        ],
      },
      {
        heading: "What I'd do next",
        bullets: [
          "Record a dataset with pulse transit time from the two-photodiode sensor and retrain on it.",
          "Build the physical prototype and test the accelerometer motion correction.",
          "Cut the peak current draw so a smaller battery fits in the band.",
          "Build a phone app that combines readings from many days into a long-term blood pressure profile.",
        ],
      },
    ],
    stack: [
      "Python",
      "NumPy",
      "SciPy",
      "pandas",
      "Keras / TensorFlow",
      "Matplotlib",
      "Optical sensing (PPG)",
    ],
    media: {
      type: "image",
      src: "/projects/blood-pressure-monitor/sensor-layout.png",
      alt: "Schematic of the sensor: an infrared LED between two photodiodes above an artery, with an accelerometer beside them",
      width: 712,
      height: 471,
    },
    links: [
      {
        label: "View the repo",
        href: "https://github.com/griffstaples/EngPhysThesis",
        external: true,
      },
      {
        label: "Read the thesis (PDF)",
        href: "https://github.com/griffstaples/EngPhysThesis/blob/master/Design%20of%20a%20New%20Blood%20Pressure%20Monitor.pdf",
        external: true,
      },
    ],
    featured: false,
  },

  // ──────────────────────── Software engineering work ────────────────────────
  {
    slug: "ethicsai",
    title: "ethicsAI",
    status: "In progress",
    period: "Aug 2026 – Present",
    category: "work",
    metaLine: "Graduate Academic Assistant – Software Engineer · UBC",
    teaser:
      "An LLM-powered retrieval-augmented generation (RAG) application for teaching ethics to engineering students.",
    overview:
      "ethicsAI is a UBC project building an LLM-powered retrieval-augmented generation (RAG) application for teaching ethics to engineering students. I work on it as a software engineer alongside my MASc research.",
    atAGlance: [
      {
        label: "Role",
        value: "Graduate Academic Assistant – Software Engineer",
      },
      { label: "Organization", value: "University of British Columbia" },
      {
        label: "Application",
        value: "LLM-powered RAG tool for engineering ethics teaching",
      },
    ],
    sections: [
      {
        heading: "What I'm building",
        bullets: [
          "An LLM-powered RAG application that engineering students use to learn ethics.",
          "TODO: what you own on the project (retrieval pipeline, backend, front end, evaluation) and the stack it runs on.",
        ],
      },
    ],
    stack: ["LLMs", "RAG"],
    media: {
      type: "image",
      src: "/projects/ethicsai/ethicsai-logo.png",
      alt: "ethicsAI wordmark",
      width: 240,
      height: 240,
    },
    links: [],
    featured: false,
  },
  {
    slug: "key-living",
    title: "Backend Engineering at Key Living",
    shortTitle: "Key Living backend",
    status: "Sole developer",
    period: "Dec 2023 – Aug 2025",
    category: "work",
    metaLine: "Senior Software Engineer · Key Living Inc.",
    teaser:
      "Sole developer on the company backend: added Google Cloud Pub/Sub messaging that cut endpoint request times by up to 80%, and overhauled the test suite.",
    overview:
      "At Key Living I was the only software developer, responsible for maintaining and growing the company's backend. The two biggest changes I made were moving work onto a publish/subscribe messaging service on Google Cloud, and overhauling a slow, memory-hungry test suite.",
    atAGlance: [
      { label: "Role", value: "Senior Software Engineer, sole developer" },
      { label: "Scope", value: "The company's backend" },
      { label: "Endpoint latency", value: "Up to 80% lower" },
      {
        label: "Tests",
        value: "Coverage +10% · run time −60% · heap usage −75%",
      },
    ],
    sections: [
      {
        heading: "Messaging on Google Cloud",
        bullets: [
          "Integrated a publish/subscribe messaging service on Google Cloud.",
          "Cut endpoint request times by up to 80%.",
        ],
      },
      {
        heading: "Testing overhaul",
        bullets: [
          "Led a testing overhaul that raised coverage by 10%.",
          "Cut total test run time by 60% and heap usage by 75%.",
        ],
      },
    ],
    stack: ["Google Cloud", "Pub/Sub", "Test infrastructure"],
    media: {
      type: "image",
      src: "/projects/key-living/key-logo.png",
      alt: "Key logo",
      width: 240,
      height: 240,
    },
    links: [],
    featured: false,
  },
  {
    slug: "properly",
    title: "Software Development at Properly",
    shortTitle: "Properly",
    status: "Industry",
    period: "Sept 2021 – Nov 2022",
    category: "work",
    metaLine: "Intermediate Software Developer · Properly Inc.",
    teaser:
      "Led TypeScript adoption across the codebase and built a notification management system that ended support requests about notification settings.",
    overview:
      "At Properly I led the move of the codebase to TypeScript, from writing the standards to supporting its adoption across the company. I also built a notification management system and organized the cross-team meetings that started several refactoring efforts.",
    atAGlance: [
      { label: "Role", value: "Intermediate Software Developer" },
      {
        label: "Language migration",
        value: "TypeScript, adopted company-wide",
      },
      { label: "Notification settings", value: "Support requests eliminated" },
    ],
    sections: [
      {
        heading: "TypeScript adoption",
        bullets: [
          "Led the integration of TypeScript into the codebase.",
          "Wrote the standards and supported adoption across the company.",
        ],
      },
      {
        heading: "Notification management",
        bullets: [
          "Built a notification management system that eliminated support requests about notification settings.",
        ],
      },
      {
        heading: "Refactoring across teams",
        bullets: [
          "Organized and co-chaired cross-team meetings that launched multiple refactoring initiatives.",
        ],
      },
    ],
    stack: ["TypeScript", "JavaScript"],
    media: {
      type: "image",
      src: "/projects/properly/properly-logo.jpg",
      alt: "Properly logo",
      width: 200,
      height: 200,
    },
    links: [],
    featured: false,
  },
  {
    slug: "mda-microprep",
    title: "MicroPREP",
    shortTitle: "MicroPREP (MDA)",
    status: "Industry · Space hardware",
    period: "Jan – Sept 2021",
    category: "work",
    metaLine: "Junior Member of Technical Staff – Software Development · MDA",
    teaser:
      "Software development at MDA on MicroPREP, a Canadian Space Agency project.",
    overview:
      "MicroPREP is Canadian lab-on-a-chip technology from the National Research Council Canada and the Canadian Space Agency. It isolates DNA, proteins or rare cells from small blood samples (0.05–0.3 mL) by spinning them through microfluidic chips. I worked on the MicroPREP project as a software developer at MDA. The project is public, but the details of my work on it are not, so this page stops here. The Canadian Space Agency's page below has more on the technology.",
    atAGlance: [
      {
        label: "Role",
        value: "Junior Member of Technical Staff – Software Development",
      },
      { label: "Company", value: "MDA" },
    ],
    sections: [],
    stack: ["Software development"],
    media: {
      type: "image",
      src: "/projects/mda-microprep/microprep-banner.jpg",
      alt: "MicroPREP banner: Earth from orbit, a scientist loading a centrifuge, and a microfluidic chip",
      width: 1180,
      height: 331,
      caption: "Credit: Canadian Space Agency",
    },
    cardMedia: {
      type: "image",
      src: "/projects/mda-microprep/microprep-lab-chip.jpg",
      alt: "A gloved hand holding a MicroPREP lab-on-a-chip",
      width: 787,
      height: 627,
      caption: "Credit: NRC",
    },
    links: [
      {
        label: "MicroPREP at the Canadian Space Agency",
        href: "https://www.asc-csa.gc.ca/eng/sciences/microprep.asp",
        external: true,
      },
    ],
    featured: true,
  },

  // ───────────────────────── Software side projects ─────────────────────────
  {
    slug: "polycognia",
    title: "Polycognia",
    status: "In progress",
    period: "June 2026 – Present",
    category: "software",
    metaLine: "Self-directed",
    teaser:
      "A self-study app built around an oral exam: it asks open-ended questions, grades your answers, and keeps track of what you actually understand.",
    overview:
      "It's easy to read about a topic and feel like you understand it. Having to explain it out loud is a better test. Polycognia is a learning app I built around that idea. You tell it what you want to learn and it drafts a curriculum, teaches you each topic, then examines you the way an oral exam would. Your answers build a model of what you know and where your gaps are, and that model decides what to ask next.",
    atAGlance: [
      { label: "Purpose", value: "Self-study, tested by oral exam" },
      { label: "Answers", value: "Spoken or typed, never multiple choice" },
      { label: "Graded on", value: "Accuracy, depth and clarity" },
      { label: "Backend", value: "Python, FastAPI, SQLite" },
      { label: "Frontend", value: "React, TypeScript, Tailwind CSS" },
      {
        label: "AI",
        value: "OpenAI API, or Claude through an MCP connector",
      },
    ],
    sections: [
      {
        heading: "The oral exam",
        body: "Each question is open-ended and meant to be answered in a minute or two of talking. The examiner can ask up to two follow-ups when an answer is vague or sounds right without showing why.",
        bullets: [
          "Exams cover one topic, a whole curriculum, or whatever is due for review.",
          "Spoken answers are transcribed, and the grader is told to ignore filler words and transcription errors.",
          "Each grade comes with specific feedback, an example of a strong answer and the gaps to work on.",
          "Longer calculations, derivations and essays are left to optional homework.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/polycognia/exam-grade.png",
            alt: "A graded exam answer with scores for accuracy, depth and clarity, followed by feedback, a strong answer and a gap to work on",
            width: 560,
            height: 499,
            caption: "A graded answer (sample data)",
          },
        ],
      },
      {
        heading: "Modelling what you know",
        body: "Every graded answer updates a record for the concept it tested: how well you understood it, what you got right and what you missed.",
        bullets: [
          "Mastery fades over time on a half-life curve. Good answers lengthen the half-life and poor ones reset it, which sets when each concept is due for review.",
          "Topics from different curricula can share a concept, so progress in one carries over to another.",
          "Concepts that are due or weak come up first in the next exam.",
        ],
        media: [
          {
            type: "image",
            src: "/projects/polycognia/knowledge-model.png",
            alt: "The Knowledge page, listing concepts by mastery with what the learner understands, their gaps and which are due for review",
            width: 712,
            height: 473,
            caption: "The knowledge model (sample data)",
          },
        ],
      },
      {
        heading: "Chat, and Claude as the examiner",
        bullets: [
          "The home screen is a chat that can see your curricula and progress. It can suggest what to study, teach a topic or quiz you, and it saves any answers it grades.",
          "An MCP server lets the Claude app run the exam instead, using the same question and grading rules and saving to the same knowledge model.",
        ],
      },
    ],
    stack: [
      "Python",
      "FastAPI",
      "SQLite",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "LLMs",
      "MCP",
    ],
    media: {
      type: "image",
      src: "/projects/polycognia/oral-exam.png",
      alt: "An oral exam in Polycognia: the examiner's question about TCP, a typed answer and a follow-up question",
      width: 712,
      height: 436,
      caption: "An oral exam in progress (sample data)",
    },
    cardMedia: {
      type: "image",
      src: "/projects/polycognia/polycognia-logo.svg",
      alt: "Polycognia logo",
      width: 240,
      height: 240,
    },
    links: [
      {
        label: "View on GitHub",
        href: "https://github.com/griffstaples/MindMapper",
        external: true,
      },
    ],
    featured: false,
  },
  {
    slug: "comment-explorer",
    title: "Comment Explorer",
    status: "Retired · 0 → 85 users",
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
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "LLMs"],
    media: {
      type: "image",
      src: "/projects/CommentExplorerDashboard.png",
      alt: "An image of the Comment Explorer analysis",
      width: 300,
      height: 238,
    },
    links: [],
    featured: false,
  },
  {
    slug: "embedding-dictionary",
    title: "Embedding Dictionary",
    status: "Retired",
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
    stack: ["Python", "FastAPI", "Next.js", "TypeScript"],
    media: {
      type: "image",
      src: "/projects/EmbeddingDictionaryGraph.jpg",
      alt: "An image showing the nearest neighbours in an embedding space map",
      width: 300,
      height: 238,
    },
    links: [],
    featured: false,
  },
];

export const getProjectBySlug = (slug: string): Project | undefined =>
  PROJECTS.find((project) => project.slug === slug);

export const isTodo = (text: string): boolean => /^TODO\b/.test(text.trim());
