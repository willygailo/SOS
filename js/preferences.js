/**
 * Owner Profile, Theme Mood, Unit System (sq ft / m²), and Motion Preferences.
 * Persists locally in localStorage — zero external servers.
 */
const PREFS_KEY = "mdh-preferences-v1";

const DEFAULTS = {
  theme: "signature", // "signature" | "daylight" | "blueprint"
  unit: "sqft", // "sqft" | "sqm"
  motion: "cinematic", // "cinematic" | "subtle" | "reduced"
  ownerNote: "Quiet ridge house built around natural light, honest timber, and room for deep work.",
};

const listeners = new Set();

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        theme: ["signature", "daylight", "blueprint"].includes(parsed.theme) ? parsed.theme : DEFAULTS.theme,
        unit: ["sqft", "sqm"].includes(parsed.unit) ? parsed.unit : DEFAULTS.unit,
        motion: ["cinematic", "subtle", "reduced"].includes(parsed.motion) ? parsed.motion : DEFAULTS.motion,
        ownerNote: typeof parsed.ownerNote === "string" ? parsed.ownerNote.slice(0, 180) : DEFAULTS.ownerNote,
      };
    }
  } catch {
    // Fallback to defaults
  }
  const prefersReduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return { ...DEFAULTS, motion: prefersReduce ? "reduced" : DEFAULTS.motion };
}

let state = loadPrefs();

function applyToDom() {
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  root.dataset.motion = state.motion;
  root.dataset.unit = state.unit;
}

function save() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function getPrefs() {
  return { ...state };
}

export function updatePrefs(patch) {
  state = { ...state, ...patch };
  save();
  applyToDom();
  listeners.forEach((fn) => fn(getPrefs()));
}

export function onPrefsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function formatArea(sqft, unit = state.unit) {
  if (unit === "sqm") {
    return `${Math.round(sqft * 0.092903)} m²`;
  }
  return `${sqft.toLocaleString("en-US")} sq ft`;
}

export function areaNumber(sqft, unit = state.unit) {
  return unit === "sqm" ? Math.round(sqft * 0.092903) : sqft;
}

export function areaUnitLabel(unit = state.unit) {
  return unit === "sqm" ? "m²" : "sq ft";
}

export function initPreferencesDrawer({ onExportSpecs, onResetSpecs, onCopyShare }) {
  applyToDom();

  const drawer = document.getElementById("settings-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const openBtns = document.querySelectorAll("[data-open-settings]");
  const closeBtn = drawer?.querySelector("[data-close-settings]");
  if (!drawer || !backdrop) return;

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("has-modal-open", open);
    openBtns.forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) {
      closeBtn?.focus({ preventScroll: true });
    }
  };

  openBtns.forEach((btn) => btn.addEventListener("click", () => setOpen(true)));
  closeBtn?.addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) setOpen(false);
  });

  // Sync segmented controls
  const syncControls = (prefs) => {
    drawer.querySelectorAll("[data-pref-theme]").forEach((btn) => {
      const active = btn.dataset.prefTheme === prefs.theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    drawer.querySelectorAll("[data-pref-unit]").forEach((btn) => {
      const active = btn.dataset.prefUnit === prefs.unit;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    drawer.querySelectorAll("[data-pref-motion]").forEach((btn) => {
      const active = btn.dataset.prefMotion === prefs.motion;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    const noteEl = drawer.querySelector("#owner-note-input");
    if (noteEl && noteEl !== document.activeElement) {
      noteEl.value = prefs.ownerNote;
    }
    const notePreview = document.getElementById("profile-note-preview");
    if (notePreview) notePreview.textContent = prefs.ownerNote;
  };

  drawer.querySelectorAll("[data-pref-theme]").forEach((btn) => {
    btn.addEventListener("click", () => updatePrefs({ theme: btn.dataset.prefTheme }));
  });
  drawer.querySelectorAll("[data-pref-unit]").forEach((btn) => {
    btn.addEventListener("click", () => updatePrefs({ unit: btn.dataset.prefUnit }));
  });
  drawer.querySelectorAll("[data-pref-motion]").forEach((btn) => {
    btn.addEventListener("click", () => updatePrefs({ motion: btn.dataset.prefMotion }));
  });

  const noteInput = drawer.querySelector("#owner-note-input");
  noteInput?.addEventListener("input", () => {
    updatePrefs({ ownerNote: noteInput.value.trim() || DEFAULTS.ownerNote });
  });

  drawer.querySelector("[data-action-export]")?.addEventListener("click", () => {
    onExportSpecs?.();
  });
  drawer.querySelector("[data-action-share]")?.addEventListener("click", () => {
    onCopyShare?.();
  });
  drawer.querySelector("[data-action-reset]")?.addEventListener("click", () => {
    onResetSpecs?.();
    updatePrefs({ ...DEFAULTS });
  });

  syncControls(getPrefs());
  onPrefsChange(syncControls);
}
