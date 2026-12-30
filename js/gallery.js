import { DREAM_HOUSE } from "./data.js";

export function initGallery() {
  const grid = document.getElementById("gallery-grid");
  const lightbox = document.getElementById("gallery-lightbox");
  if (!grid || !lightbox) return;

  let activeIdx = 0;

  grid.innerHTML = DREAM_HOUSE.gallery
    .map(
      (item, idx) => `
      <button type="button" class="gallery-item${item.wide ? " is-wide" : ""}" data-idx="${idx}" aria-label="View photo: ${item.caption}">
        <img src="${item.src}" alt="${item.caption}" loading="lazy" decoding="async" />
        <span class="gallery-tag">${item.tag || "View"}</span>
        <span class="gallery-caption">${item.caption}</span>
      </button>`
    )
    .join("");

  const renderLightbox = () => {
    const item = DREAM_HOUSE.gallery[activeIdx];
    const num = String(activeIdx + 1).padStart(2, "0");
    const tot = String(DREAM_HOUSE.gallery.length).padStart(2, "0");

    lightbox.innerHTML = `
      <div class="lightbox-inner">
        <div class="lightbox-stage">
          <img src="${item.src}" alt="${item.caption}" />
        </div>
        <div class="lightbox-bar">
          <div class="lightbox-meta">
            <small>Frame ${num} / ${tot} · ${item.tag || "View"}</small>
            <strong>${item.caption}</strong>
          </div>
          <div class="lightbox-actions">
            <a class="lightbox-bp-link" href="blueprint.html#sheet-a101">Inspect Blueprint ↗</a>
            <button type="button" class="lightbox-btn" data-prev aria-label="Previous photo">←</button>
            <button type="button" class="lightbox-btn" data-next aria-label="Next photo">→</button>
            <button type="button" class="lightbox-btn" data-close aria-label="Close gallery">✕</button>
          </div>
        </div>
        <div class="lightbox-filmstrip" aria-label="Gallery filmstrip">
          ${DREAM_HOUSE.gallery
            .map(
              (g, i) => `
            <button type="button" class="lb-thumb${i === activeIdx ? " is-active" : ""}" data-jump-lb="${i}" aria-label="View ${g.caption}">
              <img src="${g.src}" alt="" loading="lazy" />
            </button>`
            )
            .join("")}
        </div>
      </div>`;

    lightbox.querySelector("[data-prev]")?.addEventListener("click", () => {
      activeIdx = (activeIdx - 1 + DREAM_HOUSE.gallery.length) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    });
    lightbox.querySelector("[data-next]")?.addEventListener("click", () => {
      activeIdx = (activeIdx + 1) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    });
    lightbox.querySelector("[data-close]")?.addEventListener("click", () => lightbox.close());
    lightbox.querySelectorAll("[data-jump-lb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeIdx = Number(btn.dataset.jumpLb || 0);
        renderLightbox();
      });
    });
    lightbox.querySelector(".lb-thumb.is-active")?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  let touchStartX = 0;
  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(dx) < 48) return;
    activeIdx = dx < 0
      ? (activeIdx + 1) % DREAM_HOUSE.gallery.length
      : (activeIdx - 1 + DREAM_HOUSE.gallery.length) % DREAM_HOUSE.gallery.length;
    renderLightbox();
  }, { passive: true });

  grid.querySelectorAll("[data-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeIdx = Number(btn.dataset.idx || 0);
      renderLightbox();
      if (!lightbox.open) lightbox.showModal();
    });
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  window.addEventListener("keydown", (e) => {
    if (!lightbox.open) return;
    if (e.key === "ArrowRight") {
      activeIdx = (activeIdx + 1) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    } else if (e.key === "ArrowLeft") {
      activeIdx = (activeIdx - 1 + DREAM_HOUSE.gallery.length) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    }
  });
}
