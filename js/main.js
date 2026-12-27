import { DREAM_HOUSE } from "./data.js";
import { initHeroFlight } from "./hero-flight.js";
import { initGallery } from "./gallery.js";
import { initWishlist } from "./wishlist.js";
import { init3DCards } from "./ui-3d.js";
import { initArchDiagram } from "./arch-diagram.js";
import { initScrollChoreography } from "./scroll-choreography.js";
import { areaNumber, areaUnitLabel, getPrefs, initPreferencesDrawer } from "./preferences.js";

function renderSections() {
  const { unit } = getPrefs();

  // Kinetic marquee ribbon
  const marquee = document.getElementById("marquee-track");
  if (marquee) {
    const items = DREAM_HOUSE.marqueeItems
      .map((label) => `<span>${label}</span><i aria-hidden="true">◆</i>`)
      .join("");
    marquee.innerHTML = `<div class="marquee-group">${items}</div><div class="marquee-group" aria-hidden="true">${items}</div>`;
  }

  // Animated manifesto stats
  const stats = document.getElementById("stats-grid");
  if (stats) {
    stats.innerHTML = DREAM_HOUSE.overview.stats
      .map((s, idx) => {
        const display =
          s.type === "area"
            ? `${areaNumber(s.value, unit).toLocaleString("en-US")} <small>${areaUnitLabel(unit)}</small>`
            : s.pad
              ? String(s.value).padStart(s.pad, "0")
              : `${s.value}${s.suffix || ""}`;
        return `
      <div class="stat-card" data-reveal="pop" style="--stagger:${idx * 80}ms;">
        <div class="stat-value" data-stat-idx="${idx}">${display}</div>
        <div class="stat-label">${s.label}</div>
      </div>`;
      })
      .join("");
  }

  // Asymmetric magazine editorial room spreads (alternating slide-in!)
  const spaces = document.getElementById("spaces-grid");
  if (spaces) {
    spaces.innerHTML = DREAM_HOUSE.spaces
      .map(
        (f, i) => `
      <article class="spread-row${i % 2 === 1 ? " is-reverse" : ""}">
        <figure class="spread-media" data-reveal="${i % 2 === 0 ? "slide-left" : "slide-right"}">
          <img src="${f.image}" alt="${f.alt}" loading="lazy" decoding="async" />
        </figure>
        <div class="spread-copy" data-reveal="${i % 2 === 0 ? "slide-right" : "slide-left"}">
          <span class="spread-chapter">${f.chapter}</span>
          <h3>${f.title}</h3>
          <p>${f.copy}</p>
          <div class="spread-tags">
            ${f.tags.map((t, ti) => `<span class="spec-pill" style="--stagger:${ti * 60}ms;">${t}</span>`).join("")}
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  // Interactive clickable material swatches
  const swatches = document.getElementById("swatch-row");
  const swatchNote = document.getElementById("swatch-note-bar");
  if (swatches) {
    const updateNote = (sw) => {
      if (!swatchNote) return;
      swatchNote.innerHTML = `<div><strong>${sw.name}</strong> · <span style="opacity:0.75;">${sw.hex}</span></div><span>${sw.note}</span>`;
    };

    swatches.innerHTML = DREAM_HOUSE.swatches
      .map(
        (sw, idx) => `
      <button type="button" class="swatch-chip${idx === 0 ? " is-active" : ""}" data-swatch="${idx}" data-reveal="pop" style="--stagger:${idx * 55}ms;" aria-pressed="${idx === 0}">
        <span class="swatch-color" style="background:${sw.hex};" aria-hidden="true"></span>
        <div>
          <strong>${sw.name}</strong>
          <span>${sw.hex}</span>
        </div>
      </button>`
      )
      .join("");
    updateNote(DREAM_HOUSE.swatches[0]);

    swatches.querySelectorAll("[data-swatch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.swatch || 0);
        swatches.querySelectorAll("[data-swatch]").forEach((b, i) => {
          b.classList.toggle("is-active", i === idx);
          b.setAttribute("aria-pressed", String(i === idx));
        });
        updateNote(DREAM_HOUSE.swatches[idx]);
      });
    });
  }

  const materials = document.getElementById("materials-grid");
  if (materials) {
    materials.innerHTML = DREAM_HOUSE.materials
      .map(
        (g, idx) => `
      <div class="amenity-group" data-reveal="pop" style="--stagger:${idx * 90}ms;">
        <h3>${g.group}</h3>
        <ul class="amenity-list">
          ${g.items.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  // Budget allocation stacked bar (illustrative percentages)
  const budgetBar = document.getElementById("budget-bar");
  const budgetLegend = document.getElementById("budget-legend");
  if (budgetBar && budgetLegend) {
    budgetBar.innerHTML = DREAM_HOUSE.budgetAllocation
      .map(
        (b) =>
          `<span class="budget-seg" style="width:${b.pct}%;background:${b.color};" title="${b.label}: ${b.pct}%"></span>`
      )
      .join("");
    budgetLegend.innerHTML = DREAM_HOUSE.budgetAllocation
      .map(
        (b) => `
      <div class="budget-item">
        <span class="budget-swatch" style="background:${b.color};" aria-hidden="true"></span>
        <div>
          <strong>${b.pct}% · ${b.label}</strong>
          <span>${b.detail}</span>
        </div>
      </div>`
      )
      .join("");
  }

  const rituals = document.getElementById("rituals-grid");
  if (rituals) {
    rituals.innerHTML = DREAM_HOUSE.rituals
      .map(
        (r, idx) => `
      <article class="review-card" data-reveal="pop" style="--stagger:${idx * 100}ms;">
        <span class="ritual-time">${r.time}</span>
        <blockquote>${r.title}</blockquote>
        <p style="font-size:var(--text-sm);">${r.copy}</p>
      </article>`
      )
      .join("");
  }

  // Horizontal commercial masterplan timeline
  const roadmap = document.getElementById("roadmap-timeline");
  if (roadmap) {
    roadmap.innerHTML = DREAM_HOUSE.roadmap
      .map(
        (m, idx) => `
      <article class="timeline-step${m.status !== "Future Build" ? " is-complete" : ""}" data-reveal="pop" style="--stagger:${idx * 90}ms;">
        <span class="timeline-dot" aria-hidden="true"></span>
        <span class="timeline-phase">${m.step}</span>
        <h3>${m.title}</h3>
        <p>${m.note}</p>
        <span class="timeline-badge${m.status !== "Future Build" ? " is-done" : ""}">${m.status}</span>
      </article>`
      )
      .join("");
  }
}

function createToast() {
  const toast = document.getElementById("share-toast");
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-show"), 2600);
  };
  return showToast;
}

function initShareButtons(showToast) {
  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied — share your vision");
    } catch {
      showToast("Copy URL from address bar to share");
    }
  };
  document.querySelectorAll("[data-share-btn]").forEach((btn) => {
    btn.addEventListener("click", copyShare);
  });
  return copyShare;
}

function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const closeBtn = drawer?.querySelector(".drawer-close");
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("has-modal-open", open);
  };

  toggle.addEventListener("click", () => setOpen(true));
  closeBtn?.addEventListener("click", () => setOpen(false));
  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) setOpen(false);
  });
}

function initReveals() {
  const nodes = document.querySelectorAll(".reveal, [data-reveal]");
  const reduce = getPrefs().motion === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
  );
  nodes.forEach((n) => io.observe(n));
}

renderSections();
const showToast = createToast();
const copyShare = initShareButtons(showToast);
const wishlist = initWishlist();
initPreferencesDrawer({
  onExportSpecs: () => {
    wishlist.exportMarkdown();
    showToast("Downloaded my-dream-house-specs.md");
  },
  onResetSpecs: () => {
    wishlist.reset();
    showToast("Preferences & specs reset to defaults");
  },
  onCopyShare: copyShare,
});
initHeroFlight();
initGallery();
initArchDiagram();
init3DCards();
initScrollChoreography();
initMobileMenu();
initReveals();

document.querySelectorAll("[data-export-btn]").forEach((btn) => {
  btn.addEventListener("click", () => {
    wishlist.exportMarkdown();
    showToast("Downloaded my-dream-house-specs.md");
  });
});
