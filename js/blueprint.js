import {
  BASE_AREA_SQM,
  BLUEPRINT_HOTSPOTS,
  BLUEPRINT_SHEETS,
  BUILD_PHASES,
  CONCRETE_MIXES,
  CONSTRUCTION_TOOLS,
  DESIGN_RULES,
  HOUSEHOLD_ITEMS,
  MATERIALS_BOM,
  MATERIAL_CATEGORIES,
  PALETTE_60_30_10,
  TROPICAL_PH_TIPS,
  UI_COPY,
} from "./blueprint-data.js";
import { renderBlueprintSvg } from "./blueprint-svgs.js";

const STORAGE_KEY = "mdh-blueprint-state-v1";
const PREFS_KEY = "mdh-preferences-v1";

function loadInitialUnit() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p.unit === "sqft" || p.unit === "sqm") return p.unit;
    }
  } catch {
    // Ignore storage read errors
  }
  return "sqm";
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        lang: parsed.lang === "en" ? "en" : "tl",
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
    lang: "tl",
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
 * Static UI Copy Sync (TL ↔ EN)
 * ===================================================================== */
function applyTranslations() {
  const t = UI_COPY[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.unit = state.unit;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const val = key.split(".").reduce((acc, k) => acc?.[k], t);
    if (typeof val === "string") el.textContent = val;
  });

  ["a101", "a102", "a103", "a104", "a105", "a106"].forEach((sid) => {
    const sec = t.sections[sid];
    const c = document.querySelector(`[data-section-code="${sid}"]`);
    const h = document.querySelector(`[data-section-title="${sid}"]`);
    const p = document.querySelector(`[data-section-lead="${sid}"]`);
    if (c) c.textContent = sec.code;
    if (h) h.textContent = sec.title;
    if (p) p.textContent = sec.lead;
  });

  const fS = document.getElementById("bp-furn-search");
  const tS = document.getElementById("bp-tools-search");
  const mS = document.getElementById("bp-mat-search");
  if (fS) fS.placeholder = t.controls.searchFurniture;
  if (tS) tS.placeholder = t.controls.searchTools;
  if (mS) mS.placeholder = t.controls.searchMaterials;

  document.querySelectorAll("[data-grade]").forEach((btn) => {
    btn.textContent = t.controls.grades[btn.dataset.grade];
    const on = btn.dataset.grade === state.grade;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });

  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    const on = btn.dataset.langToggle === state.lang;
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
  const names = UI_COPY[state.lang].layerNames;
  wrap.innerHTML = Object.keys(layersOn)
    .map(
      (key) => `
      <button
        type="button"
        class="bp-layer-pill${layersOn[key] ? " is-on" : ""}"
        data-toggle-layer="${key}"
        aria-pressed="${layersOn[key]}"
      >${escapeHtml(names[key])}</button>`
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

  const bindHotspots = () => {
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
  };
  bindHotspots();
}

function renderInspector() {
  const box = document.getElementById("bp-inspector");
  if (!box) return;
  const t = UI_COPY[state.lang].inspectorLabels;
  const spot = BLUEPRINT_HOTSPOTS[activeHotspotId];

  if (!spot) {
    const empty = UI_COPY[state.lang];
    box.innerHTML = `
      <span class="bp-insp-code">${escapeHtml(empty.inspectorEmptyEyebrow)}</span>
      <h3>${escapeHtml(empty.inspectorEmptyTitle)}</h3>
      <p>${escapeHtml(empty.inspectorEmptyCopy)}</p>`;
    return;
  }

  const areaStr = spot.areaSqm ? formatAreaSingle(spot.areaSqm) : "";
  box.innerHTML = `
    <span class="bp-insp-code">${escapeHtml(spot.code)} · ${escapeHtml(spot.elevation)}</span>
    <h3>${escapeHtml(spot.title[state.lang])}</h3>
    <div class="bp-insp-kv">
      <div><small>${escapeHtml(t.size)}</small><strong>${escapeHtml(spot.sizeM)}${areaStr ? ` · ${escapeHtml(areaStr)}` : ""}</strong></div>
      <div><small>${escapeHtml(t.elevation)}</small><strong>${escapeHtml(spot.elevation)}</strong></div>
    </div>
    <div class="bp-insp-block">
      <h4>${escapeHtml(t.spec)}</h4>
      <p>${escapeHtml(spot.spec[state.lang])}</p>
    </div>
    <div class="bp-insp-block">
      <h4>${escapeHtml(t.furniture)}</h4>
      <ul>${spot.furniture[state.lang].map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
    <div class="bp-insp-block">
      <h4>${escapeHtml(t.arrange)}</h4>
      <p>${escapeHtml(spot.arrange[state.lang])}</p>
    </div>
    <div class="bp-insp-block">
      <h4>${escapeHtml(t.design)}</h4>
      <p>${escapeHtml(spot.design[state.lang])}</p>
    </div>
    <button type="button" class="bp-insp-jump" data-jump-matcat="${escapeHtml(spot.matCat)}">${escapeHtml(t.jumpMaterials)}</button>`;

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
  const tb = UI_COPY[state.lang].titleBlock;
  const sheet = BLUEPRINT_SHEETS.find((s) => s.id === activeSheetId) || BLUEPRINT_SHEETS[1];
  wrap.innerHTML = `
    <div class="bp-tb-grid">
      <div class="bp-tb-cell full"><small>${escapeHtml(tb.project)}</small><strong>MDH-01 · MY DREAM HOUSE</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.owner)}</small><strong>Willy Jr. Carnasa Gailo</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.sheet)}</small><strong>${escapeHtml(sheet.code)}</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.scale)}</small><strong>${escapeHtml(sheet.scale)}</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.area)}</small><strong>${escapeHtml(formatAreaSingle(BASE_AREA_SQM))}</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.revision)}</small><strong>REV 02</strong></div>
      <div class="bp-tb-cell"><small>${escapeHtml(tb.status)}</small><strong>${escapeHtml(tb.statusVal)}</strong></div>
    </div>
    <div class="bp-tb-note">${escapeHtml(sheet.note[state.lang])} — ${escapeHtml(tb.disclaimer)}</div>`;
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
          <span class="bp-phase-meta">${escapeHtml(phase.duration[state.lang])}<br>${escapeHtml(phase.crew[state.lang])}</span>
        </div>
        <h3>${escapeHtml(phase.title[state.lang])}</h3>
        <p>${escapeHtml(phase.summary[state.lang])}</p>
        <ul class="bp-phase-tasks">
          ${phase.tasks
            .map((tk) => {
              const checked = Boolean(state.buildDone[tk.id]);
              return `
              <li>
                <label class="${checked ? "is-done" : ""}">
                  <input type="checkbox" data-build-task="${tk.id}" ${checked ? "checked" : ""} />
                  <span>${escapeHtml(tk[state.lang])}</span>
                </label>
              </li>`;
            })
            .join("")}
        </ul>
        <div class="bp-phase-gate">
          <strong>QUALITY GATE</strong>
          ${escapeHtml(phase.gate[state.lang])}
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
 * SHEET A-103 — Mga Gamit sa Bahay
 * ===================================================================== */
const FURN_ROOMS = ["all", ...new Set(HOUSEHOLD_ITEMS.map((i) => i.room))];

function renderFurnFilters() {
  const wrap = document.getElementById("bp-furn-filters");
  if (!wrap) return;
  const allLbl = UI_COPY[state.lang].controls.allLabel;
  wrap.innerHTML = FURN_ROOMS.map(
    (r) => `<button type="button" class="${r === furnRoomFilter ? "is-active" : ""}" data-furn-room="${escapeHtml(r)}">${escapeHtml(r === "all" ? allLbl : r)}</button>`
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
  const ctrl = UI_COPY[state.lang].controls;
  const q = furnSearch.trim().toLowerCase();

  const doneCount = HOUSEHOLD_ITEMS.filter((i) => state.furnDone[i.id]).length;
  const prog = document.getElementById("bp-furn-progress");
  const fill = document.getElementById("bp-furn-progress-fill");
  if (prog) prog.textContent = `${doneCount} / ${HOUSEHOLD_ITEMS.length}`;
  if (fill) fill.style.width = `${Math.round((doneCount / HOUSEHOLD_ITEMS.length) * 100)}%`;

  const list = HOUSEHOLD_ITEMS.filter((item) => {
    if (furnRoomFilter !== "all" && item.room !== furnRoomFilter) return false;
    if (!q) return true;
    return [item.name.tl, item.name.en, item.room, item.finish, item.placement[state.lang]]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    grid.innerHTML = `<div class="bp-empty-state">Walang tumugmang gamit sa filter na ito.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((item) => {
      const checked = Boolean(state.furnDone[item.id]);
      const pLabel = item.priority === "essential" ? ctrl.essential : ctrl.upgrade;
      return `
      <article class="bp-item-card${checked ? " is-done" : ""}">
        <div class="bp-item-top">
          <label class="bp-item-check">
            <input type="checkbox" data-furn-check="${item.id}" ${checked ? "checked" : ""} />
            <h3>${escapeHtml(item.name[state.lang])}</h3>
          </label>
          <span class="bp-badge ${item.priority}">${escapeHtml(pLabel)}</span>
        </div>
        <div class="bp-item-sub">${escapeHtml(item.room)} · ${escapeHtml(item.qty)} · ${escapeHtml(item.dims)}</div>
        <p class="bp-item-detail"><strong>${state.lang === "tl" ? "Pwesto:" : "Placement:"}</strong> ${escapeHtml(item.placement[state.lang])}</p>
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
 * SHEET A-104 — Mga Gamit sa Pagtayo (Construction Tools & PPE)
 * ===================================================================== */
const TOOL_STAGES = ["all", ...new Set(CONSTRUCTION_TOOLS.map((t) => t.stage))];

function renderToolFilters() {
  const wrap = document.getElementById("bp-tools-filters");
  if (!wrap) return;
  const allLbl = UI_COPY[state.lang].controls.allLabel;
  wrap.innerHTML = TOOL_STAGES.map(
    (s) => `<button type="button" class="${s === toolStageFilter ? "is-active" : ""}" data-tool-stage="${escapeHtml(s)}">${escapeHtml(s === "all" ? allLbl : s)}</button>`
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
  const ctrl = UI_COPY[state.lang].controls;
  const q = toolSearch.trim().toLowerCase();

  const list = CONSTRUCTION_TOOLS.filter((tool) => {
    if (toolStageFilter !== "all" && tool.stage !== toolStageFilter) return false;
    if (!q) return true;
    return [tool.name.tl, tool.name.en, tool.local, tool.stage, tool.use[state.lang]]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    grid.innerHTML = `<div class="bp-empty-state">Walang tumugmang tool sa filter na ito.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((tool) => {
      const mLabel = tool.mode === "buy" ? ctrl.buyBadge : tool.mode === "rent" ? ctrl.rentBadge : ctrl.bothBadge;
      return `
      <article class="bp-item-card">
        <div class="bp-item-top">
          <h3>${escapeHtml(tool.name[state.lang])}</h3>
          <span class="bp-badge ${tool.mode}">${escapeHtml(mLabel)}</span>
        </div>
        <div class="bp-item-sub">${escapeHtml(tool.stage)} · ${escapeHtml(tool.local)} · ${escapeHtml(tool.phase)}</div>
        <p class="bp-item-detail">${escapeHtml(tool.use[state.lang])}</p>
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
  const allLbl = UI_COPY[state.lang].controls.allLabel;
  wrap.innerHTML = [
    { id: "all", label: allLbl },
    ...MATERIAL_CATEGORIES.map((c) => ({ id: c.id, label: c.label[state.lang] })),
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
    return [m.name.tl, m.name.en, m.grades[state.grade], m.note[state.lang], m.cat]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="bp-empty-state">Walang tumugmang material sa filter na ito.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((m) => {
      const checked = Boolean(state.matDone[m.id]);
      const qty = scaleQty(m, state.areaSqm);
      return `
      <tr class="${checked ? "is-done" : ""}">
        <td><input type="checkbox" data-mat-check="${m.id}" ${checked ? "checked" : ""} aria-label="Mark ${escapeHtml(m.name[state.lang])} ready" /></td>
        <td><strong>${escapeHtml(m.name[state.lang])}</strong></td>
        <td class="bp-qty-cell">${qty.toLocaleString("en-US")} ${escapeHtml(m.unit)}</td>
        <td class="bp-spec-cell">${escapeHtml(m.grades[state.grade])}</td>
        <td>${escapeHtml(m.note[state.lang])}</td>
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
      <span>${escapeHtml(mx.use[state.lang])}</span>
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
        <h3>${escapeHtml(r.title[state.lang])}</h3>
        <p>${escapeHtml(r.desc[state.lang])}</p>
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
          <strong>${escapeHtml(p.role[state.lang])}</strong>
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
        <p>${escapeHtml(p.note[state.lang])}</p>
      </article>`
    ).join("");
  }

  const trop = document.getElementById("bp-tropical-grid");
  if (trop) {
    trop.innerHTML = TROPICAL_PH_TIPS.map(
      (tip) => `
      <article class="bp-trop-card">
        <span class="bp-trop-icon" aria-hidden="true">${tip.icon}</span>
        <h3>${escapeHtml(tip.title[state.lang])}</h3>
        <p>${escapeHtml(tip.tip[state.lang])}</p>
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
        esc(m.name[state.lang]),
        scaleQty(m, state.areaSqm),
        esc(m.unit),
        esc(m.grades[state.grade]),
        state.areaSqm,
        esc(m.note[state.lang]),
      ].join(",")
    ),
  ];
  downloadFile(rows.join("\n"), `dream-house-bom-${state.areaSqm}sqm.csv`, "text/csv;charset=utf-8");
  showToast(`Downloaded dream-house-bom-${state.areaSqm}sqm.csv`);
}

function exportMarkdown() {
  const lines = [
    "# MDH-01 Dream House — Complete Architecture Blueprint Brief",
    `Owner: Willy Jr. Carnasa Gailo`,
    `Target Area: ${formatAreaPair(state.areaSqm)} | Grade: ${UI_COPY[state.lang].controls.grades[state.grade]}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    "",
    "> Concept planning reference only. Have licensed Architect, Structural, Electrical & Sanitary Engineers verify all plans before construction.",
    "",
    "## 1. Build Checklist (8 Phases)",
    ...BUILD_PHASES.flatMap((p) => [
      `### Phase ${p.num}: ${p.title[state.lang]} (${p.duration[state.lang]})`,
      ...p.tasks.map((tk) => `- [${state.buildDone[tk.id] ? "x" : " "}] ${tk[state.lang]}`),
      "",
    ]),
    "## 2. Materials Bill of Quantities (Estimate)",
    ...MATERIALS_BOM.map(
      (m) => `- [${state.matDone[m.id] ? "x" : " "}] ${m.name[state.lang]} — **${scaleQty(m, state.areaSqm)} ${m.unit}** (${m.grades[state.grade]})`
    ),
    "",
    "## 3. Household Items (Furniture, Fixtures & Appliances)",
    ...HOUSEHOLD_ITEMS.map(
      (i) => `- [${state.furnDone[i.id] ? "x" : " "}] [${i.room}] ${i.name[state.lang]} (${i.dims}) — ${i.finish}`
    ),
    "",
    "## 4. Concrete & Mortar Mix Ratios",
    ...CONCRETE_MIXES.map((mx) => `- **${mx.grade}** (${mx.ratio}, ${mx.psi}): ${mx.use[state.lang]}`),
  ];
  downloadFile(lines.join("\n"), `dream-house-blueprint-${state.areaSqm}sqm.md`, "text/markdown;charset=utf-8");
  showToast(`Downloaded dream-house-blueprint-${state.areaSqm}sqm.md`);
}

function renderAll() {
  applyTranslations();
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

document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.lang = btn.dataset.langToggle;
    saveState();
    renderAll();
  });
});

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
    applyTranslations();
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
    showToast(state.lang === "tl" ? "Na-reset na ang lahat ng checklists" : "All checklists reset");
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
