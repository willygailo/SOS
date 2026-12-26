import { CONFIG } from "../config.js";
import { SITE } from "../data/site.js";
import { trackEvent } from "../core/analytics.js";

export function renderContactAndFooter() {
  const section = document.getElementById("contact");
  if (section) {
    section.innerHTML = `
      <div class="container contact-grid">
        <div class="contact-info reveal">
          <span class="eyebrow">Start a Build</span>
          <h2 class="section-title">Ready to engineer your next flagship launch?</h2>
          <p class="section-lead">Share your goals, timeline, and whether you already have brand assets. Replies land within one business day.</p>
          <div class="contact-direct">
            <a class="contact-link" href="mailto:${CONFIG.contactEmail}">
              <span style="color:var(--accent);">→</span> ${CONFIG.contactEmail}
            </a>
            <span class="mono" style="font-size:var(--text-xs);color:var(--text-muted);">
              ${SITE.availability} · ${SITE.location}
            </span>
          </div>
        </div>

        <form class="glass-card contact-form reveal reveal-delay-1" id="contact-form" novalidate>
          <div class="hp-field" aria-hidden="true">
            <label for="company-website">Leave blank</label>
            <input id="company-website" name="website" type="text" tabindex="-1" autocomplete="off" />
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="cf-name">Name *</label>
              <input id="cf-name" name="name" type="text" class="form-input" placeholder="Alex Rivera" required autocomplete="name" />
              <span class="form-error" data-error="name"></span>
            </div>
            <div class="form-field">
              <label for="cf-email">Work Email *</label>
              <input id="cf-email" name="email" type="email" class="form-input" placeholder="alex@company.com" required autocomplete="email" />
              <span class="form-error" data-error="email"></span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="cf-type">Project Type</label>
              <select id="cf-type" name="projectType" class="form-select">
                <option value="3D Portfolio / Flagship Site">3D Portfolio / Flagship Site</option>
                <option value="Product Launch / Scroll Narrative">Product Launch / Scroll Narrative</option>
                <option value="Interactive WebGL Configurator">Interactive WebGL Configurator</option>
                <option value="Advisory / Performance Rescue">Advisory / Performance Rescue</option>
              </select>
            </div>
            <div class="form-field">
              <label for="cf-budget">Estimated Budget</label>
              <select id="cf-budget" name="budget" class="form-select">
                <option value="$5K – $10K">$5K – $10K</option>
                <option value="$10K – $20K" selected>$10K – $20K</option>
                <option value="$20K+">$20K+</option>
              </select>
            </div>
          </div>

          <div class="form-field">
            <label for="cf-message">Project Brief *</label>
            <textarea id="cf-message" name="message" class="form-textarea" placeholder="What are you launching, who is it for, and when do you want to go live?" required></textarea>
            <span class="form-error" data-error="message"></span>
          </div>

          <button type="submit" class="btn btn-primary" style="justify-self:start;">
            <span>Send Project Brief</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>

          <div id="form-status" class="form-status" role="status" aria-live="polite" hidden></div>
        </form>
      </div>
    `;

    const form = section.querySelector("#contact-form");
    const status = section.querySelector("#form-status");

    const setError = (field, message) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errEl = form.querySelector(`[data-error="${field}"]`);
      input?.classList.toggle("is-invalid", Boolean(message));
      if (errEl) errEl.textContent = message || "";
    };

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(form);
      if (String(data.get("website") || "").trim()) return; // honeypot

      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const message = String(data.get("message") || "").trim();
      let valid = true;

      if (name.length < 2) {
        setError("name", "Please enter your name.");
        valid = false;
      } else setError("name", "");

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("email", "Please enter a valid email address.");
        valid = false;
      } else setError("email", "");

      if (message.length < 16) {
        setError("message", "Share at least a quick sentence about your project.");
        valid = false;
      } else setError("message", "");

      if (!valid) {
        status.hidden = true;
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        if (CONFIG.formEndpoint) {
          const response = await fetch(CONFIG.formEndpoint, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: data,
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          status.className = "form-status is-success";
          status.textContent = "Brief received — expect a personal response within 24 hours.";
          form.reset();
        } else {
          status.className = "form-status is-success";
          status.textContent = `Preview mode: brief validated for ${name}. Add your Formspree/Web3Forms endpoint in js/config.js to deliver live inquiries, or email ${CONFIG.contactEmail} directly.`;
        }
        trackEvent("contact_submit", { type: data.get("projectType") });
      } catch {
        status.className = "form-status is-error";
        status.textContent = `Couldn't send automatically. Please email ${CONFIG.contactEmail} directly.`;
      } finally {
        status.hidden = false;
        submitBtn.disabled = false;
      }
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    const year = new Date().getFullYear();
    const linksHtml = SITE.socials
      .map(
        (s) =>
          `<a href="${s.href}"${s.href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${s.label}</a>`
      )
      .join("");

    footer.innerHTML = `
      <div class="container footer-inner">
        <a class="brand" href="#hero">
          <img src="${SITE.logo}" alt="" width="24" height="24" />
          <span>${SITE.brand}</span>
        </a>
        <div class="footer-links">
          ${linksHtml}
          <a href="#hero">Back to top ↑</a>
        </div>
        <span class="footer-note">© ${year} ${SITE.brand} · Zero-build HTML/CSS/JS + Three.js</span>
      </div>
    `;
  }
}
