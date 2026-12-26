# 3D Asset Optimization Checklist (`hero-centerpiece.glb`)

When replacing the procedural Three.js Exploded Optical Core with a custom `.glb` exported from Blender, Tripo, or Mint:

1. Keep target compressed size **≤ 3 MB** (`assets/3d/hero-centerpiece.glb`).
2. Optimize geometry & textures with glTF-Transform:
   ```bash
   npx @gltf-transform/cli optimize input.glb assets/3d/hero-centerpiece.glb \
     --compress draco \
     --texture-compress webp \
     --texture-size 1024
   ```
3. Self-host Draco decoder files (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`) inside `assets/3d/decoders/draco/`.
4. Drop a lightweight studio HDRI (≤ 500 KB, `512×256` or `1024×512`) at `assets/3d/hdri/studio-small.hdr`, or leave empty to use the built-in zero-network `RoomEnvironment`.
5. Keep pivots centered at `(0, 0, 0)` and scale the bounding sphere radius near `1.5–1.8` units so `camera-rig.js` framing matches automatically.
