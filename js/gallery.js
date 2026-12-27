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
    lightbox.innerHTML = `
      <div class="lightbox-inner">
        <img src="${item.src}" alt="${item.caption}" />
        <div class="lightbox-bar">
          <span>${activeIdx + 1} / ${DREAM_HOUSE.gallery.length} — ${item.caption}</span>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="lightbox-btn" data-prev aria-label="Previous photo">←</button>
            <button type="button" class="lightbox-btn" data-next aria-label="Next photo">→</button>
            <button type="button" class="lightbox-btn" data-close aria-label="Close gallery">✕</button>
          </div>
        </div>
      </div>
    `;
    lightbox.querySelector("[data-prev]")?.addEventListener("click", () => {
      activeIdx = (activeIdx - 1 + DREAM_HOUSE.gallery.length) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    });
    lightbox.querySelector("[data-next]")?.addEventListener("click", () => {
      activeIdx = (activeIdx + 1) % DREAM_HOUSE.gallery.length;
      renderLightbox();
    });
    lightbox.querySelector("[data-close]")?.addEventListener("click", () => lightbox.close());
  };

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
