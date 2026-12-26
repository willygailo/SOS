import { SITE } from "../data/site.js";
import { renderSocialPills } from "../core/social-links.js";

export function renderProcess() {
  const section = document.getElementById("process");
  if (!section) return;

  const stepsHtml = SITE.process
    .map(
      (step, idx) => `
      <article class="process-step reveal${idx === 0 ? " is-active" : ""}" data-step="${idx}">
        <span class="process-num">${step.num}</span>
        <div>
          <h3>${step.title}</h3>
          <p>${step.description}</p>
          <span class="process-deliverable">${step.deliverable}</span>
        </div>
      </article>`
    )
    .join("");

  section.innerHTML = `
    <div class="container process-layout">
      <div class="process-sticky reveal">
        <span class="eyebrow">How It Ships</span>
        <h2 class="section-title">From zero to flagship in four disciplined sprints.</h2>
        <p class="section-lead">No bloated agencies, no mystery retainers. You approve the narrative, hero frame, and interactive build at each gate.</p>
        <div class="process-rail-track" aria-hidden="true">
          <div class="process-rail-fill" id="process-rail-fill"></div>
        </div>
      </div>
      <div class="process-list">${stepsHtml}</div>
    </div>
  `;

  const steps = Array.from(section.querySelectorAll("[data-step]"));
  const railFill = section.querySelector("#process-rail-fill");

  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const idx = Number(entry.target.dataset.step || 0);
        steps.forEach((el, i) => el.classList.toggle("is-active", i === idx));
        const pct = (idx + 1) / Math.max(1, steps.length);
        railFill?.style.setProperty("--process-p", pct.toFixed(2));
      });
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
  );

  steps.forEach((el) => io.observe(el));
}

export function renderAbout() {
  const section = document.getElementById("about");
  if (!section) return;

  const { about } = SITE;
  const paragraphs = about.paragraphs.map((p) => `<p>${p}</p>`).join("");
  const caps = about.capabilities
    .map(
      (c) => `
      <div class="capability-box">
        <h4>${c.title}</h4>
        <p>${c.desc}</p>
      </div>`
    )
    .join("");

  section.innerHTML = `
    <div class="container about-grid">
      <figure class="about-media reveal">
        <img src="${about.image}" alt="${about.imageAlt}" loading="lazy" decoding="async" />
        <figcaption class="about-caption">
          <span>${about.captionLeft}</span>
          <span style="color:var(--accent);">${about.captionRight}</span>
        </figcaption>
      </figure>
      <div class="about-copy reveal reveal-delay-1">
        <span class="eyebrow">${about.eyebrow}</span>
        <h2 class="section-title">${about.title}</h2>
        ${paragraphs}
        <div class="capability-grid">${caps}</div>
        ${renderSocialPills(SITE.socials)}
      </div>
    </div>
  `;
}
