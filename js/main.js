import { CONFIG } from "./config.js";
import { detectCapabilities } from "./core/capabilities.js";
import { createScrollEngine } from "./core/scroll-engine.js";
import { initRevealObserver, observeVisibility } from "./core/observer.js";
import { initProjectModal } from "./core/router-modal.js";
import { renderHeader } from "./sections/header.js";
import { renderHeroHud } from "./sections/hero-hud.js";
import { initHeroVideo } from "./sections/hero-media.js";
import { renderWorkShowcase } from "./sections/work-showcase.js";
import { renderProcess, renderAbout } from "./sections/process.js";
import { renderTestimonials } from "./sections/testimonials.js";
import { renderFaq } from "./sections/faq.js";
import { renderContactAndFooter } from "./sections/contact-form.js";
import { initHero3D } from "./three/scene-manager.js";

async function bootstrap() {
  const capabilities = detectCapabilities();
  renderHeader();

  // Render below-the-fold sections first so DOM is immediately usable
  const { openProject } = initProjectModal();
  renderWorkShowcase({ openProject, reducedMotion: capabilities.reducedMotion });
  renderProcess();
  renderAbout();
  renderTestimonials();
  renderFaq();
  renderContactAndFooter();
  initRevealObserver(capabilities.reducedMotion);

  const heroTrack = document.getElementById("hero");
  const videoEl = document.getElementById("hero-video");
  const canvasEl = document.getElementById("hero-canvas");

  let activeMode = CONFIG.heroMode;
  let videoCtrl = { available: false, seek: () => {}, setActive: () => {}, destroy: () => {} };
  let sceneCtrl = null;
  let currentProgress = 0;

  const applyMode = async (mode) => {
    activeMode = mode;

    if (mode === "static") {
      videoCtrl.setActive(false);
      sceneCtrl?.setEnabled(false);
      return;
    }

    if (mode === "video") {
      if (videoCtrl.available) {
        videoCtrl.setActive(true);
        videoCtrl.seek(currentProgress);
        sceneCtrl?.setEnabled(false);
      } else {
        hud.setModeLabel("3d");
        await applyMode("3d");
      }
      return;
    }

    if (mode === "3d") {
      videoCtrl.setActive(false);
      if (sceneCtrl) {
        sceneCtrl.setEnabled(true);
        await sceneCtrl.setOverlayMode(false);
      } else if (capabilities.canRun3D) {
        sceneCtrl = await initHero3D({
          canvas: canvasEl,
          capabilities,
          overlayOnly: false,
        });
        sceneCtrl?.setProgress(currentProgress);
      }
      return;
    }

    // Hybrid: video background + transparent Three.js depth particles when video exists,
    // otherwise full procedural Exploded Optical Core sculpture.
    const useVideoBacking = videoCtrl.available;
    videoCtrl.setActive(useVideoBacking);
    if (useVideoBacking) videoCtrl.seek(currentProgress);

    if (sceneCtrl) {
      sceneCtrl.setEnabled(true);
      await sceneCtrl.setOverlayMode(useVideoBacking);
    } else if (capabilities.canRun3D) {
      sceneCtrl = await initHero3D({
        canvas: canvasEl,
        capabilities,
        overlayOnly: useVideoBacking,
      });
      sceneCtrl?.setProgress(currentProgress);
    }
  };

  const hud = renderHeroHud({
    initialMode: activeMode,
    onModeChange: (nextMode) => {
      applyMode(nextMode);
    },
  });

  // Single scroll progress bus driving HUD, Kling video, and Three.js
  if (heroTrack) {
    createScrollEngine(heroTrack, {
      damping: CONFIG.scrollDamping,
      reducedMotion: capabilities.reducedMotion,
      onUpdate: (p) => {
        currentProgress = p;
        hud.update(p);
        if (activeMode === "video" || activeMode === "hybrid") {
          videoCtrl.seek(p);
        }
        sceneCtrl?.setProgress(p);
      },
    });

    // Pause WebGL loop cleanly once hero exits the viewport
    observeVisibility(heroTrack, (visible) => {
      sceneCtrl?.setVisible(visible);
    });
  }

  // Probe optional scroll-scrubbed hero video without emitting 404s
  if (activeMode === "hybrid" || activeMode === "video") {
    videoCtrl = await initHeroVideo({ videoEl, capabilities });
  }
  hud.setVideoAvailable(videoCtrl.available);

  await applyMode(capabilities.reducedMotion ? "static" : activeMode);
}

bootstrap();
