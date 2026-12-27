/**
 * Tasteful CSS 3D choreography for flagship spreads, cards, swatches, and gallery tiles.
 */
export function init3DCards() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const selectors = [
    ".stat-card",
    ".amenity-group",
    ".gallery-item",
    ".review-card",
    ".timeline-step",
    ".wishlist-card",
    ".swatch-chip",
    ".host-media",
  ];

  const cards = Array.from(document.querySelectorAll(selectors.join(",")));
  if (!cards.length) return;

  cards.forEach((card) => {
    card.classList.add("card-3d");
    if (!card.querySelector(".card-3d-glint")) {
      const glint = document.createElement("span");
      glint.className = "card-3d-glint";
      glint.setAttribute("aria-hidden", "true");
      card.appendChild(glint);
    }
  });

  if (reduce || document.documentElement.dataset.motion === "reduced") {
    cards.forEach((c) => c.classList.add("is-3d-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-3d-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -28px 0px" }
  );
  cards.forEach((card) => io.observe(card));

  if (coarse) return;

  cards.forEach((card) => {
    const isLarge = card.matches(".spread-media, .wishlist-card, .host-media");
    const maxTilt = isLarge ? 3.5 : 6.0;
    let raf = null;

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      if (raf !== null) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.classList.add("is-tilting");
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--glint-x", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--glint-y", `${(py * 100).toFixed(1)}%`);
        raf = null;
      });
    });

    card.addEventListener("pointerleave", () => {
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}
