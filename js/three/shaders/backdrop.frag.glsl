precision mediump float;

varying vec2 vUv;
uniform float uTime;
uniform float uProgress;
uniform vec2 uPointer;

void main() {
  vec2 center = vec2(0.64, 0.50) + uPointer * 0.035;
  float dist = length((vUv - center) * vec2(1.45, 1.0));

  vec3 obsidian = vec3(0.027, 0.031, 0.043);
  vec3 haloSlate = vec3(0.068, 0.088, 0.118);
  vec3 mintGlow = vec3(0.14, 0.42, 0.34);

  float radial = smoothstep(0.95, 0.0, dist);
  float pulse = 0.85 + 0.15 * sin(uTime * 0.65);
  float coreBloom = exp(-dist * dist * (4.2 - uProgress * 1.4)) * (0.28 + 0.25 * uProgress) * pulse;

  vec3 color = mix(obsidian, haloSlate, radial * 0.55);
  color += mintGlow * coreBloom * 0.52;

  gl_FragColor = vec4(color, 1.0);
}
