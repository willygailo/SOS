import { PROJECTS, PROJECT_CATEGORIES } from "../data/projects.js";

/**
 * Selected Work section with category filter chips, subtle 3D pointer-tilt,
 * and modal drawer deep-linking.
 */
export function renderWorkShowcase({ openProject, reducedMotion = false }) {
  const section = document.getElementById("work");
  if (!section) return;

  let activeCategory = "All";

  const filterHtml = PROJECT_CATEGORIES.map(
    (cat) => `
      <button type="button" class="filter-chip${cat === "All" ? " is-active" : ""}" data-filter="${cat}" aria-pressed="${cat === "All"}">
        ${cat}
      </button>`
  ).join("");

  section.innerHTML = `
    <div class="container">
      <div class="section-header-row section-header">
        <div style="display:grid;gap:1rem;">
          <span class="eyebrow">Selected Work</span>
          <h2 class="section-title">Flagship builds engineered to convert.</h2>
        </div>
        <div class="filter-group" role="group" aria-label="Filter projects by discipline">
          ${filterHtml}
        </div>
      </div>
      <div class="work-grid" id="work-grid"></div>
    </div>
  `;

  const grid = section.querySelector("#work-grid");

  const bindTilt = (card) => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1100px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 5.2).toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  };

  const renderCards = () => {
    const filtered =
      activeCategory === "All"
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeCategory);

    grid.innerHTML = filtered
      .map(
        (p) => `
        <article class="project-card reveal is-visible" data-slug="${p.slug}">
          <div class="project-thumb">
            <img src="${p.image}" alt="${p.imageAlt}" loading="lazy" decoding="async" />
            <span class="project-index">${p.index}</span>
            <span class="project-outcome-badge">${p.outcomeBadge}</span>
          </div>
          <div class="project-content">
            <div class="project-meta">
              <span>${p.category}</span>
              <span>${p.year}</span>
            </div>
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
            <div class="project-footer">
              <div class="project-tags">
                ${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
              </div>
              <button type="button" class="project-open-btn" data-open-slug="${p.slug}" aria-label="Open ${p.title} case study">
                Case Study
              </button>
            </div>
          </div>
        </article>`
      )
      .join("");

    grid.querySelectorAll(".project-card").forEach((card) => {
      bindTilt(card);
      card.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-open-slug]");
        const slug = btn ? btn.dataset.openSlug : card.dataset.slug;
        openProject(slug, btn || card.querySelector("[data-open-slug]"));
      });
    });
  };

  section.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategory = chip.dataset.filter;
      section.querySelectorAll("[data-filter]").forEach((c) => {
        const active = c.dataset.filter === activeCategory;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      renderCards();
    });
  });

  renderCards();
}
