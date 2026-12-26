import { TESTIMONIALS } from "../data/testimonials.js";

export function renderTestimonials() {
  const section = document.getElementById("testimonials");
  if (!section) return;

  const cardsHtml = TESTIMONIALS.map(
    (t, idx) => `
    <article class="glass-card testimonial-card reveal reveal-delay-${Math.min(idx, 2)}">
      <span class="testimonial-metric">${t.metric}</span>
      <blockquote class="testimonial-quote">“${t.quote}”</blockquote>
      <div class="testimonial-author">
        <strong>${t.author}</strong>
        <span>${t.role}</span>
      </div>
    </article>`
  ).join("");

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">Client Proof</span>
        <h2 class="section-title">Built for teams measured on outcome, not hype.</h2>
      </div>
      <div class="testimonials-grid">${cardsHtml}</div>
    </div>
  `;
}
