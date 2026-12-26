import { CONFIG } from "../config.js";

/**
 * Scroll-scrubbed hero video controller with keyframe-safe currentTime updates.
 * Automatically reports readiness so hybrid mode can fall back cleanly to 3D / poster.
 */
export async function initHeroVideo({ videoEl, capabilities }) {
  if (!videoEl || !capabilities.canRunVideoScrub) {
    return { available: false, seek: () => {}, setActive: () => {}, destroy: () => {} };
  }

  // Probe available video sources so missing files never emit 404 console spam
  const validSources = [];
  for (const src of CONFIG.heroVideoSources) {
    try {
      const res = await fetch(src.src, { method: "HEAD" });
      if (res.ok) validSources.push(src);
    } catch {
      // ignore unreachable source
    }
  }

  if (!validSources.length) {
    return { available: false, seek: () => {}, setActive: () => {}, destroy: () => {} };
  }

  videoEl.innerHTML = validSources
    .map((s) => `<source src="${s.src}" type="${s.type}" />`)
    .join("");
  videoEl.hidden = false;
  videoEl.load();

  let ready = false;
  let duration = 0;
  let lastSeekTime = -1;
  let active = true;

  const markReady = () => {
    if (videoEl.readyState >= 2 && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      ready = true;
      duration = videoEl.duration;
      if (active) videoEl.classList.add("is-ready");
    }
  };

  videoEl.addEventListener("loadedmetadata", markReady);
  videoEl.addEventListener("canplay", markReady);
  videoEl.addEventListener("loadeddata", markReady);
  markReady();

  return {
    available: true,
    isReady: () => ready,
    seek(progress) {
      if (!active || !ready || videoEl.readyState < 2 || duration <= 0) return;
      const targetTime = Math.min(duration - 0.02, Math.max(0, progress * duration));
      if (Math.abs(targetTime - lastSeekTime) < CONFIG.videoSeekEpsilon) return;
      if (videoEl.seeking) return;
      lastSeekTime = targetTime;
      try {
        videoEl.currentTime = targetTime;
      } catch {
        // Ignore transient seek errors during initial decode
      }
    },
    setActive(nextActive) {
      active = nextActive;
      videoEl.classList.toggle("is-ready", nextActive && ready);
    },
    destroy() {
      videoEl.removeEventListener("loadedmetadata", markReady);
      videoEl.removeEventListener("canplay", markReady);
      videoEl.removeEventListener("loadeddata", markReady);
      videoEl.pause();
      videoEl.removeAttribute("src");
    },
  };
}
