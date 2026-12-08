// Adapted from Liquid Glass UI engine.ts, commit 240f035e2157ef829b8855ea11abe10dda4d57c6.
// Copyright (c) 2026 Bilal Abdullah Gürşen. MIT, see LICENSE in this directory.
export const vertex = `#version 300 es
out vec2 vPosition;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vPosition = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec2 vPosition;
out vec4 outColor;
uniform sampler2D uBack;
uniform vec2 uSize, uTextureSize, uLight;
uniform vec4 uBox, uCorners;
uniform vec3 uTint;
uniform float uDepth, uBend, uBlur, uSaturation, uSpecular, uTintAmount, uOpacity, uPress;

vec2 toUv(vec2 d) {
  return clamp(vec2(d.x / uSize.x, 1.0 - d.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 p, float lod) {
  return textureLod(uBack, toUv(p), lod).rgb;
}
// Rounded distance field and separated RGB samples from the upstream lens.
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float shape(vec2 p, vec2 halfSize) {
  float r = p.x < 0.0 ? (p.y < 0.0 ? uCorners.x : uCorners.w)
                       : (p.y < 0.0 ? uCorners.y : uCorners.z);
  return roundRect(p, halfSize, min(r, min(halfSize.x, halfSize.y)));
}
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(backdrop(p + bend * (1.0 + split), lod).r,
              backdrop(p + bend, lod).g,
              backdrop(p + bend * (1.0 - split), lod).b);
}
float heightAt(float distance, float thickness) {
  float t = clamp(1.0 + distance / thickness, 0.0, 1.0);
  return sqrt(max(0.0, 1.0 - t * t));
}
void main() {
  vec2 halfSize = uBox.zw * 0.5;
  vec2 local = (vPosition - 0.5) * uBox.zw;
  float dist = shape(local, halfSize);
  float mask = 1.0 - smoothstep(-1.0, 0.25, dist);
  if (mask <= 0.0) discard;
  vec2 grad = vec2(shape(local + vec2(0.6, 0.0), halfSize),
                   shape(local + vec2(0.0, 0.6), halfSize)) - dist;
  vec2 dir = normalize(grad + vec2(0.00001));
  float thickness = min(uDepth, min(halfSize.x, halfSize.y) * 0.88);
  float bevel = 1.0 - smoothstep(0.0, thickness, -dist);
  float h = heightAt(dist, thickness);
  vec2 slope = (heightAt(dist + 0.6, thickness) - h) / 0.6 * dir;
  vec3 normal = normalize(vec3(-slope * thickness, 1.0));
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 5.0);
  vec2 center = uBox.xy + halfSize;
  // Keep the body clear. The curved bevel bends farther in its outer band.
  float lod = max(0.0, log2(uTextureSize.x / uSize.x) + mix(uBlur, 0.12, bevel));
  float curve = 0.66 * pow(bevel, 1.22) + 0.34 * pow(bevel, 3.1);
  vec2 offset = -dir * uBend * curve * (1.0 + uPress * 0.14);
  vec3 glass = bent(center + local / (1.0 + h * 0.021), offset, 0.034, lod);
  float luminance = dot(glass, vec3(0.2126, 0.7152, 0.0722));
  glass = mix(vec3(luminance), glass, uSaturation);
  glass = mix(glass, uTint, uTintAmount * (1.0 - 0.62 * bevel));

  vec2 lightDirection = normalize(uLight - center + vec2(0.01));
  float facing = max(0.0, dot(dir, lightDirection));
  vec2 key = normalize(vec2(-0.72, -1.0));
  float upper = pow(max(0.0, dot(dir, key)), 3.5);
  float lower = pow(max(0.0, dot(dir, -key)), 6.0);
  float rim = 1.0 - smoothstep(0.12, 1.3, abs(dist + 1.2));
  float band = (dist + thickness * 0.30) / (thickness * 0.21);
  float shoulder = exp(-band * band);
  vec3 reflected = backdrop(center + local + dir * thickness * (0.15 + bevel), 0.75);
  glass *= 1.0 - shoulder * 0.045;
  glass += reflected * bevel * (0.13 + upper * 0.13);
  float sweep = exp(-length((center + local - uLight) / max(uBox.z, 62.0)) * 1.4);
  float softLight = 1.0 - smoothstep(0.0, 0.8, vPosition.y);
  float glint = rim * (0.021 + 0.38 * upper + 0.16 * lower + 0.15 * facing * sweep);
  float volume = shoulder * (0.063 * upper + 0.046 * lower) + fresnel * upper * 0.13;
  glass += vec3(0.95, 0.975, 1.0) * uSpecular * (glint + volume + softLight * 0.025);
  glass += vec3(0.91, 0.95, 1.0) * uPress * 0.035;
  float coverage = mix(uOpacity, 0.88, pow(bevel, 0.76));
  outColor = vec4(clamp(glass, 0.0, 1.0), mask * coverage);
}`;
