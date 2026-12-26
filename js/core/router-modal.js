import { PROJECTS } from "../data/projects.js";
import { trackEvent } from "./analytics.js";

/**
 * URL-hash backed case-study drawer (#work/<slug>) using native <dialog>.
 * Keeps WebGL context alive behind the modal with zero page reload.
 */
export function initProjectModal() {
  const dialog = document.getElementById("project-modal");
  if (!dialog) return { openProject: () => {} };

  let lastTrigger = null;

  const renderProject = (project) => {
    const metricsHtml = project.metrics
      .map(
        (m) => `
        <div class="modal-metric">
          <strong>${m.value}</strong>
          <span>${m.label}</span>
        </div>`
      )
      .join("");

    const tagsHtml = project.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    const deliverablesHtml = project.deliverables.map((d) => `<li>· ${d}</li>`).join("");

    dialog.innerHTML = `
      <div class="modal-header">
        <div>
          <span class="mono" style="font-size:0.75rem;color:var(--accent);letter-spacing:0.1em;">
            CASE ${project.index} · ${project.category.toUpperCase()} · ${project.year}
          </span>
          <h3 style="font-size:1.35rem;margin-top:0.2rem;">${project.title}</h3>
        </div>
        <button type="button" class="modal-close" aria-label="Close case study">✕</button>
      </div>
      <div class="modal-media">
        <img src="${project.image}" alt="${project.imageAlt}" loading="eager" />
      </div>
      <div class="modal-body">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
          <p style="font-size:var(--text-md);color:var(--text);max-width:58ch;">${project.summary}</p>
          <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);text-align:right;">
            <div>Client: <span style="color:var(--text-secondary);">${project.client}</span></div>
            <div>Timeline: <span style="color:var(--text-secondary);">${project.timeline}</span></div>
          </div>
        </div>

        <div class="modal-metrics">${metricsHtml}</div>

        <div class="modal-sections">
          <div class="modal-block">
            <h4>Challenge</h4>
            <p>${project.challenge}</p>
          </div>
          <div class="modal-block">
            <h4>Engineering Solution</h4>
            <p>${project.solution}</p>
          </div>
        </div>

        <div class="modal-block">
          <h4>Deliverables</h4>
          <ul style="display:flex;flex-wrap:wrap;gap:0.5rem 1.5rem;font-family:var(--font-mono);font-size:0.8rem;color:var(--text-secondary);">
            ${deliverablesHtml}
          </ul>
        </div>

        <div class="modal-actions">
          <div class="project-tags">${tagsHtml}</div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
            <a class="btn btn-secondary btn-sm" href="project.html?slug=${encodeURIComponent(project.slug)}">Standalone View</a>
            <a class="btn btn-primary btn-sm" href="#contact" data-close-and-scroll>Build Something Similar</a>
          </div>
        </div>
      </div>
    `;

    dialog.querySelector(".modal-close")?.addEventListener("click", closeModal);
    dialog.querySelector("[data-close-and-scroll]")?.addEventListener("click", () => {
      closeModal(false);
    });
  };

  const openProject = (slug, triggerEl = null) => {
    const project = PROJECTS.find((p) => p.slug === slug);
    if (!project) return;
    lastTrigger = triggerEl || document.activeElement;
    renderProject(project);
    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add("modal-open");
    }
    const nextHash = `#work/${project.slug}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
    trackEvent("case_study_open", { slug: project.slug });
  };

  const closeModal = (resetHash = true) => {
    if (dialog.open) {
      dialog.close();
    }
    document.body.classList.remove("modal-open");
    if (resetHash && window.location.hash.startsWith("#work/")) {
      history.replaceState(null, "", "#work");
    }
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus({ preventScroll: true });
    }
  };

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeModal();
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeModal();
  });

  const syncFromHash = () => {
    const match = window.location.hash.match(/^#work\/([a-z0-9-]+)$/i);
    if (match) {
      openProject(match[1]);
    }
  };

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  return { openProject, closeModal };
}
