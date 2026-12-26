/**
 * Single passive scroll listener + damped rAF loop emitting normalized progress [0..1]
 * for a pinned scroll track element. Avoids layout thrash inside requestAnimationFrame.
 */
export function createScrollEngine(
  sectionEl,
  { damping = 0.085, reducedMotion = false, onUpdate }
) {
  let target = 0;
  let current = 0;
  let bounds = { top: 0, span: 1 };
  let rafId = null;

  const measure = () => {
    const rect = sectionEl.getBoundingClientRect();
    bounds.top = window.scrollY + rect.top;
    bounds.span = Math.max(1, sectionEl.offsetHeight - window.innerHeight);
  };

  const emit = (p) => {
    if (typeof onUpdate === "function") onUpdate(p);
  };

  const tick = () => {
    current += (target - current) * damping;
    if (Math.abs(target - current) < 0.0006) {
      current = target;
      rafId = null;
    } else {
      rafId = requestAnimationFrame(tick);
    }
    emit(current);
  };

  const onScroll = () => {
    target = Math.min(1, Math.max(0, (window.scrollY - bounds.top) / bounds.span));
    if (reducedMotion) {
      current = target;
      emit(current);
      return;
    }
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const resizeObserver = new ResizeObserver(() => {
    measure();
    onScroll();
  });
  resizeObserver.observe(sectionEl);

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure, { passive: true });

  measure();
  onScroll();

  return {
    getProgress: () => current,
    destroy() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    },
  };
}
