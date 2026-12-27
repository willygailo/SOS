/**
 * scroll-world flight path config (Architecture A — Continuous Forward Take).
 * Drop encoded GOP-8 clips at assets/video/world/leg_0.mp4 ... leg_5.mp4
 * and hero-flight.js upgrades seamlessly from still previz to video scrub.
 */
export const WORLD_CONFIG = {
  enableVideoProbes: false, // Set true once GOP-8 clips are encoded into assets/video/world/
  crossfade: 0.14,
  scenes: [
    {
      id: "exterior",
      label: "Approach",
      still: "assets/images/scenes/01-exterior.webp",
      clip: "assets/video/world/leg_0.mp4",
      scroll: 1.0,
      linger: 0.4,
      move: { scaleFrom: 1.02, scaleTo: 1.13, xFrom: 0, xTo: -1.5, yFrom: 0, yTo: -1.2 },
    },
    {
      id: "living",
      label: "Living room",
      still: "assets/images/scenes/02-entry.webp",
      clip: "assets/video/world/leg_1.mp4",
      scroll: 0.85,
      linger: 0.35,
      move: { scaleFrom: 1.03, scaleTo: 1.14, xFrom: 0, xTo: 0, yFrom: 1, yTo: -1 },
    },
    {
      id: "kitchen",
      label: "Kitchen",
      still: "assets/images/scenes/04-kitchen.webp",
      clip: "assets/video/world/leg_2.mp4",
      scroll: 0.8,
      linger: 0.35,
      move: { scaleFrom: 1.03, scaleTo: 1.12, xFrom: -1.4, xTo: 1.2, yFrom: 0, yTo: 0 },
    },
    {
      id: "bedroom",
      label: "Bedroom",
      still: "assets/images/scenes/05-bedroom.webp",
      clip: "assets/video/world/leg_3.mp4",
      scroll: 0.85,
      linger: 0.4,
      move: { scaleFrom: 1.02, scaleTo: 1.13, xFrom: 0, xTo: 0.8, yFrom: 0.6, yTo: -0.8 },
    },
    {
      id: "pool",
      label: "Pool deck",
      still: "assets/images/scenes/06-pool.webp",
      clip: "assets/video/world/leg_4.mp4",
      scroll: 0.85,
      linger: 0.35,
      move: { scaleFrom: 1.03, scaleTo: 1.14, xFrom: 0, xTo: 0, yFrom: 0, yTo: -1.5 },
    },
    {
      id: "dusk",
      label: "Dusk view",
      still: "assets/images/scenes/07-dusk.webp",
      clip: "assets/video/world/leg_5.mp4",
      scroll: 0.9,
      linger: 0.45,
      move: { scaleFrom: 1.12, scaleTo: 1.02, xFrom: 1.0, xTo: -0.8, yFrom: -0.6, yTo: 0.6 },
    },
  ],
};
