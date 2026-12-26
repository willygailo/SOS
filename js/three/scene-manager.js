import * as THREE from "three";
import { CONFIG } from "../config.js";
import { setupLighting } from "./lighting.js";
import { createCameraRig } from "./camera-rig.js";
import { createProceduralOpticalCore } from "./hero-model.js";
import { createAmbientParticles, createBackdropQuad } from "./environment.js";
import { loadOptionalGLB } from "./asset-loader.js";

/**
 * Resilient WebGL lifecycle manager for the NoxFrame hero stage.
 * Supports seamless runtime switching between:
 * - overlayOnly = true  (Hybrid mode: transparent ambient particles over Kling video)
 * - overlayOnly = false (Full 3D mode: shader backdrop + procedural Exploded Optical Core or GLB)
 */
export async function initHero3D({ canvas, capabilities, overlayOnly = false, onFallback }) {
  if (!canvas || !capabilities.canRun3D) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x06070a, overlayOnly ? 0 : 1);
  } catch {
    onFallback?.("webgl-init-failed");
    return null;
  }

  const maxDpr = capabilities.isMobile ? CONFIG.mobileMaxDpr : CONFIG.maxDpr;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 60);
  const cameraRig = createCameraRig(camera);

  const particles = createAmbientParticles({
    count: capabilities.isMobile ? 75 : 140,
  });
  scene.add(particles.object);

  let lighting = null;
  let opticalCore = null;
  let glbObject = null;
  let backdrop = null;
  let fullSceneReady = false;
  let fullScenePromise = null;
  let currentOverlay = overlayOnly;

  const ensureFullScene = () => {
    if (fullSceneReady) return Promise.resolve();
    if (fullScenePromise) return fullScenePromise;

    fullScenePromise = (async () => {
      try {
        const [vert, frag] = await Promise.all([
          fetch("./js/three/shaders/backdrop.vert.glsl").then((r) => (r.ok ? r.text() : "")),
          fetch("./js/three/shaders/backdrop.frag.glsl").then((r) => (r.ok ? r.text() : "")),
        ]);
        if (vert && frag) {
          backdrop = createBackdropQuad(vert, frag);
          backdrop.mesh.visible = !currentOverlay;
          scene.add(backdrop.mesh);
        }
      } catch {
        // Transparent/CSS obsidian stage covers fallback cleanly
      }

      lighting = await setupLighting(scene, renderer, CONFIG.heroHdriPath);
      glbObject = await loadOptionalGLB(CONFIG.heroModelPath, CONFIG.dracoDecoderPath);

      if (glbObject) {
        glbObject.visible = !currentOverlay;
        scene.add(glbObject);
      } else {
        opticalCore = createProceduralOpticalCore();
        opticalCore.object.visible = !currentOverlay;
        scene.add(opticalCore.object);
      }
      fullSceneReady = true;
    })();

    return fullScenePromise;
  };

  if (!overlayOnly) {
    await ensureFullScene();
  }

  let progress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isVisible = true;
  let isEnabled = true;
  let rafId = null;
  let disposed = false;
  const clock = new THREE.Clock();

  const resize = () => {
    if (disposed) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const renderFrame = () => {
    if (disposed || !isVisible || !isEnabled) {
      rafId = null;
      return;
    }
    const elapsed = clock.getElapsedTime();
    cameraRig.update(progress, capabilities.isMobile);
    particles.update(elapsed, progress, pointerX, pointerY);
    backdrop?.update(elapsed, progress, pointerX, pointerY);
    opticalCore?.update(elapsed, progress, lighting?.coreLight);

    if (glbObject && glbObject.visible) {
      glbObject.rotation.y = elapsed * 0.14 + progress * Math.PI * 1.1;
      glbObject.rotation.x = progress * 0.25;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  const ensureLoop = () => {
    if (isVisible && isEnabled && rafId === null && !disposed) {
      clock.getDelta();
      renderFrame();
    }
  };

  const onPointerMove = (event) => {
    pointerX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointerY = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    cameraRig.setPointer(pointerX, pointerY);
  };

  const onContextLost = (event) => {
    event.preventDefault();
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    canvas.classList.remove("is-ready");
    onFallback?.("webgl-context-lost");
  };

  canvas.addEventListener("webglcontextlost", onContextLost, false);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas.parentElement || canvas);

  resize();
  canvas.classList.add("is-ready");
  renderFrame();

  return {
    setProgress(p) {
      progress = p;
    },
    setVisible(visible) {
      isVisible = visible;
      ensureLoop();
    },
    setEnabled(enabled) {
      isEnabled = enabled;
      canvas.classList.toggle("is-ready", enabled);
      ensureLoop();
    },
    async setOverlayMode(nextOverlay) {
      currentOverlay = nextOverlay;
      renderer.setClearColor(0x06070a, nextOverlay ? 0 : 1);
      if (!nextOverlay) {
        await ensureFullScene();
      }
      if (backdrop) backdrop.mesh.visible = !nextOverlay;
      if (opticalCore) opticalCore.object.visible = !nextOverlay;
      if (glbObject) glbObject.visible = !nextOverlay;
      ensureLoop();
    },
    dispose() {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      particles.dispose();
      backdrop?.dispose();
      opticalCore?.dispose();
      lighting?.dispose();
      renderer.dispose();
    },
  };
}
