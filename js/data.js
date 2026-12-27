/**
 * My Dream House — Commercial Flagship Residence Reveal Data.
 */
export const DREAM_HOUSE = {
  name: "My Dream House",
  owner: "Willy Jr. Carnasa Gailo",
  tagline: "Architectural Future Residence",
  socials: [
    { label: "GitHub", href: "https://github.com/willygailo" },
    {
      label: "Facebook",
      href: "https://web.facebook.com/https.willy.jr.carnasa.gailo2026.2027",
    },
  ],
  overview: {
    stats: [
      { value: "1,850", label: "Planned square feet — pure utility, zero waste" },
      { value: "06", label: "Connected spaces along one continuous axis" },
      { value: "180°", label: "Alpine lake & evergreen ridge panorama" },
      { value: "2027+", label: "Long-term architectural build vision" },
    ],
  },
  spaces: [
    {
      chapter: "Chapter 01",
      title: "The Cantilevered Silhouette",
      copy: "Anchored deep into mossy granite and wrapped in vertical charred cedar, the upper volume extends quietly over the pines—bold engineering that refuses to fight the landscape.",
      tags: ["Charred Cedar", "Cantilever Slab", "Black Steel"],
      image: "assets/images/scenes/01-exterior.webp",
      alt: "Cantilevered dark cedar and fieldstone dream house perched above evergreen trees overlooking an alpine lake",
    },
    {
      chapter: "Chapter 02",
      title: "The Double-Height Stone Hearth",
      copy: "A towering hand-laid fieldstone chimney anchors the living volume. Wide-plank white oak, amber blown-glass pendants, and uninterrupted west glazing turn dusk into daily theater.",
      tags: ["Fieldstone Hearth", "White Oak", "Amber Glass"],
      image: "assets/images/scenes/03-living.webp",
      alt: "Double-height living room with tall stone fireplace, ivory sofa, and lakefront windows",
    },
    {
      chapter: "Chapter 03",
      title: "The Horizon Water Edge",
      copy: "Step through full-height linen curtains onto weathered cedar decking beside a mirror-calm heated infinity edge—where morning mist and twilight skies reflect straight into the bedroom.",
      tags: ["Infinity Edge", "Cedar Deck", "Sheer Linen"],
      image: "assets/images/scenes/06-pool.webp",
      alt: "View between sheer linen curtains onto a heated infinity pool overlooking a misty mountain lake",
    },
  ],
  swatches: [
    { name: "Charred Cedar", hex: "#1C1A17", note: "Shou Sugi Ban vertical cladding — weather-hardened, deep matte texture." },
    { name: "Fieldstone", hex: "#69625A", note: "Hand-laid warm gray masonry grounding the foundation & central hearth." },
    { name: "Limewash", hex: "#F4EFE6", note: "Soft mineral plaster walls catching shifting golden-hour light without glare." },
    { name: "White Oak", hex: "#8F5E34", note: "Radiant wide-plank flooring & warm ceiling soffits bringing natural calm." },
    { name: "Alpine Pine", hex: "#2F4536", note: "Living evergreen canopy framing every glass elevation year-round." },
  ],
  materials: [
    {
      group: "Structure & Envelope",
      items: [
        "Vertical charred cedar exterior siding",
        "Hand-laid warm gray fieldstone core",
        "Slim matte-black steel window mullions",
        "Triple-pane floor-to-ceiling glazing",
        "Weathered natural cedar ridge deck",
      ],
    },
    {
      group: "Light & Interior Craft",
      items: [
        "Amber blown-glass globe pendants",
        "Brushed brass kitchen dome fixtures",
        "Soft sand-beige limewash plaster",
        "Floor-to-ceiling ivory sheer linen",
        "Recessed warm architectural soffit lighting",
      ],
    },
    {
      group: "Spaces Built to Stay",
      items: [
        "Honed Calacatta marble waterfall island",
        "Smoked-oak full-height kitchen cabinetry",
        "Wood-burning central stone hearth",
        "Heated infinity edge over the ridge",
        "Quiet studio desk overlooking the pines",
      ],
    },
  ],
  gallery: [
    { src: "assets/images/scenes/01-exterior.webp", caption: "01 · Ridge Approach — First Elevation", wide: true },
    { src: "assets/images/scenes/02-entry.webp", caption: "02 · Steel & Fieldstone Entry" },
    { src: "assets/images/scenes/03-living.webp", caption: "03 · Double-Height Hearth Room" },
    { src: "assets/images/scenes/04-kitchen.webp", caption: "04 · Smoked-Oak & Marble Kitchen", wide: true },
    { src: "assets/images/scenes/05-bedroom.webp", caption: "05 · Limewash Primary Suite" },
    { src: "assets/images/scenes/06-pool.webp", caption: "06 · Curtain Threshold & Water Edge" },
    { src: "assets/images/scenes/07-dusk.webp", caption: "07 · Blue-Hour Deck & Facade", wide: true },
    { src: "assets/images/scenes/08-detail.webp", caption: "08 · Hearth & White-Oak Lounge" },
  ],
  rituals: [
    {
      time: "06:30 AM · Morning",
      title: "Mist lifting off the lake",
      copy: "Natural light filters through sheer bedroom linen, warm white oak underfoot, quiet coffee overlooking the pines before the day begins.",
    },
    {
      time: "02:00 PM · Focus",
      title: "Stillness built for deep work",
      copy: "Hours of uninterrupted building beside floor-to-ceiling glass while sunlight drifts slowly across the marble island.",
    },
    {
      time: "07:30 PM · Evening",
      title: "Firelight and twilight glass",
      copy: "Cedar burning in the stone hearth, warm brass lighting glowing from every window, mirrored cleanly across the evening water.",
    },
  ],
  roadmap: [
    { step: "Phase 01", title: "Vision & Moodboard", note: "Silhouette, material palette & architectural identity", status: "Complete" },
    { step: "Phase 02", title: "Room Look-Dev", note: "8 cohesive twilight renders across every space", status: "Complete" },
    { step: "Phase 03", title: "Digital Reveal", note: "Commercial showcase website & room walkthrough", status: "Live" },
    { step: "Phase 04", title: "Land & Construction", note: "Turning the blueprint into real stone, oak & steel", status: "Future Build" },
  ],
  starterWishlist: [
    { id: "w1", text: "Built-in window reading nook facing the pines", done: false },
    { id: "w2", text: "Minimalist studio desk behind smoked-oak doors", done: false },
    { id: "w3", text: "Warm cedar outdoor shower beside the stone wall", done: false },
    { id: "w4", text: "Covered terrace corner for morning pour-over coffee", done: true },
    { id: "w5", text: "Soft indirect LED light tucked under kitchen cabinets", done: true },
  ],
};
