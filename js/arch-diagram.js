import { DREAM_HOUSE } from "./data.js";
import { formatArea, getPrefs, onPrefsChange } from "./preferences.js";

/**
 * Interactive 3D Exploded Isometric House Architecture Diagram.
 * Pure HTML + CSS `preserve-3d` + crisp inline SVG architectural floorplans.
 * Supports: scroll-driven explode/recombine, manual orbit drag, layer focus, X-Ray wireframe.
 */
function svgFoundation() {
  return `
    <svg class="slab-svg" viewBox="0 0 340 220" fill="none" aria-hidden="true">
      <defs>
        <pattern id="grid-fnd" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" stroke="rgba(246,241,232,0.08)" stroke-width="0.6"/>
        </pattern>
      </defs>
      <rect x="6" y="6" width="328" height="208" rx="6" fill="url(#grid-fnd)" stroke="rgba(201,153,104,0.35)" stroke-width="1"/>
      <!-- Ridge topographic contours -->
      <path d="M10 176 Q95 148 180 164 T330 144" stroke="rgba(201,153,104,0.22)" stroke-width="1" stroke-dasharray="4 4"/>
      <path d="M10 194 Q110 170 210 184 T330 168" stroke="rgba(201,153,104,0.18)" stroke-width="1" stroke-dasharray="4 4"/>
      <path d="M10 40 Q120 18 240 36 T330 22" stroke="rgba(164,209,176,0.22)" stroke-width="1"/>
      <!-- Perimeter stem wall & drainage -->
      <rect x="34" y="34" width="256" height="148" rx="2" fill="rgba(105,98,90,0.38)" stroke="#c99968" stroke-width="1.6"/>
      <rect x="44" y="44" width="236" height="128" stroke="rgba(246,241,232,0.25)" stroke-width="0.8" stroke-dasharray="3 3"/>
      <!-- Geothermal radiant loop -->
      <path d="M62 72 H198 V90 H62 V108 H198 V126 H62 V144 H198" stroke="rgba(201,153,104,0.5)" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Rainwater cistern -->
      <rect x="218" y="62" width="46" height="62" rx="4" fill="rgba(47,69,54,0.55)" stroke="#a4d1b0" stroke-width="1.2"/>
      <text x="241" y="96" fill="#edf4ee" font-size="7.5" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="0.08em">CISTERN</text>
      <!-- Granite anchor piers -->
      <rect x="30" y="30" width="12" height="12" fill="#d6c6b0"/>
      <rect x="156" y="30" width="12" height="12" fill="#d6c6b0"/>
      <rect x="282" y="30" width="12" height="12" fill="#d6c6b0"/>
      <rect x="30" y="174" width="12" height="12" fill="#d6c6b0"/>
      <rect x="156" y="174" width="12" height="12" fill="#d6c6b0"/>
      <rect x="282" y="174" width="12" height="12" fill="#d6c6b0"/>
      <rect x="108" y="92" width="38" height="32" fill="rgba(246,241,232,0.16)" stroke="#f6f1e8" stroke-width="1.2"/>
      <text x="127" y="111" fill="#f6f1e8" font-size="6.8" text-anchor="middle" font-family="Inter,sans-serif">CORE</text>
    </svg>`;
}

function svgGroundFloor() {
  return `
    <svg class="slab-svg" viewBox="0 0 340 220" fill="none" aria-hidden="true">
      <!-- Outer cedar deck -->
      <rect x="16" y="142" width="308" height="62" rx="3" fill="rgba(143,94,52,0.34)" stroke="rgba(201,153,104,0.55)" stroke-width="1"/>
      <path d="M16 154 H324 M16 166 H324 M16 178 H324 M16 190 H324" stroke="rgba(246,241,232,0.12)" stroke-width="0.6"/>
      <!-- Infinity pool basin -->
      <rect x="174" y="150" width="140" height="46" rx="2" fill="rgba(45,108,122,0.68)" stroke="#9be0e8" stroke-width="1.3"/>
      <path d="M186 165 H302 M198 179 H288" stroke="rgba(255,255,255,0.4)" stroke-width="1" stroke-linecap="round"/>
      <text x="244" y="176" fill="#e6fbff" font-size="7" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="0.1em">INFINITY EDGE</text>
      <!-- Main ground house envelope -->
      <rect x="34" y="28" width="256" height="114" fill="rgba(244,239,230,0.92)" stroke="#1c1a17" stroke-width="2.2"/>
      <!-- Interior zoning -->
      <line x1="112" y1="28" x2="112" y2="142" stroke="#1c1a17" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="210" y1="28" x2="210" y2="142" stroke="#1c1a17" stroke-width="1.2"/>
      <!-- Entry steel door & stair -->
      <rect x="34" y="54" width="18" height="24" fill="#1c1a17"/>
      <path d="M62 42 H98 V50 H62 V58 H98 V66 H62 V74 H98" stroke="#69625a" stroke-width="1"/>
      <text x="74" y="114" fill="#1c1a17" font-size="7.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">ENTRY</text>
      <!-- Fieldstone hearth core -->
      <rect x="118" y="42" width="26" height="38" rx="1" fill="#69625a" stroke="#1c1a17" stroke-width="1.4"/>
      <circle cx="131" cy="61" r="5" fill="#e89a4e"/>
      <!-- Living sofa -->
      <rect x="148" y="88" width="46" height="16" rx="2" fill="#d9cfc0" stroke="#8f5e34" stroke-width="0.9"/>
      <rect x="154" y="64" width="32" height="14" rx="2" fill="rgba(143,94,52,0.22)" stroke="#8f5e34" stroke-width="0.8"/>
      <text x="162" y="128" fill="#1c1a17" font-size="7.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">GREAT ROOM</text>
      <!-- Kitchen waterfall island -->
      <rect x="228" y="42" width="48" height="16" fill="#3a332d"/>
      <rect x="226" y="76" width="48" height="22" rx="1" fill="#faf7f2" stroke="#69625a" stroke-width="1.2"/>
      <line x1="238" y1="81" x2="262" y2="81" stroke="#c99968" stroke-width="0.8"/>
      <text x="250" y="128" fill="#1c1a17" font-size="7.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">KITCHEN</text>
      <!-- West floor-to-ceiling glazing line -->
      <line x1="112" y1="142" x2="290" y2="142" stroke="#4593a6" stroke-width="3.2"/>
    </svg>`;
}

function svgUpperFloor() {
  return `
    <svg class="slab-svg" viewBox="0 0 340 220" fill="none" aria-hidden="true">
      <!-- Cantilevered volume extending right past lower edge -->
      <rect x="52" y="34" width="268" height="106" fill="rgba(252,249,244,0.88)" stroke="#1c1a17" stroke-width="2"/>
      <!-- Cantilever dashed highlight zone -->
      <rect x="288" y="34" width="32" height="106" fill="rgba(201,153,104,0.2)" stroke="#c99968" stroke-width="1.2" stroke-dasharray="3 3"/>
      <!-- Glass balcony rail -->
      <rect x="52" y="140" width="268" height="20" fill="rgba(164,209,176,0.14)" stroke="#9be0e8" stroke-width="1.1"/>
      <text x="186" y="153" fill="#4593a6" font-size="6.8" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="0.12em">CANTILEVERED VIEW BALCONY</text>
      <!-- Double-height hearth atrium void -->
      <rect x="116" y="42" width="76" height="60" fill="rgba(21,19,16,0.16)" stroke="#69625a" stroke-width="1" stroke-dasharray="4 3"/>
      <line x1="116" y1="42" x2="192" y2="102" stroke="rgba(105,98,90,0.4)" stroke-width="0.9"/>
      <line x1="192" y1="42" x2="116" y2="102" stroke="rgba(105,98,90,0.4)" stroke-width="0.9"/>
      <text x="154" y="116" fill="#655e56" font-size="6.5" text-anchor="middle" font-family="Inter,sans-serif">ATRIUM VOID</text>
      <!-- Deep-work studio -->
      <rect x="64" y="48" width="36" height="14" rx="1" fill="#8f5e34"/>
      <text x="82" y="96" fill="#1c1a17" font-size="7.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">STUDIO</text>
      <!-- Primary Suite -->
      <rect x="218" y="48" width="52" height="58" rx="3" fill="#e6dccd" stroke="#8f5e34" stroke-width="1.1"/>
      <rect x="222" y="52" width="20" height="12" rx="1" fill="#faf7f2"/>
      <rect x="246" y="52" width="20" height="12" rx="1" fill="#faf7f2"/>
      <text x="244" y="124" fill="#1c1a17" font-size="7.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">PRIMARY SUITE</text>
      <!-- Sheer linen curtain glass edge -->
      <line x1="202" y1="140" x2="320" y2="140" stroke="#c99968" stroke-width="2.5"/>
    </svg>`;
}

function svgRoof() {
  return `
    <svg class="slab-svg" viewBox="0 0 340 220" fill="none" aria-hidden="true">
      <rect x="24" y="20" width="304" height="148" rx="3" fill="#1f1d1a" stroke="#c99968" stroke-width="1.6"/>
      <!-- Standing-seam metal ribs -->
      <path d="M52 20V168 M80 20V168 M108 20V168 M136 20V168 M164 20V168 M192 20V168 M220 20V168 M248 20V168 M276 20V168 M304 20V168" stroke="rgba(246,241,232,0.12)" stroke-width="1"/>
      <!-- Flush solar panel array -->
      <g>
        <rect x="200" y="34" width="110" height="54" rx="2" fill="rgba(47,69,54,0.65)" stroke="#a4d1b0" stroke-width="1.2"/>
        <path d="M227 34V88 M255 34V88 M282 34V88 M200 61H310" stroke="rgba(164,209,176,0.45)" stroke-width="0.9"/>
        <text x="255" y="103" fill="#a4d1b0" font-size="6.8" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="0.1em">8.4 kW FLUSH SOLAR</text>
      </g>
      <!-- Triple-pane skylight aperture -->
      <rect x="108" y="42" width="76" height="54" rx="2" fill="rgba(155,224,232,0.22)" stroke="#f6f1e8" stroke-width="1.4"/>
      <line x1="108" y1="69" x2="184" y2="69" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>
      <text x="146" y="110" fill="#f6f1e8" font-size="6.8" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="0.08em">SKYLIGHT</text>
      <!-- Chimney flue cap -->
      <rect x="116" y="118" width="22" height="22" fill="#69625a" stroke="#c99968" stroke-width="1.2"/>
      <!-- Eave label -->
      <text x="64" y="154" fill="rgba(201,153,104,0.85)" font-size="6.8" font-family="Inter,sans-serif" letter-spacing="0.12em">1.4m CEDAR OVERHANG</text>
    </svg>`;
}

const LAYER_SVGS = {
  foundation: svgFoundation,
  ground: svgGroundFloor,
  upper: svgUpperFloor,
  roof: svgRoof,
};

export function initArchDiagram() {
  const section = document.getElementById("architecture-3d");
  const track = document.getElementById("arch-3d-track");
  const scene = document.getElementById("arch-scene");
  const stack = document.getElementById("arch-stack");
  const inspector = document.getElementById("arch-inspector");
  const scheduleBody = document.getElementById("room-schedule-body");
  const explodeSlider = document.getElementById("arch-explode-slider");
  const explodeVal = document.getElementById("arch-explode-val");
  const stageHint = document.getElementById("arch-stage-hint");
  if (!section || !track || !scene || !stack || !inspector) return;

  const layers = DREAM_HOUSE.architectureLayers;
  let mode = "scroll"; // "scroll" | "assembled" | "exploded" | "xray" | "manual"
  let activeLayerId = "all"; // "all" | layer.id
  let manualExplode = 0.72;
  let scrollExplode = 0;
  let currentExplode = 0;
  let targetRotX = 56;
  let targetRotZ = -36;
  let curRotX = 56;
  let curRotZ = -36;
  let isDragging = false;
  let hasOrbited = false;
  let startX = 0;
  let startY = 0;
  let rafId = null;

  // Render 3D layers inside stack
  stack.innerHTML =
    `<div class="arch-guides" aria-hidden="true">
      <span class="arch-guide g-nw"></span>
      <span class="arch-guide g-ne"></span>
      <span class="arch-guide g-sw"></span>
      <span class="arch-guide g-se"></span>
    </div>` +
    layers
      .map(
        (layer, idx) => `
      <div
        class="arch-slab arch-slab--${layer.id}"
        data-layer="${layer.id}"
        data-idx="${idx}"
        role="button"
        tabindex="0"
        aria-label="${layer.code} ${layer.name} — click to inspect"
      >
        <div class="slab-face slab-top">
          ${LAYER_SVGS[layer.id]?.() || ""}
        </div>
        <div class="slab-face slab-side slab-front"></div>
        <div class="slab-face slab-side slab-back"></div>
        <div class="slab-face slab-side slab-left"></div>
        <div class="slab-face slab-side slab-right"></div>
        <span class="slab-tag" aria-hidden="true">
          <strong>${layer.code}</strong> ${layer.shortName}
        </span>
      </div>`
      )
      .join("");

  const slabEls = Array.from(stack.querySelectorAll(".arch-slab"));

  // Build focus buttons
  const focusBar = document.getElementById("arch-layer-tabs");
  if (focusBar) {
    focusBar.innerHTML = [
      { id: "all", label: "All Layers" },
      ...layers.map((l) => ({ id: l.id, label: `${l.code} ${l.shortName}` })),
    ]
      .map(
        (item) =>
          `<button type="button" class="arch-chip${item.id === "all" ? " is-active" : ""}" data-focus-layer="${item.id}" aria-pressed="${item.id === "all"}">${item.label}</button>`
      )
      .join("");
  }

  const renderInspector = () => {
    const { unit } = getPrefs();
    if (activeLayerId === "all") {
      const total = DREAM_HOUSE.overview.totalSqft;
      inspector.innerHTML = `
        <div class="insp-eyebrow">Full Tectonic Assembly · 4 Structural Layers</div>
        <h3 class="insp-title">Exploded House Anatomy</h3>
        <p class="insp-copy">Scroll to peel apart the roof solar canopy, cantilevered suite, stone hearth living core, and granite foundation piers—or click any layer to inspect dimensions and materials.</p>
        <div class="insp-metrics">
          <div><span class="insp-k">Living Area</span><strong>${formatArea(total, unit)}</strong></div>
          <div><span class="insp-k">Elevation Span</span><strong>-0.8m → +7.6m</strong></div>
          <div><span class="insp-k">Energy Target</span><strong>8.4 kW Flush Solar</strong></div>
        </div>
        <div class="insp-tags">
          <span class="spec-pill">Drag to orbit 3D</span>
          <span class="spec-pill">Click L01–L04</span>
        </div>`;
      return;
    }

    const layer = layers.find((l) => l.id === activeLayerId) || layers[1];
    inspector.innerHTML = `
      <div class="insp-eyebrow">${layer.code} · Elevation ${layer.elevation}</div>
      <h3 class="insp-title">${layer.name}</h3>
      <p class="insp-copy">${layer.summary}</p>
      <div class="insp-metrics">
        <div><span class="insp-k">Zone Area</span><strong>${formatArea(layer.sqft, unit)}</strong></div>
        ${layer.specs
          .slice(0, 2)
          .map((s) => `<div><span class="insp-k">${s.k}</span><strong>${s.v}</strong></div>`)
          .join("")}
      </div>
      <div class="insp-thumb-row">
        <img src="${layer.image}" alt="${layer.name} visual reference" loading="lazy" />
        <div class="insp-tags">
          ${layer.materials.map((m) => `<span class="spec-pill">${m}</span>`).join("")}
        </div>
      </div>`;
  };

  const renderRoomSchedule = () => {
    if (!scheduleBody) return;
    const { unit } = getPrefs();
    const maxSqft = Math.max(...DREAM_HOUSE.roomSchedule.map((r) => r.sqft));
    scheduleBody.innerHTML = DREAM_HOUSE.roomSchedule
      .map(
        (r) => `
      <div class="schedule-row">
        <div class="schedule-meta">
          <span class="schedule-lvl">${r.level}</span>
          <strong>${r.zone}</strong>
          <span class="schedule-note">${r.note}</span>
        </div>
        <div class="schedule-bar-wrap">
          <span class="schedule-bar" style="width:${Math.round((r.sqft / maxSqft) * 100)}%"></span>
        </div>
        <span class="schedule-area">${formatArea(r.sqft, unit)}</span>
      </div>`
      )
      .join("");
  };

  const syncLayerStates = () => {
    slabEls.forEach((el) => {
      const id = el.dataset.layer;
      el.classList.toggle("is-selected", activeLayerId === id);
      el.classList.toggle("is-dimmed", activeLayerId !== "all" && activeLayerId !== id);
    });
    focusBar?.querySelectorAll("[data-focus-layer]").forEach((btn) => {
      const active = btn.dataset.focusLayer === activeLayerId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderInspector();
  };

  const syncModeButtons = () => {
    section.querySelectorAll("[data-arch-mode]").forEach((btn) => {
      const active = btn.dataset.archMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    section.classList.toggle("is-xray", mode === "xray");
  };

  const getTargetExplode = () => {
    if (mode === "assembled") return 0;
    if (mode === "exploded") return 1;
    if (mode === "manual") return manualExplode;
    if (mode === "xray") return Math.max(0.65, manualExplode);
    return scrollExplode;
  };

  const paintScene = () => {
    const prefs = getPrefs();
    const t = currentExplode;

    scene.style.setProperty("--arch-rx", `${curRotX.toFixed(2)}deg`);
    scene.style.setProperty("--arch-rz", `${curRotZ.toFixed(2)}deg`);
    scene.style.setProperty("--explode-t", t.toFixed(3));

    if (explodeVal) {
      explodeVal.textContent = `${Math.round(t * 100)}%`;
    }
    if (explodeSlider && document.activeElement !== explodeSlider) {
      explodeSlider.value = String(Math.round(t * 100));
    }

    layers.forEach((layer, idx) => {
      const el = slabEls[idx];
      if (!el) return;
      const z = layer.zBase + (layer.zExplode - layer.zBase) * t;
      const focusLift = activeLayerId === layer.id ? 26 : 0;
      const focusScale = activeLayerId === layer.id ? 1.03 : 1;
      el.style.transform = `translate3d(0, 0, ${(z + focusLift).toFixed(1)}px) scale(${focusScale})`;
      el.style.setProperty("--slab-z", `${(z + focusLift).toFixed(1)}px`);
    });

    if (stageHint && prefs.motion !== "reduced") {
      stageHint.textContent =
        mode === "scroll"
          ? t < 0.12
            ? "Assembled view — keep scrolling to peel layers apart"
            : t > 0.72
              ? "Fully exploded — drag to orbit or select a layer"
              : `Separating layers · ${Math.round(t * 100)}%`
          : `Mode: ${mode.toUpperCase()} — drag to orbit 3D`;
    }
  };

  const tick = () => {
    const prefs = getPrefs();
    const reduce = prefs.motion === "reduced";
    const desired = getTargetExplode();
    const lerp = reduce ? 1 : 0.12;

    currentExplode += (desired - currentExplode) * lerp;
    curRotX += (targetRotX - curRotX) * lerp;
    curRotZ += (targetRotZ - curRotZ) * lerp;

    paintScene();

    if (
      Math.abs(desired - currentExplode) > 0.002 ||
      Math.abs(targetRotX - curRotX) > 0.05 ||
      Math.abs(targetRotZ - curRotZ) > 0.05
    ) {
      rafId = requestAnimationFrame(tick);
    } else {
      currentExplode = desired;
      curRotX = targetRotX;
      curRotZ = targetRotZ;
      paintScene();
      rafId = null;
    }
  };

  const schedule = () => {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  const updateScrollProgress = () => {
    const r = track.getBoundingClientRect();
    const span = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -r.top / span));
    // Smooth curve: 0→0.2 assembled, 0.2→0.62 explode, 0.62→0.85 hold, 0.85→1.0 gentle recombine
    let exp = 0;
    if (p < 0.15) {
      exp = p / 0.15 * 0.1;
    } else if (p < 0.62) {
      exp = 0.1 + ((p - 0.15) / 0.47) * 0.9;
    } else if (p < 0.86) {
      exp = 1;
    } else {
      exp = 1 - ((p - 0.86) / 0.14) * 0.45;
    }
    scrollExplode = Math.min(1, Math.max(0, exp));

    if (!hasOrbited && mode === "scroll" && getPrefs().motion !== "reduced") {
      targetRotZ = -36 + Math.sin(p * Math.PI) * 18;
      targetRotX = 58 - Math.sin(p * Math.PI) * 8;
    }
    schedule();
  };

  // Pointer orbit controls
  const stageEl = document.getElementById("arch-viewport");
  if (stageEl) {
    stageEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      isDragging = true;
      hasOrbited = true;
      startX = e.clientX;
      startY = e.clientY;
      stageEl.setPointerCapture?.(e.pointerId);
      stageEl.classList.add("is-dragging");
    });

    stageEl.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      targetRotZ = Math.max(-95, Math.min(35, targetRotZ + dx * 0.45));
      targetRotX = Math.max(22, Math.min(76, targetRotX - dy * 0.4));
      schedule();
    });

    const endDrag = () => {
      isDragging = false;
      stageEl.classList.remove("is-dragging");
    };
    stageEl.addEventListener("pointerup", endDrag);
    stageEl.addEventListener("pointercancel", endDrag);
  }

  // Click / keyboard slab selection
  slabEls.forEach((el) => {
    const select = () => {
      const id = el.dataset.layer;
      activeLayerId = activeLayerId === id ? "all" : id;
      syncLayerStates();
      schedule();
    };
    el.addEventListener("click", select);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    });
  });

  // Focus pills
  focusBar?.querySelectorAll("[data-focus-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLayerId = btn.dataset.focusLayer;
      syncLayerStates();
      if (activeLayerId !== "all" && currentExplode < 0.45 && mode === "scroll") {
        mode = "exploded";
        syncModeButtons();
      }
      schedule();
    });
  });

  // Mode pills
  section.querySelectorAll("[data-arch-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mode = btn.dataset.archMode;
      syncModeButtons();
      schedule();
    });
  });

  // Manual slider
  explodeSlider?.addEventListener("input", () => {
    manualExplode = Number(explodeSlider.value) / 100;
    mode = "manual";
    syncModeButtons();
    currentExplode = manualExplode;
    paintScene();
  });

  // Reset angle button
  document.getElementById("arch-reset-btn")?.addEventListener("click", () => {
    hasOrbited = false;
    targetRotX = 56;
    targetRotZ = -36;
    activeLayerId = "all";
    mode = "scroll";
    syncModeButtons();
    syncLayerStates();
    updateScrollProgress();
  });

  // Re-render unit-sensitive copy when prefs change
  onPrefsChange(() => {
    renderInspector();
    renderRoomSchedule();
    schedule();
  });

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });

  syncModeButtons();
  syncLayerStates();
  renderRoomSchedule();
  updateScrollProgress();
}
