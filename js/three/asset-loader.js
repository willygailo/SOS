import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

/**
 * Loads an optional custom GLB centerpiece with Draco support.
 * Returns null gracefully when no GLB exists yet so the procedural core activates.
 */
export async function loadOptionalGLB(modelPath, dracoPath) {
  if (!modelPath) return null;

  try {
    const res = await fetch(modelPath, { method: "HEAD" });
    if (!res.ok) return null;

    const loader = new GLTFLoader();
    if (dracoPath) {
      const dracoCheck = await fetch(`${dracoPath}draco_decoder.js`, { method: "HEAD" }).catch(
        () => ({ ok: false })
      );
      if (dracoCheck.ok) {
        const draco = new DRACOLoader();
        draco.setDecoderPath(dracoPath);
        loader.setDRACOLoader(draco);
      }
    }

    const gltf = await loader.loadAsync(modelPath);
    return gltf.scene || null;
  } catch {
    return null;
  }
}
