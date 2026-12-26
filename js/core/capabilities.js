/**
 * Probe runtime graphics, motion, and network-saving capabilities.
 */
export function detectCapabilities() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile =
    window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 820;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(connection?.saveData);

  let webgl2 = false;
  try {
    const probe = document.createElement("canvas");
    webgl2 = Boolean(probe.getContext("webgl2", { failIfMajorPerformanceCaveat: false }));
  } catch {
    webgl2 = false;
  }

  return {
    reducedMotion,
    isMobile,
    saveData,
    webgl2,
    canRunVideoScrub: !reducedMotion && !saveData,
    canRun3D: webgl2 && !reducedMotion,
  };
}
