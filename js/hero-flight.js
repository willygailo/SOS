import { WORLD_CONFIG } from "./world-config.js";

/**
 * Full-bleed photorealistic walkthrough hero.
 * - Frame-1 opening headline fades cleanly away past 12% scroll so Rooms 02–07 shine unobstructed
 * - Header shifts smoothly from transparent to dark glass once scrolled past the hero opening
 */
export function initHeroFlight() {
  const track = document.getElementById("hero");
  const sticky = track?.querySelector(".hero-fly-sticky");
  const header = document.querySelector(".site-header");
  const openingType = document.querySelector(".hero-opening-type");
  if (!track || !sticky) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const scenes = WORLD_CONFIG.scenes;
  const totalWeight = scenes.reduce((acc, s) => acc + (s.scroll || 1), 0);

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lingerEase = (x, L) => {
    const l = clamp(L);
    const c = x - 0.5;
    return (1 - l) * x + l * (4 * c * c * c + 0.5);
  };

  let cursor = 0;
  const bands = scenes.map((s) => {
    const start = cursor / totalWeight;
    cursor += s.scroll || 1;
    const end = cursor / totalWeight;
    return { ...s, start, end, video: null, hasClip: false, loading: false, ready: false };
  });

  bands.forEach((b, idx) => {
    const layer = document.createElement("div");
    layer.className = `hero-scene-layer${idx === 0 ? " is-active" : ""}`;
    layer.innerHTML = `<img src="${b.still}" alt="" aria-hidden="true" loading="${idx === 0 ? "eager" : "lazy"}" decoding="async" />`;
    sticky.prepend(layer);
    b.el = layer;
    b.img = layer.querySelector("img");
  });

  const rail = document.createElement("div");
  rail.className = "flight-rail";
  rail.setAttribute("aria-label", "House walkthrough stops");
  rail.innerHTML = bands
    .map(
      (b, idx) => `
      <button type="button" class="flight-dot${idx === 0 ? " is-active" : ""}" data-jump="${idx}" aria-label="Jump to ${b.label}">
        <span>${b.label}</span>
        <span class="flight-pip" aria-hidden="true"></span>
      </button>`
    )
    .join("");
  sticky.appendChild(rail);

  const progressBar = sticky.querySelector(".hero-progress-strip");
  const stopReadout = document.getElementById("hero-stop-readout");
  const updateStopReadout = (idx) => {
    if (!stopReadout) return;
    const b = bands[idx];
    const num = String(idx + 1).padStart(2, "0");
    const tot = String(bands.length).padStart(2, "0");
    const elDatum = idx === 0 ? "EL +0.00m" : idx === bands.length - 1 ? "BLUE HOUR" : "INTERIOR";
    stopReadout.innerHTML = `<strong>${num} / ${tot}</strong><span>${b.label}</span><span class="stop-sep" aria-hidden="true">|</span><span class="stop-elev">${elDatum}</span>`;
  };
  updateStopReadout(0);
  stopReadout?.addEventListener("click", () => {
    const next = (activeIdx + 1) % bands.length;
    const b = bands[next];
    const mid = (b.start + b.end) * 0.5;
    window.scrollTo({ top: boundsTop + mid * boundsSpan, behavior: reduce ? "auto" : "smooth" });
  });

  let activeIdx = 0;
  let targetP = 0;
  let currentP = 0;
  let ptrX = 0;
  let ptrY = 0;
  let curPtrX = 0;
  let curPtrY = 0;
  let rafId = null;

  const probeAndLoadBlob = (band) => {
    if (!WORLD_CONFIG.enableVideoProbes || reduce || band.loading || !band.clip) return;
    band.loading = true;
    fetch(band.clip, { method: "HEAD" })
      .then((res) => (res.ok ? fetch(band.clip) : null))
      .then((res) => (res && res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return;
        const v = document.createElement("video");
        v.className = "hero-fly-video";
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("muted", "");
        v.setAttribute("playsinline", "");
        v.src = URL.createObjectURL(blob);
        v.addEventListener("loadedmetadata", () => {
          band.ready = true;
        });
        v.addEventListener(
          "seeked",
          () => {
            v.classList.add("is-ready");
          },
          { once: true }
        );
        band.el.appendChild(v);
        band.video = v;
        band.hasClip = true;
      })
      .catch(() => {});
  };

  const renderAt = (p) => {
    progressBar?.style.setProperty("--flight-p", p.toFixed(4));
    header?.classList.toggle("is-scrolled", window.scrollY > 56);

    // Smooth Frame-1 headline exit so Rooms 02–07 stay 100% pure photography
    if (openingType) {
      const fade = clamp(1 - p / 0.12);
      openingType.style.setProperty("--open-opacity", fade.toFixed(3));
      openingType.style.setProperty("--open-y", `${((1 - fade) * -28).toFixed(1)}px`);
      openingType.style.visibility = fade <= 0.01 ? "hidden" : "visible";
    }

    let nextActive = 0;
    for (let i = 0; i < bands.length; i += 1) {
      if (p >= bands[i].start) nextActive = i;
    }

    bands.forEach((b, i) => {
      const local = clamp((p - b.start) / Math.max(0.0001, b.end - b.start));
      const eased = b.linger ? lingerEase(local, b.linger) : local;
      b.el.classList.toggle("is-active", i === nextActive);

      if (b.hasClip && b.ready && b.video && !b.video.seeking && Number.isFinite(b.video.duration)) {
        const t = Math.min(b.video.duration - 0.03, Math.max(0, eased * b.video.duration));
        if (Math.abs(t - b.video.currentTime) > 0.025) {
          try {
            b.video.currentTime = t;
          } catch {}
        }
      } else if (b.img && !reduce) {
        const m = b.move;
        const sc = m.scaleFrom + (m.scaleTo - m.scaleFrom) * eased;
        const x = m.xFrom + (m.xTo - m.xFrom) * eased - curPtrX * 0.75;
        const y = m.yFrom + (m.yTo - m.yFrom) * eased - curPtrY * 0.55;
        b.img.style.setProperty("--cam-scale", sc.toFixed(4));
        b.img.style.setProperty("--cam-x", `${x.toFixed(2)}%`);
        b.img.style.setProperty("--cam-y", `${y.toFixed(2)}%`);
      }

      if (Math.abs(i - nextActive) <= 1) probeAndLoadBlob(b);
    });

    if (nextActive !== activeIdx) {
      activeIdx = nextActive;
      updateStopReadout(activeIdx);
      rail.querySelectorAll(".flight-dot").forEach((dot, i) => {
        dot.classList.toggle("is-active", i === activeIdx);
      });
    }
  };

  let boundsTop = 0;
  let boundsSpan = 1;
  let lastWidth = window.innerWidth;

  const measure = () => {
    const r = track.getBoundingClientRect();
    boundsTop = window.scrollY + r.top;
    boundsSpan = Math.max(1, track.offsetHeight - window.innerHeight);
  };

  const scheduleTick = () => {
    if (rafId === null && !reduce) rafId = requestAnimationFrame(tick);
  };

  const tick = () => {
    currentP += (targetP - currentP) * 0.1;
    curPtrX += (ptrX - curPtrX) * 0.08;
    curPtrY += (ptrY - curPtrY) * 0.08;

    const settled =
      Math.abs(targetP - currentP) < 0.0005 &&
      Math.abs(ptrX - curPtrX) < 0.002 &&
      Math.abs(ptrY - curPtrY) < 0.002;
    if (settled) {
      currentP = targetP;
      curPtrX = ptrX;
      curPtrY = ptrY;
      rafId = null;
    } else {
      rafId = requestAnimationFrame(tick);
    }
    renderAt(currentP);
  };

  const onScroll = () => {
    targetP = clamp((window.scrollY - boundsTop) / boundsSpan);
    if (reduce) {
      currentP = targetP;
      renderAt(currentP);
      return;
    }
    scheduleTick();
  };

  if (!reduce && !coarse) {
    sticky.addEventListener(
      "pointermove",
      (e) => {
        const rect = sticky.getBoundingClientRect();
        ptrX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        ptrY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        scheduleTick();
      },
      { passive: true }
    );
    sticky.addEventListener("pointerleave", () => {
      ptrX = 0;
      ptrY = 0;
      scheduleTick();
    });
  }

  rail.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.jump || 0);
      const b = bands[idx];
      const mid = (b.start + b.end) * 0.5;
      window.scrollTo({ top: boundsTop + mid * boundsSpan, behavior: reduce ? "auto" : "smooth" });
    });
  });

  window.addEventListener(
    "resize",
    () => {
      if (Math.abs(window.innerWidth - lastWidth) > 20) {
        lastWidth = window.innerWidth;
        measure();
        onScroll();
      }
    },
    { passive: true }
  );
  window.addEventListener("orientationchange", () => {
    measure();
    onScroll();
  });
  window.addEventListener("scroll", onScroll, { passive: true });

  measure();
  renderAt(0);
  probeAndLoadBlob(bands[0]);
}
