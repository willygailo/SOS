import { DREAM_HOUSE } from "./data.js";
import { getPrefs } from "./preferences.js";

/**
 * Commercial Flagship UX Layer for My Dream House (zero dependencies).
 *  - Fast editorial intro curtain (once per session, respects reduced motion)
 *  - Direct pointer/touch drag on the Day ↔ Blue-Hour photo comparator
 *  - Fine-pointer contextual architectural cursor
 *  - Circular scroll-progress Back-to-Top button
 *  - Quick-Jump Command Palette (Ctrl/Cmd + K) across sections, layers, materials & blueprint sheets
 */
export function initFlagshipUX() {
  initIntroCurtain();
  initDirectDaylightDrag();
  initSmartCursor();
  initScrollToTopRing();
  initCommandPalette();
}

function initIntroCurtain() {
  const curtain = document.getElementById("intro-curtain");
  if (!curtain) return;

  const reduce =
    getPrefs().motion === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = sessionStorage.getItem("mdh-intro-seen") === "1";

  if (reduce || seen) {
    curtain.classList.add("is-gone");
    return;
  }

  sessionStorage.setItem("mdh-intro-seen", "1");
  setTimeout(() => {
    curtain.classList.add("is-done");
    setTimeout(() => curtain.classList.add("is-gone"), 860);
  }, 680);
}

function initDirectDaylightDrag() {
  const stage = document.querySelector("#day-night-scrubber .daylight-stage");
  const slider = document.getElementById("daylight-slider");
  if (!stage || !slider) return;

  let dragging = false;

  const scrub = (clientX) => {
    const r = stage.getBoundingClientRect();
    const xRatio = Math.min(1, Math.max(0, (clientX - r.left) / Math.max(1, r.width)));
    const duskPct = Math.round((1 - xRatio) * 100);
    slider.value = String(duskPct);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  };

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    stage.classList.add("is-scrubbing");
    stage.setPointerCapture?.(e.pointerId);
    scrub(e.clientX);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    scrub(e.clientX);
  });

  const end = () => {
    dragging = false;
    stage.classList.remove("is-scrubbing");
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
}

function initSmartCursor() {
  const cursor = document.getElementById("smart-cursor");
  if (!cursor) return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!fine || getPrefs().motion === "reduced") return;

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let raf = null;

  const targets = [
    [".gallery-item", "VIEW"],
    ["#arch-viewport", "ORBIT"],
    [".daylight-stage", "DRAG"],
    [".swatch-chip", "INSPECT"],
    [".nav-blueprint-link, .arch-blueprint-cta", "OPEN"],
  ];

  const loop = () => {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = null;
    }
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add("is-visible");

      let label = "";
      for (const [sel, text] of targets) {
        if (e.target.closest?.(sel)) {
          label = text;
          break;
        }
      }
      cursor.textContent = label;
      cursor.classList.toggle("has-label", Boolean(label));

      if (raf === null) raf = requestAnimationFrame(loop);
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    cursor.classList.remove("is-visible", "has-label");
  });
}

function initScrollToTopRing() {
  const btn = document.getElementById("scroll-top-btn");
  const fg = btn?.querySelector(".ring-fg");
  if (!btn || !fg) return;

  const circ = 125.66;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    btn.classList.toggle("is-show", window.scrollY > 640);
    fg.style.strokeDashoffset = (circ * (1 - p)).toFixed(2);
  };

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: getPrefs().motion === "reduced" ? "auto" : "smooth" });
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initCommandPalette() {
  const dialog = document.getElementById("cmd-palette");
  const input = document.getElementById("cmd-input");
  const listEl = document.getElementById("cmd-list");
  if (!dialog || !input || !listEl) return;

  const items = [
    { label: "Architecture Blueprint Studio", sub: "Floor plans, 8 build phases, tools, materials BOM & design", tag: "Blueprint", action: () => (window.location.href = "blueprint.html") },
    { label: "Sheet A-101 · Interactive Floor Plans", sub: "Site, Ground, Upper, Roof, Cross Section & Elevation", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a101") },
    { label: "Sheet A-102 · How to Build (8 Phases)", sub: "Step-by-step construction checklist", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a102") },
    { label: "Sheet A-103 · Household Items", sub: "Furniture, fixtures & appliances inventory", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a103") },
    { label: "Sheet A-104 · Construction Tools & PPE", sub: "Equipment with Buy vs Rent guide", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a104") },
    { label: "Sheet A-105 · Materials & BOM Estimator", sub: "Scale cement, rebar, masonry, glazing & solar", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a105") },
    { label: "Sheet A-106 · Layout & Lighting Design", sub: "Clearances, 60-30-10 palette & Kelvin simulator", tag: "Blueprint", action: () => (window.location.href = "blueprint.html#sheet-a106") },
    { label: "The Vision & Specs", sub: "Architectural manifesto & area counters", tag: "Section", action: () => jump("#vision") },
    { label: "3D Exploded Architecture Diagram", sub: "Orbit L01–L04 structural layers", tag: "Section", action: () => jump("#architecture-3d") },
    { label: "Architecture Chapters", sub: "Three editorial room spreads", tag: "Section", action: () => jump("#spaces") },
    { label: "Material System & Daylight Compare", sub: "6 macro finishes + Day/Blue-Hour scrubber", tag: "Section", action: () => jump("#materials") },
    { label: "Full Residence Lookbook", sub: "8 architectural frames with monograph viewer", tag: "Section", action: () => jump("#gallery") },
    { label: "Build Masterplan & Feature Specs", sub: "Timeline, allocation split & markdown export", tag: "Section", action: () => jump("#roadmap") },
    { label: "Owner Profile & Settings", sub: "Switch Theme Mood, sq ft / m² & Motion", tag: "Action", action: () => document.querySelector("[data-open-settings]")?.click() },
    ...DREAM_HOUSE.swatches.map((sw) => ({
      label: `${sw.name} (${sw.hex})`,
      sub: `${sw.category} · ${sw.placement}`,
      tag: "Material",
      action: () => {
        jump("#materials");
        const idx = DREAM_HOUSE.swatches.indexOf(sw);
        setTimeout(() => document.querySelector(`[data-swatch="${idx}"]`)?.click(), 420);
      },
    })),
    ...DREAM_HOUSE.architectureLayers.map((l) => ({
      label: `${l.code} · ${l.name}`,
      sub: l.elevation,
      tag: "3D Layer",
      action: () => {
        jump("#architecture-3d");
        setTimeout(() => document.querySelector(`[data-focus-layer="${l.id}"]`)?.click(), 420);
      },
    })),
  ];

  const jump = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });
  let activeIndex = 0;
  let currentList = items;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const render = () => {
    const q = input.value.trim().toLowerCase();
    currentList = q
      ? items.filter((it) => `${it.label} ${it.sub} ${it.tag}`.toLowerCase().includes(q))
      : items;
    activeIndex = Math.min(activeIndex, Math.max(0, currentList.length - 1));

    if (!currentList.length) {
      listEl.innerHTML = `<li class="cmd-empty">No matching destination found. Try "blueprint", "solar", or "kitchen".</li>`;
      return;
    }

    listEl.innerHTML = currentList
      .map(
        (it, i) => `
      <li>
        <button type="button" class="cmd-item${i === activeIndex ? " is-active" : ""}" data-cmd-idx="${i}">
          <span class="cmd-item-copy">
            <strong>${esc(it.label)}</strong>
            <small>${esc(it.sub)}</small>
          </span>
          <span class="cmd-item-tag">${esc(it.tag)}</span>
        </button>
      </li>`
      )
      .join("");

    listEl.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = currentList[Number(btn.dataset.cmdIdx)];
        dialog.close();
        picked?.action();
      });
    });
  };

  const open = () => {
    input.value = "";
    activeIndex = 0;
    render();
    if (!dialog.open) dialog.showModal();
    setTimeout(() => input.focus(), 20);
  };

  document.querySelectorAll("[data-open-cmd]").forEach((btn) => btn.addEventListener("click", open));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  input.addEventListener("input", () => {
    activeIndex = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % Math.max(1, currentList.length);
      render();
      listEl.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + Math.max(1, currentList.length)) % Math.max(1, currentList.length);
      render();
      listEl.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && currentList[activeIndex]) {
      e.preventDefault();
      const picked = currentList[activeIndex];
      dialog.close();
      picked.action();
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
