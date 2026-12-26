import * as THREE from "three";

/**
 * Procedural Exploded Optical Core sculpture:
 * - 20 individually separated smoked-glass icosahedral plates expanding along normals
 * - Brushed titanium wireframe cage & bevel vertex nodes
 * - 3 counter-rotating machined aluminum gimbal rings
 * - Glowing emerald-mint optical filament core
 */
export function createProceduralOpticalCore() {
  const root = new THREE.Group();
  const baseIco = new THREE.IcosahedronGeometry(1.55, 0);
  const nonIndexed = baseIco.toNonIndexed();
  const posAttr = nonIndexed.getAttribute("position");

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b161a,
    metalness: 0.15,
    roughness: 0.08,
    transmission: 0.72,
    thickness: 0.45,
    ior: 1.52,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    envMapIntensity: 1.65,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    metalness: 0.92,
    roughness: 0.28,
    envMapIntensity: 1.4,
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x7cf2c8,
    transparent: true,
    opacity: 0.42,
  });

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x6f7b8a,
    metalness: 0.96,
    roughness: 0.22,
    envMapIntensity: 1.5,
  });

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x7cf2c8,
    emissive: 0x45e8b0,
    emissiveIntensity: 2.6,
    roughness: 0.18,
    metalness: 0.1,
  });

  const plates = [];
  const geometriesToDispose = [baseIco, nonIndexed];
  const materialsToDispose = [glassMat, titaniumMat, edgeLineMat, ringMat, filamentMat];

  // Build 20 individual triangular glass & bezel plates
  for (let i = 0; i < posAttr.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    const b = new THREE.Vector3().fromBufferAttribute(posAttr, i + 1);
    const c = new THREE.Vector3().fromBufferAttribute(posAttr, i + 2);
    const centroid = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3);
    const normal = centroid.clone().normalize();

    const plateGeom = new THREE.BufferGeometry();
    const scaleIn = 0.92;
    const verts = new Float32Array([
      (a.x - centroid.x) * scaleIn,
      (a.y - centroid.y) * scaleIn,
      (a.z - centroid.z) * scaleIn,
      (b.x - centroid.x) * scaleIn,
      (b.y - centroid.y) * scaleIn,
      (b.z - centroid.z) * scaleIn,
      (c.x - centroid.x) * scaleIn,
      (c.y - centroid.y) * scaleIn,
      (c.z - centroid.z) * scaleIn,
    ]);
    plateGeom.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    plateGeom.computeVertexNormals();
    geometriesToDispose.push(plateGeom);

    const edgesGeom = new THREE.EdgesGeometry(plateGeom);
    geometriesToDispose.push(edgesGeom);

    const plateGroup = new THREE.Group();
    plateGroup.position.copy(centroid);
    plateGroup.add(new THREE.Mesh(plateGeom, glassMat));
    plateGroup.add(new THREE.LineSegments(edgesGeom, edgeLineMat));

    plates.push({ group: plateGroup, basePos: centroid, normal, index: i / 3 });
    root.add(plateGroup);
  }

  // Brushed titanium vertex caps
  const uniqueVerts = [];
  for (let i = 0; i < posAttr.count; i += 1) {
    const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    if (!uniqueVerts.some((u) => u.distanceToSquared(v) < 0.001)) {
      uniqueVerts.push(v);
    }
  }
  const capGeom = new THREE.OctahedronGeometry(0.14, 0);
  geometriesToDispose.push(capGeom);
  const caps = uniqueVerts.map((v) => {
    const mesh = new THREE.Mesh(capGeom, titaniumMat);
    mesh.position.copy(v);
    root.add(mesh);
    return { mesh, basePos: v.clone(), normal: v.clone().normalize() };
  });

  // 3 nested machined gimbal rings
  const ringGeoms = [
    new THREE.TorusGeometry(0.96, 0.032, 18, 84),
    new THREE.TorusGeometry(0.74, 0.026, 16, 72),
    new THREE.TorusGeometry(0.52, 0.022, 16, 64),
  ];
  ringGeoms.forEach((g) => geometriesToDispose.push(g));
  const rings = ringGeoms.map((g) => {
    const mesh = new THREE.Mesh(g, ringMat);
    root.add(mesh);
    return mesh;
  });

  // Inner optical filament & prism heart
  const coreGeom = new THREE.OctahedronGeometry(0.28, 0);
  const beamGeom = new THREE.CylinderGeometry(0.022, 0.022, 1.55, 16);
  geometriesToDispose.push(coreGeom, beamGeom);
  const coreCrystal = new THREE.Mesh(coreGeom, filamentMat);
  const beam = new THREE.Mesh(beamGeom, filamentMat);
  beam.rotation.z = Math.PI * 0.28;
  root.add(coreCrystal, beam);

  // Outer fine calibration ring (subtle framing HUD inside 3D space)
  const outerRingGeom = new THREE.TorusGeometry(2.15, 0.008, 12, 120);
  geometriesToDispose.push(outerRingGeom);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x7cf2c8,
    transparent: true,
    opacity: 0.22,
  });
  materialsToDispose.push(outerRingMat);
  const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
  outerRing.rotation.x = Math.PI * 0.42;
  root.add(outerRing);

  return {
    object: root,
    update(time, progress, coreLight) {
      // Smooth S-curve explosion peak across mid-scroll
      const explode = Math.sin(Math.min(1, progress) * Math.PI * 0.85) * 1.18;

      plates.forEach((plate) => {
        const offset = explode * (0.85 + 0.15 * Math.sin(plate.index * 1.7));
        plate.group.position.copy(plate.basePos).addScaledVector(plate.normal, offset);
        plate.group.rotation.x = explode * 0.18 * Math.sin(plate.index);
        plate.group.rotation.y = explode * 0.18 * Math.cos(plate.index);
      });

      caps.forEach((cap) => {
        cap.mesh.position.copy(cap.basePos).addScaledVector(cap.normal, explode * 1.32);
        cap.mesh.rotation.y = time * 0.6 + progress * Math.PI;
      });

      rings[0].rotation.x = time * 0.25 + progress * 2.1;
      rings[0].rotation.y = time * 0.18 + progress * 1.4;
      rings[1].rotation.y = -time * 0.34 - progress * 2.5;
      rings[1].rotation.z = time * 0.22 + progress * 1.2;
      rings[2].rotation.x = -time * 0.48 + progress * 3.1;
      rings[2].rotation.z = -time * 0.25;

      coreCrystal.rotation.y = time * 0.8 + progress * 4.0;
      coreCrystal.rotation.x = time * 0.5;
      const pulse = 1 + 0.08 * Math.sin(time * 2.4);
      coreCrystal.scale.setScalar(pulse * (0.95 + progress * 0.35));
      beam.rotation.y = time * 0.4 + progress * 2.2;

      outerRing.rotation.z = time * 0.08 + progress * 0.9;
      outerRingMat.opacity = 0.16 + 0.2 * explode;

      root.rotation.y = time * 0.14 + progress * Math.PI * 1.15;
      root.rotation.x = Math.sin(time * 0.22) * 0.08 + progress * 0.35;

      if (coreLight) {
        coreLight.intensity = 2.8 + explode * 3.2;
      }
    },
    dispose() {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
