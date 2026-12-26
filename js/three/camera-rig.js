import * as THREE from "three";

/**
 * Scroll-mapped CatmullRomCurve3 camera rig with damped pointer parallax.
 */
export function createCameraRig(camera) {
  const desktopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0.35, 6.2),
    new THREE.Vector3(-0.9, 0.55, 5.4),
    new THREE.Vector3(-1.1, 0.15, 4.7),
    new THREE.Vector3(-0.65, -0.25, 4.15),
  ]);

  const mobileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.35, 7.6),
    new THREE.Vector3(0.15, 0.5, 6.7),
    new THREE.Vector3(-0.15, 0.1, 6.0),
    new THREE.Vector3(0.0, -0.1, 5.5),
  ]);

  const lookTargetDesktop = new THREE.Vector3(-1.15, 0.0, 0.0);
  const lookTargetMobile = new THREE.Vector3(0.0, -0.35, 0.0);

  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerCurrent = new THREE.Vector2(0, 0);
  const tmpPos = new THREE.Vector3();

  const setPointer = (nx, ny) => {
    pointerTarget.set(nx, ny);
  };

  const update = (progress, isMobile) => {
    const p = Math.min(1, Math.max(0, progress));
    pointerCurrent.lerp(pointerTarget, 0.06);

    const curve = isMobile ? mobileCurve : desktopCurve;
    curve.getPointAt(p, tmpPos);

    camera.position.set(
      tmpPos.x + pointerCurrent.x * 0.38,
      tmpPos.y + pointerCurrent.y * 0.24,
      tmpPos.z
    );

    const look = isMobile ? lookTargetMobile : lookTargetDesktop;
    camera.lookAt(
      look.x + pointerCurrent.x * 0.1,
      look.y + pointerCurrent.y * 0.08,
      look.z
    );
  };

  return { setPointer, update };
}
