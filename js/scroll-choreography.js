import { DREAM_HOUSE } from "./data.js";
import { areaNumber, areaUnitLabel, getPrefs, onPrefsChange } from "./preferences.js";

/**
 * Commercial Scroll Choreography Engine (zero external libraries).
 * Powers:
 *  - Hairline top scroll progress bar
 *  - Floating chapter dock & active nav tracking
 *  - Split curtain & clip-path iris combine portal
 *  - Sticky horizontal lookbook scrub track (desktop)
 *  - Animated numeric manifesto counters (unit reactive)
 *  - Scroll-drawn masterplan timeline line
 *  - Subtle parallax glide inside chapter media frames
 *  - Day -> Golden Hour -> Blue Hour atmosphere scrubber
 */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function initScrollChoreography() {
  initTopProgressAndSpy();
  initCombinePortal();
  initHorizontalLookbook();
  initAnimatedCounters();
  initDayNightScrubber();
  initTimelineAndParallax();
}

function initTopProgressAndSpy() {
  const bar = document.getElementById("page-progress-bar");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const dockDots = Array.from(document.querySelectorAll(".chapter-dock-dot"));
  const sections = Array.from(document.querySelectorAll("main > section[id]"));

  const updateBar = () => {
    if (!bar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = clamp(window.scrollY / max);
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
  };

  window.addEventListener("scroll", updateBar, { passive: true });
  window.addEventListener("resize", updateBar, { passive: true });
  updateBar();

  if (!("IntersectionObserver" in window) || !sections.length) return;
  const setActive = (id) => {
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
    dockDots.forEach((d) => d.classList.toggle("is-active", d.dataset.target === id));
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    },
    { threshold: [0.15, 0.35, 0.6], rootMargin: "-20% 0px -35% 0px" }
  );
  sections.forEach((s) => io.observe(s));
}

function initCombinePortal() {
  const track = document.getElementById("combine-portal");
  if (!track) return;

  const leftPanel = track.querySelector(".portal-panel-left");
  const rightPanel = track.querySelector(".portal-panel-right");
  const aperture = track.querySelector(".portal-aperture");
  const img = track.querySelector(".portal-aperture img");
  const caption = track.querySelector(".portal-caption");
  const chips = Array.from(track.querySelectorAll(".portal-chip"));

  const update = () => {
    const reduce = getPrefs().motion === "reduced";
    const r = track.getBoundingClientRect();
    const span = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = reduce ? 0.6 : clamp(-r.top / span);

    // Phase 1 (0 → 0.55): Curtains part & aperture expands
    // Phase 2 (0.45 → 0.85): Glass spec chips slide inward & combine cleanly
    const part = clamp(p / 0.62);
    const easedPart = 1 - Math.pow(1 - part, 3);
    const combine = clamp((p - 0.36) / 0.42);
    const easedCombine = 1 - Math.pow(1 - combine, 3);

    leftPanel?.style.setProperty("--panel-tx", `${(-easedPart * 102).toFixed(2)}%`);
    rightPanel?.style.setProperty("--panel-tx", `${(easedPart * 102).toFixed(2)}%`);

    if (aperture) {
      const insetV = (1 - easedPart) * 28;
      const insetH = (1 - easedPart) * 34;
      const rad = (1 - easedPart) * 28;
      aperture.style.clipPath = `inset(${insetV.toFixed(2)}% ${insetH.toFixed(2)}% ${insetV.toFixed(2)}% ${insetH.toFixed(2)}% round ${rad.toFixed(1)}px)`;
    }
    if (img) {
      const sc = 1.18 - easedPart * 0.14;
      img.style.transform = `scale(${sc.toFixed(4)})`;
    }
    if (caption) {
      caption.style.opacity = easedCombine.toFixed(3);
      caption.style.transform = `translate3d(0, ${((1 - easedCombine) * 28).toFixed(1)}px, 0)`;
    }
    chips.forEach((chip, i) => {
      const offset = (i - 1) * (1 - easedCombine) * 70;
      chip.style.opacity = clamp((combine - i * 0.08) * 1.9).toFixed(3);
      chip.style.transform = `translate3d(${offset.toFixed(1)}px, ${((1 - easedCombine) * 26).toFixed(1)}px, 0)`;
    });
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  onPrefsChange(update);
  update();
}

function initHorizontalLookbook() {
  const track = document.getElementById("gallery-scroll-track");
  const rail = document.getElementById("gallery-grid");
  const counter = document.getElementById("gallery-progress-count");
  const fill = document.getElementById("gallery-progress-fill");
  if (!track || !rail) return;

  const isDesktop = () => window.matchMedia("(min-width: 901px)").matches;

  const update = () => {
    const reduce = getPrefs().motion === "reduced";
    if (!isDesktop() || reduce) {
      track.classList.remove("is-horiz-active");
      rail.style.transform = "";
      if (fill) fill.style.transform = "scaleX(1)";
      if (counter) counter.textContent = `01 — 0${DREAM_HOUSE.gallery.length}`;
      return;
    }

    track.classList.add("is-horiz-active");
    const r = track.getBoundingClientRect();
    const span = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = clamp(-r.top / span);
    const maxShift = Math.max(0, rail.scrollWidth - rail.parentElement.clientWidth + 48);
    const tx = -maxShift * p;
    rail.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
    if (fill) fill.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`;

    const activeStop = Math.min(
      DREAM_HOUSE.gallery.length,
      Math.max(1, Math.floor(p * DREAM_HOUSE.gallery.length) + 1)
    );
    if (counter) counter.textContent = `0${activeStop} / 0${DREAM_HOUSE.gallery.length}`;
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  onPrefsChange(update);
  // Defer once so layout widths exist after gallery.js injects items
  requestAnimationFrame(update);
}

function initAnimatedCounters() {
  const statsGrid = document.getElementById("stats-grid");
  if (!statsGrid) return;

  let animated = false;

  const formatStat = (stat, val, unit) => {
    if (stat.type === "area") {
      return `${val.toLocaleString("en-US")} <small>${areaUnitLabel(unit)}</small>`;
    }
    if (stat.pad) {
      return String(Math.round(val)).padStart(stat.pad, "0");
    }
    return `${Math.round(val)}${stat.suffix || ""}`;
  };

  const renderFinal = () => {
    const { unit } = getPrefs();
    statsGrid.querySelectorAll("[data-stat-idx]").forEach((el) => {
      const stat = DREAM_HOUSE.overview.stats[Number(el.dataset.statIdx)];
      const target = stat.type === "area" ? areaNumber(stat.value, unit) : stat.value;
      el.innerHTML = formatStat(stat, target, unit);
    });
  };

  const runCount = () => {
    if (animated) return;
    animated = true;
    const { unit, motion } = getPrefs();
    if (motion === "reduced") {
      renderFinal();
      return;
    }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const t = clamp((now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      statsGrid.querySelectorAll("[data-stat-idx]").forEach((el) => {
        const stat = DREAM_HOUSE.overview.stats[Number(el.dataset.statIdx)];
        const target = stat.type === "area" ? areaNumber(stat.value, unit) : stat.value;
        const from = stat.type === "area" ? Math.round(target * 0.4) : stat.value > 2000 ? 2020 : 0;
        const cur = Math.round(from + (target - from) * eased);
        el.innerHTML = formatStat(stat, cur, unit);
      });
      if (t < 1) requestAnimationFrame(step);
      else renderFinal();
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runCount();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(statsGrid);
  } else {
    renderFinal();
  }

  onPrefsChange(() => {
    if (animated) renderFinal();
  });
}

function initDayNightScrubber() {
  const slider = document.getElementById("daylight-slider");
  const duskImg = document.getElementById("daylight-dusk-img");
  const divider = document.getElementById("daylight-divider");
  const labelEl = document.getElementById("daylight-label");
  const timeEl = document.getElementById("daylight-time");
  const sunDot = document.getElementById("solar-arc-dot");
  const presets = Array.from(document.querySelectorAll("[data-light-preset]"));
  if (!slider || !duskImg) return;

  const apply = (val) => {
    const pct = clamp(val / 100) * 100;
    const t = pct / 100;
    // Crisp split-curtain Day ↔ Blue Hour comparison (zero double-exposure ghosting)
    duskImg.style.clipPath = `inset(0 0 0 ${(100 - pct).toFixed(2)}%)`;
    duskImg.style.opacity = "1";
    if (divider) {
      divider.style.left = `${(100 - pct).toFixed(2)}%`;
    }

    const phase = t < 0.25 ? "Daylight Ridge View" : t > 0.75 ? "Blue-Hour Pool Terrace" : "Day ↔ Dusk Compare";
    const hour = Math.round(8 + t * 11.5);
    const displayHour = hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`;
    if (labelEl) labelEl.textContent = phase;
    if (timeEl) timeEl.textContent = displayHour;

    if (sunDot) {
      const angle = Math.PI * (1 - t);
      const cx = 100 + Math.cos(angle) * 78;
      const cy = 62 - Math.sin(angle) * 46;
      sunDot.setAttribute("cx", cx.toFixed(1));
      sunDot.setAttribute("cy", cy.toFixed(1));
      sunDot.setAttribute("fill", t > 0.65 ? "#a4d1e8" : "#e8b473");
    }

    presets.forEach((btn) => {
      const pv = Number(btn.dataset.lightPreset);
      btn.classList.toggle("is-active", Math.abs(pv - val) < 18);
    });
  };

  slider.addEventListener("input", () => apply(Number(slider.value)));
  presets.forEach((btn) => {
    btn.addEventListener("click", () => {
      const pv = Number(btn.dataset.lightPreset);
      slider.value = String(pv);
      apply(pv);
    });
  });

  apply(Number(slider.value));
}

function initTimelineAndParallax() {
  const timeline = document.getElementById("roadmap-timeline");
  const mediaImgs = Array.from(document.querySelectorAll(".spread-media img"));

  const update = () => {
    const reduce = getPrefs().motion === "reduced";
    const vh = window.innerHeight || 800;

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = reduce ? 0.75 : clamp((vh * 0.8 - r.top) / Math.max(1, vh * 0.55));
      timeline.style.setProperty("--timeline-p", p.toFixed(3));
    }

    if (!reduce && getPrefs().motion !== "subtle") {
      mediaImgs.forEach((img) => {
        const rect = img.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        img.style.setProperty("--media-py", `${(progress * -22).toFixed(1)}px`);
      });
    } else {
      mediaImgs.forEach((img) => img.style.setProperty("--media-py", "0px"));
    }
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  onPrefsChange(update);
  update();
}
