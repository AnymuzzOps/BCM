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
uniform float uDepth, uBend, uTintAmount, uOpacity, uPress;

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
float heightAt(float distance) {
  float t = clamp(1.0 + distance / uDepth, 0.0, 1.0);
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
  float bevel = 1.0 - smoothstep(0.0, uDepth, -dist);
  float h = heightAt(dist);
  vec2 slope = (heightAt(dist + 0.6) - h) / 0.6 * dir;
  vec3 normal = normalize(vec3(-slope * uDepth, 1.0));
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  vec2 center = uBox.xy + halfSize;
  // Mip levels give the interior soft transmission while retaining a sharper bevel.
  float lod = max(0.0, log2(uTextureSize.x / uSize.x) + mix(1.2, 0.25, bevel));
  vec2 offset = -dir * uBend * pow(bevel, 1.45) * (1.0 + uPress * 0.2);
  vec3 glass = bent(center + local / (1.0 + h * 0.035), offset, 0.10, lod);
  float luminance = dot(glass, vec3(0.2126, 0.7152, 0.0722));
  glass = mix(vec3(luminance), glass, 1.16);
  glass = mix(glass, uTint, uTintAmount * (1.0 - 0.45 * bevel));

  vec2 lightDirection = normalize(uLight - center + vec2(0.01));
  float facing = max(0.0, dot(dir, lightDirection));
  float studio = max(0.0, -dir.y);
  float rimLine = 1.0 - smoothstep(0.0, 1.55, abs(dist + 1.2));
  float ring = (dist + uDepth * 0.42) / (uDepth * 0.28);
  float inner = exp(-ring * ring);
  vec3 reflected = backdrop(center + local + dir * uDepth * (0.3 + bevel), 1.3);
  glass *= 1.0 - inner * 0.15;
  glass += reflected * bevel * 0.22;
  float topLight = 1.0 - smoothstep(0.0, 0.72, vPosition.y);
  float sweep = exp(-length((center + local - uLight) / max(uBox.z, 70.0)) * 1.25);
  glass += mix(uTint, vec3(0.74, 0.86, 1.0), 0.48)
           * (topLight * (0.065 + sweep * 0.046) + inner * studio * 0.067);
  glass += vec3(0.74, 0.86, 1.0) * (rimLine * (0.11 + 0.24 * studio + 0.13 * facing) + fresnel * 0.13);
  glass += vec3(0.77, 0.86, 1.0) * uPress * 0.065;
  outColor = vec4(clamp(glass, 0.0, 1.0), mask * min(0.94, uOpacity + bevel * 0.12));
}`;
