/**
 * NoxFrame runtime configuration.
 * Switch heroMode between 'hybrid', '3d', 'video', and 'static' at any time.
 */
export const CONFIG = {
  // 'hybrid' = scroll-scrubbed Kling video (when present) + live Three.js particles/parallax,
  // or full procedural 3D optical core when video is unavailable.
  heroMode: "hybrid",
  heroModelPath: "./assets/3d/hero-centerpiece.glb",
  heroHdriPath: "./assets/3d/hdri/studio-small.hdr",
  dracoDecoderPath: "./assets/3d/decoders/draco/",
  heroVideoSources: [
    { src: "./assets/video/hero-scroll.webm", type: "video/webm" },
    { src: "./assets/video/hero-scroll.mp4", type: "video/mp4" },
  ],
  heroPoster: "./assets/video/hero-poster.webp",
  maxDpr: 2,
  mobileMaxDpr: 1.5,
  scrollDamping: 0.085,
  videoSeekEpsilon: 0.016,
  // Set your Formspree / Web3Forms / Worker POST endpoint here before launch.
  // When empty, form validates & shows a local preview confirmation + mailto fallback.
  formEndpoint: "",
  contactEmail: "hello@noxframe.studio",
  debug: false,
};
