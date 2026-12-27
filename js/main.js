import { DREAM_HOUSE } from "./data.js";
import { initHeroFlight } from "./hero-flight.js";
import { initGallery } from "./gallery.js";
import { initWishlist } from "./wishlist.js";
import { init3DCards } from "./ui-3d.js";

function renderSections() {
  const stats = document.getElementById("stats-grid");
  if (stats) {
    stats.innerHTML = DREAM_HOUSE.overview.stats
      .map(
        (s) => `
      <div class="stat-card">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
      </div>`
      )
      .join("");
  }

  // Asymmetric magazine editorial room spreads
  const spaces = document.getElementById("spaces-grid");
  if (spaces) {
    spaces.innerHTML = DREAM_HOUSE.spaces
      .map(
        (f, i) => `
      <article class="spread-row${i % 2 === 1 ? " is-reverse" : ""}">
        <figure class="spread-media">
          <img src="${f.image}" alt="${f.alt}" loading="lazy" decoding="async" />
        </figure>
        <div class="spread-copy reveal">
          <span class="spread-chapter">${f.chapter}</span>
          <h3>${f.title}</h3>
          <p>${f.copy}</p>
          <div class="spread-tags">
            ${f.tags.map((t) => `<span class="spec-pill">${t}</span>`).join("")}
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
      <button type="button" class="swatch-chip${idx === 0 ? " is-active" : ""}" data-swatch="${idx}" aria-pressed="${idx === 0}">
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
        (g) => `
      <div class="amenity-group">
        <h3>${g.group}</h3>
        <ul class="amenity-list">
          ${g.items.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  const rituals = document.getElementById("rituals-grid");
  if (rituals) {
    rituals.innerHTML = DREAM_HOUSE.rituals
      .map(
        (r) => `
      <article class="review-card">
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
        (m) => `
      <article class="timeline-step${m.status !== "Future Build" ? " is-complete" : ""}">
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

function initShareButton() {
  const toast = document.getElementById("share-toast");
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-show"), 2600);
  };

  document.querySelectorAll("[data-share-btn]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Link copied — share your vision");
      } catch {
        showToast("Copy URL from address bar to share");
      }
    });
  });
}

function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const closeBtn = drawer?.querySelector(".drawer-close");
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle.addEventListener("click", () => setOpen(true));
  closeBtn?.addEventListener("click", () => setOpen(false));
  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) setOpen(false);
  });
}

function initReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    { threshold: 0.12 }
  );
  nodes.forEach((n) => io.observe(n));
}

renderSections();
initHeroFlight();
initGallery();
initWishlist();
init3DCards();
initShareButton();
initMobileMenu();
initReveals();
