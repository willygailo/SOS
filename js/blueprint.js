import {
  BASE_AREA_SQM,
  BLUEPRINT_HOTSPOTS,
  BLUEPRINT_SHEETS,
  BUILD_PHASES,
  CONCRETE_MIXES,
  CONSTRUCTION_TOOLS,
  DESIGN_RULES,
  GRADE_LABELS,
  HOUSEHOLD_ITEMS,
  LAYER_NAMES,
  MATERIALS_BOM,
  MATERIAL_CATEGORIES,
  PALETTE_60_30_10,
  TROPICAL_TIPS,
} from "./blueprint-data.js";
import { renderBlueprintSvg } from "./blueprint-svgs.js";

const STORAGE_KEY = "mdh-blueprint-state-v2";
const PREFS_KEY = "mdh-preferences-v1";

function loadInitialPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        unit: p.unit === "sqft" ? "sqft" : "sqm",
        theme: ["signature", "daylight", "blueprint"].includes(p.theme) ? p.theme : "signature",
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { unit: "sqm", theme: "signature" };
}

const initialPrefs = loadInitialPrefs();
document.documentElement.dataset.theme = initialPrefs.theme;

function loadInitialUnit() {
  return initialPrefs.unit;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("mdh-blueprint-state-v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unit: parsed.unit === "sqft" ? "sqft" : parsed.unit === "sqm" ? "sqm" : loadInitialUnit(),
        grade: ["standard", "mid", "signature"].includes(parsed.grade) ? parsed.grade : "signature",
        areaSqm: Number.isFinite(parsed.areaSqm) ? Math.min(260, Math.max(100, parsed.areaSqm)) : BASE_AREA_SQM,
        buildDone: parsed.buildDone && typeof parsed.buildDone === "object" ? parsed.buildDone : {},
        furnDone: parsed.furnDone && typeof parsed.furnDone === "object" ? parsed.furnDone : {},
        matDone: parsed.matDone && typeof parsed.matDone === "object" ? parsed.matDone : {},
      };
    }
  } catch {
    // Fallback below
  }
  return {
    unit: loadInitialUnit(),
    grade: "signature",
    areaSqm: BASE_AREA_SQM,
    buildDone: {},
    furnDone: {},
    matDone: {},
  };
}

const state = loadState();
let activeSheetId = "l02";
let activeHotspotId = "living";
let zoom = 1;
let panX = 0;
let panY = 0;
let furnRoomFilter = "all";
let toolStageFilter = "all";
let matCatFilter = "all";
let furnSearch = "";
let toolSearch = "";
let matSearch = "";
let lightKelvin = 2700;

const layersOn = {
  grid: true,
  structure: true,
  furniture: true,
  mep: true,
  airflow: true,
  dimensions: true,
};

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("bp-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove("is-show"), 2600);
}

function formatAreaPair(sqm) {
  const sqft = Math.round(sqm * 10.7639);
  return state.unit === "sqft"
    ? `${sqft.toLocaleString("en-US")} sq ft (${sqm} m²)`
    : `${sqm} m² (${sqft.toLocaleString("en-US")} sq ft)`;
}

function formatAreaSingle(sqm) {
  if (state.unit === "sqft") {
    return `${Math.round(sqm * 10.7639).toLocaleString("en-US")} sq ft`;
  }
  return `${sqm} m²`;
}

function scaleQty(item, targetSqm) {
  const ratio = targetSqm / BASE_AREA_SQM;
  return Math.max(1, Math.round(item.baseQty * Math.pow(ratio, item.scaleExp)));
}

/* =====================================================================
 * Unit & Grade UI Sync
 * ===================================================================== */
function syncControls() {
  document.documentElement.dataset.unit = state.unit;

  document.querySelectorAll("[data-grade]").forEach((btn) => {
    const on = btn.dataset.grade === state.grade;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });

  document.querySelectorAll("[data-unit-toggle]").forEach((btn) => {
    const on = btn.dataset.unitToggle === state.unit;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });

  const heroArea = document.getElementById("bp-hero-area");
  const heroFp = document.getElementById("bp-hero-footprint");
  if (heroArea) heroArea.textContent = formatAreaSingle(BASE_AREA_SQM);
  if (heroFp) heroFp.textContent = state.unit === "sqft" ? "47.6' × 30.2'" : "14.5m × 9.2m";
}

/* =====================================================================
 * SHEET A-101 — Interactive Blueprint Viewer
 * ===================================================================== */
function renderSubsheetTabs() {
  const wrap = document.getElementById("bp-subsheet-tabs");
  if (!wrap) return;
  wrap.innerHTML = BLUEPRINT_SHEETS.map(
    (s) => `
    <button
      type="button"
      role="tab"
      aria-selected="${s.id === activeSheetId}"
      class="${s.id === activeSheetId ? "is-active" : ""}"
      data-sheet-id="${s.id}"
    >${escapeHtml(s.shortLabel)}</button>`
  ).join("");

  wrap.querySelectorAll("[data-sheet-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSheetId = btn.dataset.sheetId;
      zoom = 1;
      panX = 0;
      panY = 0;
      const defaults = {
        l01: "footing_grid",
        l02: "living",
        l03: "primary_suite",
        l04: "solar_roof",
        section: "cantilever",
        elevation: "living",
      };
      activeHotspotId = defaults[activeSheetId] || "living";
      renderSubsheetTabs();
      renderBlueprintCanvas();
      renderInspector();
      renderTitleBlock();
    });
  });
}

function renderLayerToggles() {
  const wrap = document.getElementById("bp-layer-toggles");
  if (!wrap) return;
  wrap.innerHTML = Object.keys(layersOn)
    .map(
      (key) => `
      <button
        type="button"
        class="bp-layer-pill${layersOn[key] ? " is-on" : ""}"
        data-toggle-layer="${key}"
        aria-pressed="${layersOn[key]}"
      >${escapeHtml(LAYER_NAMES[key])}</button>`
    )
    .join("");

  wrap.querySelectorAll("[data-toggle-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.toggleLayer;
      layersOn[k] = !layersOn[k];
      syncLayerClasses();
      renderLayerToggles();
    });
  });
}

function syncLayerClasses() {
  const vp = document.getElementById("bp-viewport");
  if (!vp) return;
  Object.keys(layersOn).forEach((k) => {
    vp.classList.toggle(`hide-${k}`, !layersOn[k]);
  });
}

function applyTransform() {
  const stage = document.getElementById("bp-canvas-stage");
  const label = document.getElementById("bp-zoom-label");
  const vp = document.getElementById("bp-viewport");
  if (stage) {
    stage.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(2)})`;
  }
  if (label) label.textContent = `${Math.round(zoom * 100)}%`;
  vp?.classList.toggle("is-zoomed", zoom > 1.02);
}

function renderBlueprintCanvas() {
  const stage = document.getElementById("bp-canvas-stage");
  if (!stage) return;
  stage.innerHTML = renderBlueprintSvg(activeSheetId, { useImperial: state.unit === "sqft" });
  syncLayerClasses();
  applyTransform();

  stage.querySelectorAll("[data-hotspot]").forEach((node) => {
    node.classList.toggle("is-selected", node.dataset.hotspot === activeHotspotId);
    const select = () => {
      activeHotspotId = node.dataset.hotspot;
      stage.querySelectorAll("[data-hotspot]").forEach((n) => {
        n.classList.toggle("is-selected", n.dataset.hotspot === activeHotspotId);
      });
      renderInspector();
    };
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      select();
    });
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    });
  });
}

function renderInspector() {
  const box = document.getElementById("bp-inspector");
  if (!box) return;
  const spot = BLUEPRINT_HOTSPOTS[activeHotspotId];

  if (!spot) {
    box.innerHTML = `
      <span class="bp-insp-code">Sheet Overview</span>
      <h3>Select a zone on the drawing</h3>
      <p>Click any room, stair, kitchen island, foundation footing, solar roof, or pool edge on the blueprint to view exact dimensions, furniture list, layout rules, and design tips.</p>`;
    return;
  }

  const areaStr = spot.areaSqm ? formatAreaSingle(spot.areaSqm) : "";
  box.innerHTML = `
    <span class="bp-insp-code">${escapeHtml(spot.code)} · ${escapeHtml(spot.elevation)}</span>
    <h3>${escapeHtml(spot.title)}</h3>
    <div class="bp-insp-kv">
      <div><small>Size / Area</small><strong>${escapeHtml(spot.sizeM)}${areaStr ? ` · ${escapeHtml(areaStr)}` : ""}</strong></div>
      <div><small>Elevation / Height</small><strong>${escapeHtml(spot.elevation)}</strong></div>
    </div>
    <div class="bp-insp-block">
      <h4>Primary Spec</h4>
      <p>${escapeHtml(spot.spec)}</p>
    </div>
    <div class="bp-insp-block">
      <h4>Household Items &amp; Fixtures</h4>
      <ul>${spot.furniture.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
    <div class="bp-insp-block">
      <h4>How to Arrange (Layout Rule)</h4>
      <p>${escapeHtml(spot.arrange)}</p>
    </div>
    <div class="bp-insp-block">
      <h4>How to Design &amp; Style</h4>
      <p>${escapeHtml(spot.design)}</p>
    </div>
    <button type="button" class="bp-insp-jump" data-jump-matcat="${escapeHtml(spot.matCat)}">View in Materials &amp; BOM →</button>`;

  box.querySelector("[data-jump-matcat]")?.addEventListener("click", (e) => {
    matCatFilter = e.currentTarget.dataset.jumpMatcat;
    renderMaterialFilters();
    renderMaterialsTable();
    document.getElementById("sheet-a105")?.scrollIntoView({ behavior: "smooth" });
  });
}

function renderTitleBlock() {
  const wrap = document.getElementById("bp-title-block");
  if (!wrap) return;
  const sheet = BLUEPRINT_SHEETS.find((s) => s.id === activeSheetId) || BLUEPRINT_SHEETS[1];
  wrap.innerHTML = `
    <div class="bp-tb-grid">
      <div class="bp-tb-cell full"><small>Project</small><strong>MDH-01 · MY DREAM HOUSE</strong></div>
      <div class="bp-tb-cell"><small>Owner</small><strong>Willy Jr. Carnasa Gailo</strong></div>
      <div class="bp-tb-cell"><small>Sheet</small><strong>${escapeHtml(sheet.code)}</strong></div>
      <div class="bp-tb-cell"><small>Scale</small><strong>${escapeHtml(sheet.scale)}</strong></div>
      <div class="bp-tb-cell"><small>Floor Area</small><strong>${escapeHtml(formatAreaSingle(BASE_AREA_SQM))}</strong></div>
      <div class="bp-tb-cell"><small>Revision</small><strong>REV 02</strong></div>
      <div class="bp-tb-cell"><small>Status</small><strong>Concept / Planning</strong></div>
    </div>
    <div class="bp-tb-note">${escapeHtml(sheet.note)} — Concept planning reference only. Verify soil, wind, and seismic requirements with a licensed Architect &amp; Structural Engineer before building.</div>`;
}

function initZoomAndPan() {
  const vp = document.getElementById("bp-viewport");
  document.getElementById("bp-zoom-in")?.addEventListener("click", () => {
    zoom = Math.min(2.4, zoom + 0.25);
    applyTransform();
  });
  document.getElementById("bp-zoom-out")?.addEventListener("click", () => {
    zoom = Math.max(0.85, zoom - 0.25);
    if (zoom <= 1.02) {
      panX = 0;
      panY = 0;
    }
    applyTransform();
  });
  document.getElementById("bp-zoom-reset")?.addEventListener("click", () => {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  });

  if (!vp) return;
  let dragging = false;
  let sx = 0;
  let sy = 0;

  vp.addEventListener("pointerdown", (e) => {
    if (zoom <= 1.02 || e.target.closest("[data-hotspot]") || e.target.closest("button")) return;
    dragging = true;
    sx = e.clientX - panX;
    sy = e.clientY - panY;
    vp.classList.add("is-dragging");
    vp.setPointerCapture?.(e.pointerId);
  });

  vp.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    panX = Math.max(-420, Math.min(420, e.clientX - sx));
    panY = Math.max(-280, Math.min(280, e.clientY - sy));
    applyTransform();
  });

  const end = () => {
    dragging = false;
    vp.classList.remove("is-dragging");
  };
  vp.addEventListener("pointerup", end);
  vp.addEventListener("pointercancel", end);
}

/* =====================================================================
 * SHEET A-102 — 8-Phase Build Steps
 * ===================================================================== */
function renderBuildPhases() {
  const grid = document.getElementById("bp-phases-grid");
  if (!grid) return;

  let totalTasks = 0;
  let doneTasks = 0;

  grid.innerHTML = BUILD_PHASES.map((phase) => {
    const phaseDone = phase.tasks.filter((tk) => state.buildDone[tk.id]).length;
    totalTasks += phase.tasks.length;
    doneTasks += phaseDone;
    const isComplete = phaseDone === phase.tasks.length;
    return `
      <article class="bp-phase-card${isComplete ? " is-complete" : ""}">
        <div class="bp-phase-top">
          <span class="bp-phase-num">PHASE ${phase.num} · ${phaseDone}/${phase.tasks.length}</span>
          <span class="bp-phase-meta">${escapeHtml(phase.duration)}<br>${escapeHtml(phase.crew)}</span>
        </div>
        <h3>${escapeHtml(phase.title)}</h3>
        <p>${escapeHtml(phase.summary)}</p>
        <ul class="bp-phase-tasks">
          ${phase.tasks
            .map((tk) => {
              const checked = Boolean(state.buildDone[tk.id]);
              return `
              <li>
                <label class="${checked ? "is-done" : ""}">
                  <input type="checkbox" data-build-task="${tk.id}" ${checked ? "checked" : ""} />
                  <span>${escapeHtml(tk.label)}</span>
                </label>
              </li>`;
            })
            .join("")}
        </ul>
        <div class="bp-phase-gate">
          <strong>QUALITY GATE</strong>
          ${escapeHtml(phase.gate)}
        </div>
      </article>`;
  }).join("");

  const prog = document.getElementById("bp-build-progress");
  const fill = document.getElementById("bp-build-progress-fill");
  if (prog) prog.textContent = `${doneTasks} / ${totalTasks}`;
  if (fill) fill.style.width = `${totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0}%`;

  grid.querySelectorAll("[data-build-task]").forEach((cb) => {
    cb.addEventListener("change", () => {
      state.buildDone[cb.dataset.buildTask] = cb.checked;
      saveState();
      renderBuildPhases();
    });
  });
}

/* =====================================================================
 * SHEET A-103 — Household Items
 * ===================================================================== */
const FURN_ROOMS = ["all", ...new Set(HOUSEHOLD_ITEMS.map((i) => i.room))];

function renderFurnFilters() {
  const wrap = document.getElementById("bp-furn-filters");
  if (!wrap) return;
  wrap.innerHTML = FURN_ROOMS.map(
    (r) => `<button type="button" class="${r === furnRoomFilter ? "is-active" : ""}" data-furn-room="${escapeHtml(r)}">${escapeHtml(r === "all" ? "All" : r)}</button>`
  ).join("");
  wrap.querySelectorAll("[data-furn-room]").forEach((btn) => {
    btn.addEventListener("click", () => {
      furnRoomFilter = btn.dataset.furnRoom;
      renderFurnFilters();
      renderFurniture();
    });
  });
}

function renderFurniture() {
  const grid = document.getElementById("bp-furn-grid");
  if (!grid) return;
  const q = furnSearch.trim().toLowerCase();

  const doneCount = HOUSEHOLD_ITEMS.filter((i) => state.furnDone[i.id]).length;
  const prog = document.getElementById("bp-furn-progress");
  const fill = document.getElementById("bp-furn-progress-fill");
  if (prog) prog.textContent = `${doneCount} / ${HOUSEHOLD_ITEMS.length}`;
  if (fill) fill.style.width = `${Math.round((doneCount / HOUSEHOLD_ITEMS.length) * 100)}%`;

  const list = HOUSEHOLD_ITEMS.filter((item) => {
    if (furnRoomFilter !== "all" && item.room !== furnRoomFilter) return false;
    if (!q) return true;
    return [item.name, item.room, item.finish, item.placement]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    grid.innerHTML = `<div class="bp-empty-state">No matching household items found for this filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((item) => {
      const checked = Boolean(state.furnDone[item.id]);
      const pLabel = item.priority === "essential" ? "Essential" : "Upgrade";
      return `
      <article class="bp-item-card${checked ? " is-done" : ""}">
        <div class="bp-item-top">
          <label class="bp-item-check">
            <input type="checkbox" data-furn-check="${item.id}" ${checked ? "checked" : ""} />
            <h3>${escapeHtml(item.name)}</h3>
          </label>
          <span class="bp-badge ${item.priority}">${pLabel}</span>
        </div>
        <div class="bp-item-sub">${escapeHtml(item.room)} · ${escapeHtml(item.qty)} · ${escapeHtml(item.dims)}</div>
        <p class="bp-item-detail"><strong>Placement:</strong> ${escapeHtml(item.placement)}</p>
        <p class="bp-item-detail"><strong>Finish:</strong> ${escapeHtml(item.finish)}</p>
      </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-furn-check]").forEach((cb) => {
    cb.addEventListener("change", () => {
      state.furnDone[cb.dataset.furnCheck] = cb.checked;
      saveState();
      renderFurniture();
    });
  });
}

/* =====================================================================
 * SHEET A-104 — Construction Tools & Safety PPE
 * ===================================================================== */
const TOOL_STAGES = ["all", ...new Set(CONSTRUCTION_TOOLS.map((t) => t.stage))];

function renderToolFilters() {
  const wrap = document.getElementById("bp-tools-filters");
  if (!wrap) return;
  wrap.innerHTML = TOOL_STAGES.map(
    (s) => `<button type="button" class="${s === toolStageFilter ? "is-active" : ""}" data-tool-stage="${escapeHtml(s)}">${escapeHtml(s === "all" ? "All" : s)}</button>`
  ).join("");
  wrap.querySelectorAll("[data-tool-stage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toolStageFilter = btn.dataset.toolStage;
      renderToolFilters();
      renderTools();
    });
  });
}

function renderTools() {
  const grid = document.getElementById("bp-tools-grid");
  if (!grid) return;
  const q = toolSearch.trim().toLowerCase();

  const list = CONSTRUCTION_TOOLS.filter((tool) => {
    if (toolStageFilter !== "all" && tool.stage !== toolStageFilter) return false;
    if (!q) return true;
    return [tool.name, tool.kind, tool.stage, tool.use]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    grid.innerHTML = `<div class="bp-empty-state">No matching tools found for this filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((tool) => {
      const mLabel = tool.mode === "buy" ? "Buy" : tool.mode === "rent" ? "Rent" : "Buy / Rent";
      return `
      <article class="bp-item-card">
        <div class="bp-item-top">
          <h3>${escapeHtml(tool.name)}</h3>
          <span class="bp-badge ${tool.mode}">${mLabel}</span>
        </div>
        <div class="bp-item-sub">${escapeHtml(tool.stage)} · ${escapeHtml(tool.kind)} · ${escapeHtml(tool.phase)}</div>
        <p class="bp-item-detail">${escapeHtml(tool.use)}</p>
      </article>`;
    })
    .join("");
}

/* =====================================================================
 * SHEET A-105 — Materials & Dynamic BOM Estimator
 * ===================================================================== */
function renderMaterialFilters() {
  const wrap = document.getElementById("bp-mat-filters");
  if (!wrap) return;
  wrap.innerHTML = [
    { id: "all", label: "All" },
    ...MATERIAL_CATEGORIES,
  ]
    .map(
      (c) => `<button type="button" class="${c.id === matCatFilter ? "is-active" : ""}" data-mat-cat="${c.id}">${escapeHtml(c.label)}</button>`
    )
    .join("");

  wrap.querySelectorAll("[data-mat-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      matCatFilter = btn.dataset.matCat;
      renderMaterialFilters();
      renderMaterialsTable();
    });
  });
}

function renderMaterialsTable() {
  const tbody = document.getElementById("bp-bom-tbody");
  const areaOut = document.getElementById("bp-area-readout");
  const slider = document.getElementById("bp-area-slider");
  if (slider && document.activeElement !== slider) slider.value = String(state.areaSqm);
  if (areaOut) areaOut.textContent = formatAreaPair(state.areaSqm);

  const doneCount = MATERIALS_BOM.filter((m) => state.matDone[m.id]).length;
  const prog = document.getElementById("bp-mat-progress");
  const fill = document.getElementById("bp-mat-progress-fill");
  if (prog) prog.textContent = `${doneCount} / ${MATERIALS_BOM.length}`;
  if (fill) fill.style.width = `${Math.round((doneCount / MATERIALS_BOM.length) * 100)}%`;

  if (!tbody) return;
  const q = matSearch.trim().toLowerCase();
  const list = MATERIALS_BOM.filter((m) => {
    if (matCatFilter !== "all" && m.cat !== matCatFilter) return false;
    if (!q) return true;
    return [m.name, m.grades[state.grade], m.note, m.cat]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="bp-empty-state">No matching materials found for this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((m) => {
      const checked = Boolean(state.matDone[m.id]);
      const qty = scaleQty(m, state.areaSqm);
      return `
      <tr class="${checked ? "is-done" : ""}">
        <td><input type="checkbox" data-mat-check="${m.id}" ${checked ? "checked" : ""} aria-label="Mark ${escapeHtml(m.name)} ready" /></td>
        <td><strong>${escapeHtml(m.name)}</strong></td>
        <td class="bp-qty-cell">${qty.toLocaleString("en-US")} ${escapeHtml(m.unit)}</td>
        <td class="bp-spec-cell">${escapeHtml(m.grades[state.grade])}</td>
        <td>${escapeHtml(m.note)}</td>
      </tr>`;
    })
    .join("");

  tbody.querySelectorAll("[data-mat-check]").forEach((cb) => {
    cb.addEventListener("change", () => {
      state.matDone[cb.dataset.matCheck] = cb.checked;
      saveState();
      renderMaterialsTable();
    });
  });
}

function renderConcreteMixes() {
  const wrap = document.getElementById("bp-mix-grid");
  if (!wrap) return;
  wrap.innerHTML = CONCRETE_MIXES.map(
    (mx) => `
    <div class="bp-mix-card">
      <small>${escapeHtml(mx.grade)} · ${escapeHtml(mx.psi)}</small>
      <strong>${escapeHtml(mx.ratio)}</strong>
      <span>${escapeHtml(mx.use)}</span>
    </div>`
  ).join("");
}

/* =====================================================================
 * SHEET A-106 — Layout Rules, 60-30-10 Palette, Lighting Lab & Climate Tips
 * ===================================================================== */
function renderDesignSheet() {
  const rules = document.getElementById("bp-rules-grid");
  if (rules) {
    rules.innerHTML = DESIGN_RULES.map(
      (r) => `
      <article class="bp-rule-card">
        <span class="bp-rule-metric">${escapeHtml(r.metric)}</span>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.desc)}</p>
      </article>`
    ).join("");
  }

  const pal = document.getElementById("bp-palette-grid");
  if (pal) {
    pal.innerHTML = PALETTE_60_30_10.map(
      (p) => `
      <article class="bp-pal-card">
        <div class="bp-pal-head">
          <span class="bp-pal-share">${escapeHtml(p.share)}</span>
          <strong>${escapeHtml(p.role)}</strong>
        </div>
        <div class="bp-pal-swatches">
          ${p.items
            .map(
              (sw) => `
            <div class="bp-pal-swatch">
              <img src="${sw.img}" alt="${escapeHtml(sw.name)}" loading="lazy" />
              <span>${escapeHtml(sw.name)} · ${sw.hex}</span>
            </div>`
            )
            .join("")}
        </div>
        <p>${escapeHtml(p.note)}</p>
      </article>`
    ).join("");
  }

  const trop = document.getElementById("bp-tropical-grid");
  if (trop) {
    trop.innerHTML = TROPICAL_TIPS.map(
      (tip) => `
      <article class="bp-trop-card">
        <span class="bp-trop-icon" aria-hidden="true">${tip.icon}</span>
        <h3>${escapeHtml(tip.title)}</h3>
        <p>${escapeHtml(tip.tip)}</p>
      </article>`
    ).join("");
  }
}

function updateLightingPreview() {
  const img = document.getElementById("bp-light-img");
  const overlay = document.getElementById("bp-light-overlay");
  const kLabel = document.getElementById("bp-kelvin-label");
  const amb = Number(document.getElementById("bp-light-ambient")?.value ?? 72);
  const tsk = Number(document.getElementById("bp-light-task")?.value ?? 65);
  const acc = Number(document.getElementById("bp-light-accent")?.value ?? 85);

  const vA = document.getElementById("bp-val-ambient");
  const vT = document.getElementById("bp-val-task");
  const vAc = document.getElementById("bp-val-accent");
  if (vA) vA.textContent = `${amb}%`;
  if (vT) vT.textContent = `${tsk}%`;
  if (vAc) vAc.textContent = `${acc}%`;

  const brightness = 0.56 + (amb * 0.28 + tsk * 0.22 + acc * 0.14) / 100;
  const contrast = 0.94 + (acc / 100) * 0.2;
  const kelvinTint = {
    2700: "rgba(255, 168, 76, 0.34)",
    3000: "rgba(255, 198, 130, 0.24)",
    4000: "rgba(255, 245, 228, 0.12)",
    5000: "rgba(182, 222, 255, 0.22)",
  }[lightKelvin];

  const kelvinDesc = {
    2700: "2700K · Warm Evening",
    3000: "3000K · Cozy Living",
    4000: "4000K · Crisp Studio",
    5000: "5000K · Cool Daylight",
  }[lightKelvin];

  if (img) img.style.filter = `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
  if (overlay) {
    overlay.style.background = `radial-gradient(circle at 50% 38%, rgba(255,214,150,${((acc / 100) * 0.48).toFixed(2)}), ${kelvinTint} 68%)`;
  }
  if (kLabel) kLabel.textContent = kelvinDesc;

  document.querySelectorAll("[data-light-kelvin]").forEach((btn) => {
    btn.classList.toggle("is-active", Number(btn.dataset.lightKelvin) === lightKelvin);
  });
}

/* =====================================================================
 * Export BOM (.csv) & Full Blueprint Brief (.md)
 * ===================================================================== */
function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCsv() {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ["Status", "Category", "Material", "Est Qty", "Unit", `Spec (${state.grade})`, "Target Area (m2)", "Notes"].join(","),
    ...MATERIALS_BOM.map((m) =>
      [
        state.matDone[m.id] ? "READY" : "PENDING",
        esc(m.cat),
        esc(m.name),
        scaleQty(m, state.areaSqm),
        esc(m.unit),
        esc(m.grades[state.grade]),
        state.areaSqm,
        esc(m.note),
      ].join(",")
    ),
  ];
  downloadFile(rows.join("\n"), `dream-house-bom-${state.areaSqm}sqm.csv`, "text/csv;charset=utf-8");
  showToast(`Downloaded dream-house-bom-${state.areaSqm}sqm.csv`);
}

function exportMarkdown() {
  const lines = [
    "# MDH-01 Dream House — Complete Architecture Blueprint Brief",
    "Owner: Willy Jr. Carnasa Gailo",
    `Target Area: ${formatAreaPair(state.areaSqm)} | Grade: ${GRADE_LABELS[state.grade]}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    "",
    "> Concept planning reference only. Have licensed Architect, Structural, Electrical & Sanitary Engineers verify all plans before construction.",
    "",
    "## 1. Build Checklist (8 Phases)",
    ...BUILD_PHASES.flatMap((p) => [
      `### Phase ${p.num}: ${p.title} (${p.duration})`,
      ...p.tasks.map((tk) => `- [${state.buildDone[tk.id] ? "x" : " "}] ${tk.label}`),
      "",
    ]),
    "## 2. Materials Bill of Quantities (Estimate)",
    ...MATERIALS_BOM.map(
      (m) => `- [${state.matDone[m.id] ? "x" : " "}] ${m.name} — **${scaleQty(m, state.areaSqm)} ${m.unit}** (${m.grades[state.grade]})`
    ),
    "",
    "## 3. Household Items (Furniture, Fixtures & Appliances)",
    ...HOUSEHOLD_ITEMS.map(
      (i) => `- [${state.furnDone[i.id] ? "x" : " "}] [${i.room}] ${i.name} (${i.dims}) — ${i.finish}`
    ),
    "",
    "## 4. Concrete & Mortar Mix Ratios",
    ...CONCRETE_MIXES.map((mx) => `- **${mx.grade}** (${mx.ratio}, ${mx.psi}): ${mx.use}`),
  ];
  downloadFile(lines.join("\n"), `dream-house-blueprint-${state.areaSqm}sqm.md`, "text/markdown;charset=utf-8");
  showToast(`Downloaded dream-house-blueprint-${state.areaSqm}sqm.md`);
}

function renderAll() {
  syncControls();
  renderSubsheetTabs();
  renderLayerToggles();
  renderBlueprintCanvas();
  renderInspector();
  renderTitleBlock();
  renderBuildPhases();
  renderFurnFilters();
  renderFurniture();
  renderToolFilters();
  renderTools();
  renderMaterialFilters();
  renderMaterialsTable();
  renderConcreteMixes();
  renderDesignSheet();
  updateLightingPreview();
}

/* =====================================================================
 * Event Wiring & Scroll Spy
 * ===================================================================== */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll("#bp-sheet-nav a"));
  const sections = Array.from(document.querySelectorAll("section[id^='sheet-']"));
  if (!("IntersectionObserver" in window) || !sections.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      const top = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!top) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${top.target.id}`));
    },
    { threshold: [0.15, 0.35], rootMargin: "-15% 0px -45% 0px" }
  );
  sections.forEach((s) => io.observe(s));
}

document.querySelectorAll("[data-unit-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.unit = btn.dataset.unitToggle;
    saveState();
    renderAll();
  });
});

document.querySelectorAll("[data-print-btn]").forEach((btn) => {
  btn.addEventListener("click", () => window.print());
});

document.getElementById("bp-furn-search")?.addEventListener("input", (e) => {
  furnSearch = e.target.value;
  renderFurniture();
});

document.getElementById("bp-tools-search")?.addEventListener("input", (e) => {
  toolSearch = e.target.value;
  renderTools();
});

document.getElementById("bp-mat-search")?.addEventListener("input", (e) => {
  matSearch = e.target.value;
  renderMaterialsTable();
});

document.getElementById("bp-area-slider")?.addEventListener("input", (e) => {
  state.areaSqm = Number(e.target.value);
  saveState();
  renderMaterialsTable();
});

document.querySelectorAll("[data-grade]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.grade = btn.dataset.grade;
    saveState();
    syncControls();
    renderMaterialsTable();
  });
});

document.querySelectorAll("[data-export-csv]").forEach((btn) => btn.addEventListener("click", exportCsv));
document.querySelectorAll("[data-export-md]").forEach((btn) => btn.addEventListener("click", exportMarkdown));

document.querySelectorAll("[data-reset-checks]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.buildDone = {};
    state.furnDone = {};
    state.matDone = {};
    saveState();
    renderBuildPhases();
    renderFurniture();
    renderMaterialsTable();
    showToast("All checklists reset");
  });
});

document.querySelectorAll("[data-light-kelvin]").forEach((btn) => {
  btn.addEventListener("click", () => {
    lightKelvin = Number(btn.dataset.lightKelvin);
    updateLightingPreview();
  });
});

document.querySelectorAll("[data-light-scene]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const img = document.getElementById("bp-light-img");
    if (img) img.src = btn.dataset.lightScene;
    document.querySelectorAll("[data-light-scene]").forEach((b) => b.classList.toggle("is-active", b === btn));
  });
});

["bp-light-ambient", "bp-light-task", "bp-light-accent"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", updateLightingPreview);
});

initZoomAndPan();
renderAll();
initScrollSpy();

/* =====================================================================
 * Flagship Blueprint Upgrades: Render Overlay, Area Chart, ⌘K & Top Ring
 * ===================================================================== */
const SHEET_RENDERS = {
  l01: "assets/images/scenes/02-entry.webp",
  l02: "assets/images/scenes/03-living.webp",
  l03: "assets/images/scenes/05-bedroom.webp",
  l04: "assets/images/scenes/01-exterior.webp",
  section: "assets/images/scenes/03-living.webp",
  elevation: "assets/images/scenes/01-exterior.webp",
};

const AREA_ALLOCATION = [
  { name: "Great Room & Hearth", sqm: 44.6, color: "#c99968" },
  { name: "Primary Suite & Balcony", sqm: 32.2, color: "#88c5da" },
  { name: "Kitchen & Marble Island", sqm: 28.8, color: "#8ad1a4" },
  { name: "Deep-Work Studio", sqm: 21.3, color: "#a89882" },
  { name: "Entry & Stone Stair", sqm: 16.2, color: "#e8dfd1" },
  { name: "Primary Ensuite Bath", sqm: 10.6, color: "#cf8f70" },
  { name: "Walls & Circulation", sqm: 18.3, color: "#5e564c" },
];

let renderOverlayOn = false;

function syncRenderUnderlay() {
  const vp = document.getElementById("bp-viewport");
  const img = document.getElementById("bp-render-underlay");
  const btn = document.getElementById("bp-render-toggle");
  const wrap = document.getElementById("bp-render-opacity-wrap");
  const op = Number(document.getElementById("bp-render-opacity")?.value ?? 42) / 100;

  if (img) img.src = SHEET_RENDERS[activeSheetId] || SHEET_RENDERS.l02;
  if (vp) {
    vp.classList.toggle("has-render-underlay", renderOverlayOn);
    vp.style.setProperty("--render-op", op.toFixed(2));
  }
  if (btn) {
    btn.classList.toggle("is-active", renderOverlayOn);
    btn.setAttribute("aria-pressed", String(renderOverlayOn));
    btn.textContent = renderOverlayOn ? "Hide Render Overlay" : "Compare w/ Render";
  }
  if (wrap) wrap.hidden = !renderOverlayOn;
}

function renderAreaAllocationChart() {
  const host = document.getElementById("bp-area-chart");
  if (!host) return;
  const total = AREA_ALLOCATION.reduce((a, b) => a + b.sqm, 0);
  const maxSqm = Math.max(...AREA_ALLOCATION.map((a) => a.sqm));

  let cursor = 0;
  const stops = AREA_ALLOCATION.map((item) => {
    const start = (cursor / total) * 100;
    cursor += item.sqm;
    const end = (cursor / total) * 100;
    return `${item.color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
  }).join(", ");

  host.innerHTML = `
    <div class="bp-donut-wrap" style="background:conic-gradient(${stops});">
      <div class="bp-donut-hole">
        <strong>${escapeHtml(formatAreaSingle(BASE_AREA_SQM))}</strong>
        <span>INTERIOR TOTAL</span>
      </div>
    </div>
    <div class="bp-alloc-list">
      <div class="bp-alloc-head">
        <h3>Spatial Area Allocation</h3>
        <span>7 zones · 100% mapped</span>
      </div>
      ${AREA_ALLOCATION.map((a) => {
        const pct = Math.round((a.sqm / total) * 100);
        const barW = Math.round((a.sqm / maxSqm) * 100);
        return `
        <div class="bp-alloc-row">
          <div class="bp-alloc-name">
            <span class="bp-alloc-dot" style="background:${a.color};"></span>
            <span>${escapeHtml(a.name)}</span>
          </div>
          <div class="bp-alloc-track"><i style="width:${barW}%;background:${a.color};"></i></div>
          <div class="bp-alloc-val">${escapeHtml(formatAreaSingle(Math.round(a.sqm)))} · ${pct}%</div>
        </div>`;
      }).join("")}
    </div>`;
}

function initBlueprintCommandPalette() {
  const dialog = document.getElementById("bp-cmd-palette");
  const input = document.getElementById("bp-cmd-input");
  const listEl = document.getElementById("bp-cmd-list");
  if (!dialog || !input || !listEl) return;

  const index = [
    ...BLUEPRINT_SHEETS.map((s) => ({
      label: `${s.code} · ${s.shortLabel}`,
      sub: s.title,
      tag: "Drawing",
      run: () => {
        document.querySelector(`[data-sheet-id="${s.id}"]`)?.click();
        document.getElementById("sheet-a101")?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    ...Object.entries(BLUEPRINT_HOTSPOTS).map(([id, h]) => ({
      label: h.title,
      sub: `${h.code} · ${h.sizeM}`,
      tag: "Zone",
      run: () => {
        const hotspotSheet = {
          footing_grid: "l01",
          cistern: "l01",
          french_drain: "l01",
          entry: "l02",
          living: "l02",
          kitchen: "l02",
          deck_pool: "l02",
          primary_suite: "l03",
          ensuite_bath: "l03",
          studio: "l03",
          atrium: "l03",
          cantilever: "l03",
          solar_roof: "l04",
          skylight: "l04",
        };
        activeSheetId = hotspotSheet[id] || activeSheetId;
        activeHotspotId = id;
        renderSubsheetTabs();
        renderBlueprintCanvas();
        renderInspector();
        renderTitleBlock();
        syncRenderUnderlay();
        document.getElementById("sheet-a101")?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    ...BUILD_PHASES.map((p) => ({
      label: `Phase ${p.num} · ${p.title}`,
      sub: p.duration,
      tag: "Build",
      run: () => document.getElementById("sheet-a102")?.scrollIntoView({ behavior: "smooth" }),
    })),
    ...HOUSEHOLD_ITEMS.map((i) => ({
      label: i.name,
      sub: `${i.room} · ${i.dims}`,
      tag: "Item",
      run: () => {
        furnRoomFilter = i.room;
        furnSearch = i.name;
        const inp = document.getElementById("bp-furn-search");
        if (inp) inp.value = i.name;
        renderFurnFilters();
        renderFurniture();
        document.getElementById("sheet-a103")?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    ...CONSTRUCTION_TOOLS.map((t) => ({
      label: t.name,
      sub: `${t.stage} · ${t.phase}`,
      tag: "Tool",
      run: () => {
        toolStageFilter = t.stage;
        toolSearch = t.name;
        const inp = document.getElementById("bp-tools-search");
        if (inp) inp.value = t.name;
        renderToolFilters();
        renderTools();
        document.getElementById("sheet-a104")?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    ...MATERIALS_BOM.map((m) => ({
      label: m.name,
      sub: `${scaleQty(m, state.areaSqm)} ${m.unit} · ${m.grades[state.grade]}`,
      tag: "Material",
      run: () => {
        matCatFilter = m.cat;
        matSearch = m.name;
        const inp = document.getElementById("bp-mat-search");
        if (inp) inp.value = m.name;
        renderMaterialFilters();
        renderMaterialsTable();
        document.getElementById("sheet-a105")?.scrollIntoView({ behavior: "smooth" });
      },
    })),
  ];

  let activeIdx = 0;
  let filtered = index;

  const paint = () => {
    const q = input.value.trim().toLowerCase();
    filtered = q ? index.filter((x) => `${x.label} ${x.sub} ${x.tag}`.toLowerCase().includes(q)).slice(0, 40) : index.slice(0, 20);
    activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
    if (!filtered.length) {
      listEl.innerHTML = `<li class="cmd-empty">No matching sheet, room, tool, or material.</li>`;
      return;
    }
    listEl.innerHTML = filtered
      .map(
        (it, i) => `
      <li>
        <button type="button" class="cmd-item${i === activeIdx ? " is-active" : ""}" data-bp-cmd="${i}">
          <span class="cmd-item-copy">
            <strong>${escapeHtml(it.label)}</strong>
            <small>${escapeHtml(it.sub)}</small>
          </span>
          <span class="cmd-item-tag">${escapeHtml(it.tag)}</span>
        </button>
      </li>`
      )
      .join("");
    listEl.querySelectorAll("[data-bp-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = filtered[Number(btn.dataset.bpCmd)];
        dialog.close();
        picked?.run();
      });
    });
  };

  const open = () => {
    input.value = "";
    activeIdx = 0;
    paint();
    if (!dialog.open) dialog.showModal();
    setTimeout(() => input.focus(), 20);
  };

  document.querySelectorAll("[data-open-bp-cmd]").forEach((btn) => btn.addEventListener("click", open));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  input.addEventListener("input", () => {
    activeIdx = 0;
    paint();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % Math.max(1, filtered.length);
      paint();
      listEl.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      paint();
      listEl.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && filtered[activeIdx]) {
      e.preventDefault();
      const picked = filtered[activeIdx];
      dialog.close();
      picked.run();
    }
  });
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
}

function initBpScrollTop() {
  const btn = document.getElementById("bp-scroll-top");
  const fg = btn?.querySelector(".ring-fg");
  if (!btn || !fg) return;
  const circ = 125.66;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    btn.classList.toggle("is-show", window.scrollY > 560);
    fg.style.strokeDashoffset = (circ * (1 - p)).toFixed(2);
  };
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

// Re-sync render underlay & chart on sheet switch / unit switch
document.getElementById("bp-render-toggle")?.addEventListener("click", () => {
  renderOverlayOn = !renderOverlayOn;
  syncRenderUnderlay();
});
document.getElementById("bp-render-opacity")?.addEventListener("input", syncRenderUnderlay);
document.getElementById("bp-subsheet-tabs")?.addEventListener("click", (e) => {
  if (!e.target.closest("[data-sheet-id]")) return;
  const stage = document.getElementById("bp-canvas-stage");
  if (stage) {
    stage.classList.remove("is-entering");
    void stage.offsetWidth;
    stage.classList.add("is-entering");
  }
  syncRenderUnderlay();
});
document.querySelectorAll("[data-unit-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    renderAreaAllocationChart();
    syncRenderUnderlay();
  });
});

syncRenderUnderlay();
renderAreaAllocationChart();
initBlueprintCommandPalette();
initBpScrollTop();
