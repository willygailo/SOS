import { SITE } from "../data/site.js";

/**
 * Renders the 4-beat Hero HUD chapters, metrics strip, and mode toggle pill.
 */
export function renderHeroHud({ initialMode, onModeChange }) {
  const hud = document.getElementById("hero-hud");
  if (!hud) return { update: () => {}, setModeLabel: () => {} };

  const chaptersHtml = SITE.heroChapters
    .map((ch, idx) => {
      const headingTag = ch.tag === "h1" ? "h1" : "h2";
      const ctasHtml = ch.ctas.length
        ? `<div class="hero-cta-row">
            ${ch.ctas
              .map(
                (cta) => `
              <a class="btn btn-${cta.variant}" href="${cta.href}">
                <span>${cta.label}</span>
                ${
                  cta.variant === "primary"
                    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
                    : ""
                }
              </a>`
              )
              .join("")}
          </div>`
        : "";

      return `
        <article class="hero-chapter${idx === 0 ? " is-active" : ""}" data-chapter="${idx}">
          <span class="eyebrow">${ch.index} · ${ch.eyebrow}</span>
          <${headingTag}>${ch.title}</${headingTag}>
          <p>${ch.copy}</p>
          ${ctasHtml}
        </article>`;
    })
    .join("");

  const dotsHtml = SITE.heroChapters
    .map((_, idx) => `<span class="hero-dot${idx === 0 ? " is-active" : ""}" data-dot="${idx}"></span>`)
    .join("");

  hud.innerHTML = `
    <div class="container hero-top-meta">
      <span class="mono" style="font-size:var(--text-2xs);color:var(--text-muted);letter-spacing:0.12em;">
        ${SITE.brand.toUpperCase()} // ${SITE.location.toUpperCase()}
      </span>
      <div class="hero-mode-badge" role="group" aria-label="Hero render mode">
        <button type="button" data-mode-btn="hybrid" class="mode-opt">HYBRID</button>
        <span aria-hidden="true" style="opacity:0.3;">/</span>
        <button type="button" data-mode-btn="3d" class="mode-opt">3D</button>
        <span aria-hidden="true" style="opacity:0.3;">/</span>
        <button type="button" data-mode-btn="video" class="mode-opt">VIDEO</button>
      </div>
    </div>

    <div class="container hero-stage">${chaptersHtml}</div>

    <div class="container hero-bottom-bar">
      <div class="hero-progress-wrap">
        <span class="mono" data-progress-label style="font-size:var(--text-2xs);color:var(--accent);min-width:2.6rem;">00%</span>
        <div class="hero-progress-track" aria-hidden="true">
          <div class="hero-progress-fill"></div>
        </div>
        <div class="hero-chapter-dots" aria-hidden="true">${dotsHtml}</div>
      </div>
      <div class="hero-scroll-hint" aria-hidden="true">
        <span>Scroll to dissect</span>
        <span class="scroll-line"></span>
      </div>
    </div>
  `;

  // Render metrics strip right after hero
  const metricsEl = document.getElementById("metrics");
  if (metricsEl) {
    metricsEl.innerHTML = `
      <div class="container metrics-grid">
        ${SITE.metrics
          .map(
            (m, i) => `
          <div class="metric-item reveal reveal-delay-${Math.min(i, 3)}">
            <div class="metric-value">${m.value}<span>${m.suffix}</span></div>
            <div class="metric-label">${m.label}</div>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  const chapterEls = Array.from(hud.querySelectorAll("[data-chapter]"));
  const dotEls = Array.from(hud.querySelectorAll("[data-dot]"));
  const progressLabel = hud.querySelector("[data-progress-label]");
  const modeBtns = Array.from(hud.querySelectorAll("[data-mode-btn]"));

  const setModeActive = (mode) => {
    modeBtns.forEach((btn) => {
      const active = btn.dataset.modeBtn === mode;
      btn.style.color = active ? "var(--accent)" : "var(--text-muted)";
      btn.style.fontWeight = active ? "600" : "400";
      btn.setAttribute("aria-pressed", String(active));
    });
  };

  setModeActive(initialMode);
  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.modeBtn;
      setModeActive(next);
      onModeChange?.(next);
    });
  });

  const thresholds = [0.27, 0.57, 0.83];

  return {
    update(progress) {
      hud.style.setProperty("--scroll-p", progress.toFixed(4));
      if (progressLabel) {
        progressLabel.textContent = `${String(Math.round(progress * 100)).padStart(2, "0")}%`;
      }

      let activeIdx = 0;
      if (progress >= thresholds[2]) activeIdx = 3;
      else if (progress >= thresholds[1]) activeIdx = 2;
      else if (progress >= thresholds[0]) activeIdx = 1;

      chapterEls.forEach((el, i) => el.classList.toggle("is-active", i === activeIdx));
      dotEls.forEach((el, i) => el.classList.toggle("is-active", i === activeIdx));
    },
    setModeLabel: setModeActive,
    setVideoAvailable(available) {
      const videoBtn = hud.querySelector('[data-mode-btn="video"]');
      if (videoBtn && !available) {
        videoBtn.disabled = true;
        videoBtn.title = "Drop hero-scroll.mp4 into assets/video/ to enable";
        videoBtn.style.opacity = "0.35";
        videoBtn.style.cursor = "not-allowed";
      }
    },
  };
}
