import * as THREE from "three";

/**
 * GPU-cheap ambient depth particle field used in both Hybrid (over Kling video)
 * and Full 3D modes to create tactile pointer-reactive parallax.
 */
export function createAmbientParticles({ count = 140, spread = 11 } = {}) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.32) * spread;
    positions[i3 + 1] = (Math.random() - 0.5) * spread * 0.72;
    positions[i3 + 2] = (Math.random() - 0.5) * 6.5 - 0.8;
    scales[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

  const material = new THREE.PointsMaterial({
    color: 0x8ff5d2,
    size: 0.038,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);

  return {
    object: points,
    update(time, progress, pointerX, pointerY) {
      points.rotation.y = time * 0.025 + progress * 0.35 + pointerX * 0.14;
      points.rotation.x = Math.sin(time * 0.18) * 0.05 + pointerY * 0.08;
      material.opacity = 0.28 + 0.22 * Math.sin(progress * Math.PI);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * Fullscreen shader backdrop used only in Full 3D mode (opaque background).
 */
export function createBackdropQuad(vertSource, fragSource) {
  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertSource,
    fragmentShader: fragSource,
    depthWrite: false,
    depthTest: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    update(time, progress, px, py) {
      uniforms.uTime.value = time;
      uniforms.uProgress.value = progress;
      uniforms.uPointer.value.set(px, py);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
