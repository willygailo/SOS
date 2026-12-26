/**
 * Sample flagship case studies for NoxFrame (replace with real client work anytime).
 */
export const PROJECTS = [
  {
    slug: "aether-acoustics",
    index: "01",
    title: "Aether Acoustics",
    category: "3D Configurator",
    year: "2026",
    client: "Aether Audio Labs",
    image: "assets/images/projects/aether-acoustics.webp",
    imageAlt: "Floating matte-black anodized aluminum and smoked-glass desktop audio rotary console with mint optical ring",
    summary:
      "Tactile WebGL hardware showcase and rotary control visualizer engineered for a flagship desktop spatial audio console launch.",
    outcomeBadge: "+41% Pre-Order Lift",
    tags: ["Three.js", "PBR Metal", "Audio UI"],
    role: "Lead 3D Web Engineer & Art Direction",
    timeline: "3 Weeks",
    metrics: [
      { value: "+41%", label: "Pre-order conversion lift" },
      { value: "2.4 MB", label: "Total GLB + texture payload" },
      { value: "60 fps", label: "Mid-tier laptop frame rate" },
    ],
    challenge:
      "Hardware enthusiasts needed to inspect knurled aluminum tolerances, smoked-glass layering, and illuminated dial feedback before committing to a $1,200 pre-order.",
    solution:
      "Built a custom brushed-anodized PBR lighting rig with DPR clamping, scroll-triggered angle sweeps, and zero-jank audio ring illumination synced directly to pointer velocity.",
    deliverables: ["Interactive hero configurator", "Conversion landing page", "Mobile fallback reel"],
    liveUrl: "#contact",
  },
  {
    slug: "veloce-ev",
    index: "02",
    title: "Veloce EV",
    category: "Automotive WebGL",
    year: "2026",
    client: "Veloce Mobility",
    image: "assets/images/projects/veloce-ev.webp",
    imageAlt: "Matte obsidian electric hypercar coupe with mint-cyan light blade inside a pitch-dark cyclorama studio",
    summary:
      "Pitch-obsidian digital showroom blending studio strip-light reflections, camera spline transitions, and instant spec exploration.",
    outcomeBadge: "60 fps Mobile",
    tags: ["GLSL", "Camera Spline", "HDRI"],
    role: "Creative Developer & Shader Engineer",
    timeline: "4 Weeks",
    metrics: [
      { value: "60 fps", label: "Desktop & flagship mobile" },
      { value: "3.9×", label: "Longer showroom session" },
      { value: "0.00", label: "Cumulative Layout Shift" },
    ],
    challenge:
      "Prior vendor prototypes exceeded 45 MB and stalled Safari mobile browsers before buyers ever reached the reservation CTA.",
    solution:
      "Replaced heavy post-processing passes with baked studio reflections, progressive poster handoff, and a single-pass Fresnel highlight shader matching the carbon bodywork.",
    deliverables: ["Scroll-linked showroom", "Trim & paint selector", "Reservation drawer"],
    liveUrl: "#contact",
  },
  {
    slug: "lumina-optics",
    index: "03",
    title: "Lumina Optics",
    category: "Scroll Narrative",
    year: "2026",
    client: "Lumina Spatial Inc.",
    image: "assets/images/projects/lumina-optics.webp",
    imageAlt: "Exploded five-element AR optical glass lens stack in brushed titanium rings with an emerald laser caustic",
    summary:
      "Keyframe-dense exploded optical lens reveal guiding technical buyers through precision AR coating layers as they scroll.",
    outcomeBadge: "3.4× Dwell Time",
    tags: ["Scroll Scrub", "Optical Glass", "Zero Dep"],
    role: "Full-Stack Frontend & Motion Systems",
    timeline: "2 Weeks",
    metrics: [
      { value: "3.4×", label: "Average time on page" },
      { value: "1.4 s", label: "First contentful paint" },
      { value: "+28%", label: "Qualified demo requests" },
    ],
    challenge:
      "Dense optical schematics bored executive decision-makers while stock renders failed to communicate proprietary multi-element alignment.",
    solution:
      "Paired a keyframe-dense MP4/WebM scroll-scrub sequence with crisp chapter annotations, hardware specs, and instant reverse scrubbing backed by a 36 KB poster image.",
    deliverables: ["Exploded hero video pipeline", "Narrative launch page", "Technical FAQ"],
    liveUrl: "#contact",
  },
  {
    slug: "kinetik-os",
    index: "04",
    title: "Kinetik Spatial OS",
    category: "Design System",
    year: "2026",
    client: "Kinetik Labs",
    image: "assets/images/projects/kinetik-os.webp",
    imageAlt: "Layered frosted obsidian glass planes arranged in isometric 3D depth with glowing wireframe waves",
    summary:
      "Modular zero-build visual system and shader-driven landing architecture designed for a next-generation spatial interface platform.",
    outcomeBadge: "0.9 s LCP",
    tags: ["Vanilla ES", "Design Tokens", "WCAG AA"],
    role: "Architecture & UI Engineering",
    timeline: "3 Weeks",
    metrics: [
      { value: "0.9 s", label: "Largest Contentful Paint" },
      { value: "99", label: "Accessibility audit score" },
      { value: "12 KB", label: "Core CSS token bundle" },
    ],
    challenge:
      "Marketing teams needed to publish product chapters rapidly without risking visual drift or dragging heavy JS frameworks onto the landing page.",
    solution:
      "Architected a data-driven ES module system with strict CSS custom property tokens, deep-linkable modal drawers, and accessible keyboard navigation throughout.",
    deliverables: ["Design token architecture", "Interactive landing system", "Documentation"],
    liveUrl: "#contact",
  },
];

export const PROJECT_CATEGORIES = [
  "All",
  ...Array.from(new Set(PROJECTS.map((project) => project.category))),
];
