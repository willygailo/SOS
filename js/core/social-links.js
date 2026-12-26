const ICONS = {
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.27 5.68.42.36.79 1.06.79 2.15v3.18c0 .3.21.67.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46h1.6V4.94A22 22 0 0 0 14.27 4.8c-2.32 0-3.9 1.42-3.9 4.02V11H7.65v3h2.72v8h3.13Z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>`,
};

function externalAttrs(item) {
  return item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
}

export function renderSocialPills(items, { includeEmail = false } = {}) {
  const list = includeEmail ? items : items.filter((i) => i.id !== "email");
  return `
    <div class="social-pills" role="list" aria-label="Social profiles">
      ${list
        .map(
          (item) => `
        <a role="listitem" class="social-pill" href="${item.href}"${externalAttrs(item)} aria-label="${item.label}: ${item.handle}">
          <span class="social-pill-icon">${ICONS[item.id] || ""}</span>
          <span>${item.label}</span>
          <span class="social-pill-arrow" aria-hidden="true">↗</span>
        </a>`
        )
        .join("")}
    </div>`;
}

export function renderFooterSocialLinks(items) {
  return items
    .map(
      (item) => `
      <a class="footer-social-link" href="${item.href}"${externalAttrs(item)}>
        <span class="footer-social-icon">${ICONS[item.id] || ""}</span>
        <span>${item.label}</span>
      </a>`
    )
    .join("");
}
