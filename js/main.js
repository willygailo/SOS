import { DREAM_HOUSE } from "./data.js";
import { initHeroFlight } from "./hero-flight.js";
import { initGallery } from "./gallery.js";
import { initWishlist } from "./wishlist.js";
import { init3DCards } from "./ui-3d.js";
import { initArchDiagram } from "./arch-diagram.js";
import { initScrollChoreography } from "./scroll-choreography.js";
import { initFlagshipUX } from "./flagship-ux.js";
import { areaNumber, areaUnitLabel, getPrefs, initPreferencesDrawer } from "./preferences.js";

const SOCIAL_ICONS = {
  github: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A12 12 0 0 0 8.21 23.89c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.58A12 12 0 0 0 12 .5Z"/></svg>`,
  facebook: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z"/></svg>`,
};

function renderSocialLinks() {
  const socials = DREAM_HOUSE.socials || [];
  if (!socials.length) return;

  // Owner signature 2-column commercial social cards
  document.querySelectorAll("[data-social-cards]").forEach((host) => {
    host.innerHTML = socials
      .map(
        (s) => `
      <a class="social-card" href="${s.href}" target="_blank" rel="noopener noreferrer">
        <span class="social-card-icon">${SOCIAL_ICONS[s.id] || ""}</span>
        <span class="social-card-copy">
          <strong>${s.label}</strong>
          <small>${s.handle}</small>
          <em>${s.role}</em>
        </span>
        <span class="social-card-arrow" aria-hidden="true">↗</span>
      </a>`
      )
      .join("");
  });

  // Compact dark glass pills (Settings drawer + Mobile nav drawer)
  document.querySelectorAll("[data-social-pills]").forEach((host) => {
    host.innerHTML = socials
      .map(
        (s) => `
      <a class="social-pill" href="${s.href}" target="_blank" rel="noopener noreferrer">
        ${SOCIAL_ICONS[s.id] || ""}
        <span>${s.label}</span>
        <span aria-hidden="true">↗</span>
      </a>`
      )
      .join("");
  });

  // Circular footer brand icons
  document.querySelectorAll("[data-social-icons]").forEach((host) => {
    host.innerHTML = socials
      .map(
        (s) => `
      <a class="social-circle" href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} — ${s.handle}" title="${s.label}">
        ${SOCIAL_ICONS[s.id] || ""}
      </a>`
      )
      .join("");
  });

  // Footer Connect column list + Back to Top
  document.querySelectorAll("[data-social-list]").forEach((host) => {
    host.innerHTML =
      socials
        .map(
          (s) =>
            `<li><a class="footer-social-link" href="${s.href}" target="_blank" rel="noopener noreferrer">${SOCIAL_ICONS[s.id] || ""}<span>${s.label}</span><span class="ext-arrow" aria-hidden="true">↗</span></a></li>`
        )
        .join("") + `<li><a href="#hero">Back to Top ↑</a></li>`;
  });
}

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

  // Interactive tactile Material Sample Board
  const swatches = document.getElementById("swatch-row");
  const inspector = document.getElementById("material-inspector");
  const materials = document.getElementById("materials-grid");

  const renderCraftMatrix = (activeId = null) => {
    if (!materials) return;
    materials.innerHTML = DREAM_HOUSE.materials
      .map(
        (g, idx) => `
      <div class="amenity-group" data-reveal="pop" style="--stagger:${idx * 90}ms;">
        <h3>${g.group}</h3>
        <ul class="amenity-list">
          ${g.items
            .map((entry) => {
              const text = typeof entry === "string" ? entry : entry.text;
              const mat = typeof entry === "string" ? "" : entry.mat;
              const isMatch = Boolean(activeId && mat === activeId);
              return `<li class="${isMatch ? "is-mat-match" : ""}" data-mat="${mat}">${text}</li>`;
            })
            .join("")}
        </ul>
      </div>`
      )
      .join("");
  };

  renderCraftMatrix(DREAM_HOUSE.swatches[0]?.id);

  if (swatches) {
    let activeIdx = 0;

    const updateInspector = (sw, idx) => {
      if (!inspector) return;
      const num = String(idx + 1).padStart(2, "0");
      const tot = String(DREAM_HOUSE.swatches.length).padStart(2, "0");
      inspector.innerHTML = `
        <div class="mat-insp-media">
          <img class="mat-scene-img" src="${sw.scene}" alt="${sw.sceneLabel}" decoding="async" />
          <span class="mat-scene-badge"><strong>In Situ</strong> ${sw.sceneLabel}</span>
          <figure class="mat-loupe" aria-hidden="true">
            <img src="${sw.texture}" alt="" decoding="async" />
          </figure>
        </div>
        <div class="mat-insp-body">
          <div class="mat-insp-top">
            <span class="mat-insp-eyebrow">Sample ${num} / ${tot} · ${sw.category}</span>
            <span class="mat-hex-chip">
              <i style="background:${sw.hex};" aria-hidden="true"></i>${sw.hex}
            </span>
          </div>
          <h3 class="mat-insp-title">${sw.name}</h3>
          <p class="mat-insp-note">${sw.note}</p>
          <div class="mat-specs-grid">
            <div><span class="mat-spec-k">Finish</span><strong>${sw.finish}</strong></div>
            <div><span class="mat-spec-k">Placement</span><strong>${sw.placement}</strong></div>
            <div><span class="mat-spec-k">Aging &amp; Care</span><strong>${sw.aging}</strong></div>
          </div>
          <div class="mat-rooms">
            ${sw.rooms.map((r) => `<span class="mat-room-pill">${r}</span>`).join("")}
          </div>
          <div class="mat-actions">
            <button type="button" class="btn-primary mat-copy-btn" data-copy-hex="${sw.hex}">Copy Hex ${sw.hex}</button>
            <button type="button" class="btn-ghost-light mat-jump-btn" data-jump-layer="${sw.layerId}">Inspect Layer in 3D →</button>
          </div>
        </div>`;

      inspector.classList.remove("is-swapping");
      void inspector.offsetWidth;
      inspector.classList.add("is-swapping");

      inspector.querySelector("[data-copy-hex]")?.addEventListener("click", async (e) => {
        const hex = e.currentTarget.dataset.copyHex;
        try {
          await navigator.clipboard.writeText(hex);
          showToast(`Copied ${sw.name} (${hex})`);
        } catch {
          showToast(`Color code: ${hex}`);
        }
      });

      inspector.querySelector("[data-jump-layer]")?.addEventListener("click", (e) => {
        const layerId = e.currentTarget.dataset.jumpLayer;
        const archSection = document.getElementById("architecture-3d");
        archSection?.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => {
          document.querySelector(`[data-focus-layer="${layerId}"]`)?.click();
        }, 480);
      });

      // Highlight matching items in craft matrix without re-triggering reveal fade
      if (materials) {
        materials.querySelectorAll("[data-mat]").forEach((li) => {
          li.classList.toggle("is-mat-match", li.dataset.mat === sw.id);
        });
      }
    };

    swatches.innerHTML = DREAM_HOUSE.swatches
      .map(
        (sw, idx) => `
      <button
        type="button"
        role="option"
        aria-selected="${idx === 0}"
        class="swatch-chip${idx === 0 ? " is-active" : ""}"
        data-swatch="${idx}"
        data-reveal="pop"
        style="--stagger:${idx * 50}ms;"
      >
        <span class="swatch-thumb">
          <img src="${sw.texture}" alt="${sw.name} macro texture sample" loading="lazy" decoding="async" />
          <span class="swatch-cat-tag">${sw.category}</span>
        </span>
        <span class="swatch-info">
          <strong>${sw.name}</strong>
          <span class="swatch-hex-line"><i style="background:${sw.hex};" aria-hidden="true"></i>${sw.hex}</span>
        </span>
      </button>`
      )
      .join("");

    const selectSwatch = (idx) => {
      activeIdx = (idx + DREAM_HOUSE.swatches.length) % DREAM_HOUSE.swatches.length;
      swatches.querySelectorAll("[data-swatch]").forEach((b, i) => {
        const on = i === activeIdx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      updateInspector(DREAM_HOUSE.swatches[activeIdx], activeIdx);
    };

    swatches.querySelectorAll("[data-swatch]").forEach((btn) => {
      btn.addEventListener("click", () => selectSwatch(Number(btn.dataset.swatch || 0)));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = (activeIdx + 1) % DREAM_HOUSE.swatches.length;
          selectSwatch(next);
          swatches.querySelector(`[data-swatch="${next}"]`)?.focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prev = (activeIdx - 1 + DREAM_HOUSE.swatches.length) % DREAM_HOUSE.swatches.length;
          selectSwatch(prev);
          swatches.querySelector(`[data-swatch="${prev}"]`)?.focus();
        }
      });
    });

    // Delay toast binding until showToast exists by calling initial render after init
    queueMicrotask(() => updateInspector(DREAM_HOUSE.swatches[0], 0));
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
renderSocialLinks();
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
initFlagshipUX();
initMobileMenu();
initReveals();

document.querySelectorAll("[data-export-btn]").forEach((btn) => {
  btn.addEventListener("click", () => {
    wishlist.exportMarkdown();
    showToast("Downloaded my-dream-house-specs.md");
  });
});
