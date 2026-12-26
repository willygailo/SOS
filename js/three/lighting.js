import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

/**
 * Balanced dark-studio lighting rig matching the smoked-glass & titanium core aesthetic.
 * Uses local HDRI when provided, otherwise synthesizes a zero-network PMREM studio map.
 */
export async function setupLighting(scene, renderer, hdriPath) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let envRT = null;
  let roomEnv = null;

  if (hdriPath) {
    try {
      const check = await fetch(hdriPath, { method: "HEAD" });
      if (check.ok) {
        const rgbe = new RGBELoader();
        const hdrTexture = await rgbe.loadAsync(hdriPath);
        envRT = pmrem.fromEquirectangular(hdrTexture);
        hdrTexture.dispose();
        scene.environment = envRT.texture;
      }
    } catch {
      // Fall back to synthesized RoomEnvironment cleanly
    }
  }

  if (!scene.environment) {
    roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
  }

  const keyLight = new THREE.DirectionalLight(0xeef4ff, 2.8);
  keyLight.position.set(4.5, 5.5, 4.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7cf2c8, 1.9);
  rimLight.position.set(-5.0, 2.2, -3.5);
  scene.add(rimLight);

  const bottomFill = new THREE.DirectionalLight(0x6d7f9d, 0.65);
  bottomFill.position.set(0.0, -4.5, 2.0);
  scene.add(bottomFill);

  const coreLight = new THREE.PointLight(0x7cf2c8, 3.6, 8.5, 1.6);
  coreLight.position.set(0, 0, 0);
  scene.add(coreLight);

  pmrem.dispose();

  return {
    coreLight,
    dispose() {
      envRT?.dispose();
      roomEnv?.dispose();
    },
  };
}
