/**
 * Shared IntersectionObserver utilities for reveal animations,
 * active navigation highlights, and pausing offscreen WebGL rendering.
 */
export function initRevealObserver(reducedMotion = false) {
  const nodes = Array.from(document.querySelectorAll(".reveal"));
  if (!nodes.length) return;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  nodes.forEach((node) => io.observe(node));
}

export function observeVisibility(element, onChange) {
  if (!element || !("IntersectionObserver" in window)) {
    onChange(true);
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => onChange(entry.isIntersecting));
    },
    { threshold: 0.01 }
  );

  io.observe(element);
  return () => io.disconnect();
}

export function initActiveNavObserver(links) {
  if (!("IntersectionObserver" in window) || !links.length) return;

  const map = new Map();
  links.forEach((link) => {
    const id = link.getAttribute("href")?.replace("#", "");
    if (!id) return;
    const section = document.getElementById(id);
    if (section) map.set(section, link);
  });

  if (!map.size) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.remove("is-active"));
        const active = map.get(entry.target);
        if (active) active.classList.add("is-active");
      });
    },
    { rootMargin: "-35% 0px -50% 0px", threshold: 0 }
  );

  map.forEach((_, section) => io.observe(section));
}
