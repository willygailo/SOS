import { FAQ_ITEMS } from "../data/faq.js";

export function renderFaq() {
  const section = document.getElementById("faq");
  if (!section) return;

  const itemsHtml = FAQ_ITEMS.map(
    (item, idx) => `
    <div class="faq-item reveal">
      <button
        type="button"
        class="faq-trigger"
        id="faq-btn-${idx}"
        aria-expanded="${idx === 0 ? "true" : "false"}"
        aria-controls="faq-panel-${idx}"
      >
        <span>${item.q}</span>
        <span class="faq-icon" aria-hidden="true"></span>
      </button>
      <div
        class="faq-panel${idx === 0 ? " is-open" : ""}"
        id="faq-panel-${idx}"
        role="region"
        aria-labelledby="faq-btn-${idx}"
      >
        <div class="faq-panel-inner">
          <p>${item.a}</p>
        </div>
      </div>
    </div>`
  ).join("");

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">FAQ</span>
        <h2 class="section-title">Clear answers before we write a line of code.</h2>
      </div>
      <div class="faq-list">${itemsHtml}</div>
    </div>
  `;

  section.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? section.querySelector(`#${panelId}`) : null;
      btn.setAttribute("aria-expanded", String(!expanded));
      panel?.classList.toggle("is-open", !expanded);
    });
  });
}
