import { SITE } from "../data/site.js";
import { initActiveNavObserver } from "../core/observer.js";

export function renderHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const navHtml = SITE.nav
    .map((item) => `<a href="${item.href}" data-nav-link>${item.label}</a>`)
    .join("");

  header.innerHTML = `
    <div class="container header-inner">
      <a class="brand" href="#hero" aria-label="${SITE.brand} home">
        <img src="${SITE.logo}" alt="" width="28" height="28" />
        <span>${SITE.brand}</span>
      </a>
      <nav class="nav-links" aria-label="Primary">${navHtml}</nav>
      <div class="header-actions">
        <span class="status-pill" aria-label="Availability status">
          <span class="status-dot" aria-hidden="true"></span>
          <span>${SITE.availability}</span>
        </span>
        <a class="btn btn-primary btn-sm" href="#contact">Start a Project</a>
        <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <line x1="4" y1="8" x2="20" y2="8" />
            <line x1="4" y1="16" x2="20" y2="16" />
          </svg>
        </button>
      </div>
    </div>
  `;

  // Mobile drawer
  const drawer = document.createElement("nav");
  drawer.id = "mobile-drawer";
  drawer.className = "mobile-drawer";
  drawer.setAttribute("aria-label", "Mobile navigation");
  drawer.innerHTML = `
    <button class="drawer-close" type="button" aria-label="Close menu">✕</button>
    ${navHtml}
    <a class="btn btn-primary" href="#contact" style="align-self:flex-start;margin-top:0.5rem;">Start a Project</a>
  `;
  document.body.appendChild(drawer);

  const toggle = header.querySelector(".menu-toggle");
  const closeBtn = drawer.querySelector(".drawer-close");

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("modal-open", open);
    if (open) {
      drawer.querySelector("a")?.focus();
    } else {
      toggle?.focus({ preventScroll: true });
    }
  };

  toggle?.addEventListener("click", () => setOpen(true));
  closeBtn?.addEventListener("click", () => setOpen(false));
  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setOpen(false);
    }
  });

  // Scroll blur state
  const updateScrolled = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", updateScrolled, { passive: true });
  updateScrolled();

  initActiveNavObserver(Array.from(header.querySelectorAll("[data-nav-link]")));
}
