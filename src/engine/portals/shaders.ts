/**
 * GLSL for portals. One surface shader serves every variant: the outline comes from a
 * signed distance function per shape, and what is seen through it is drawn with
 * interior parallax (the images sit at a depth behind the surface, so the view inside
 * shifts as the camera moves, like looking through a window).
 */

export const VARIANT_ID = { particles: 0, poster: 1, rift: 2, lattice: 3, editorial: 4, organic: 5, default: 6 } as const;
export const SHAPE_ID = { circle: 0, arch: 1, vesica: 2, hex: 3, rect: 4, blob: 5 } as const;

export const surfaceVertex = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const surfaceFragment = /* glsl */ `
precision highp float;
varying vec2 vPos;
uniform float uR;          // portal radius in world units
uniform int uShape;
uniform int uVariant;
uniform float uTime;
uniform vec3 uCam;         // camera in the portal's local space
uniform vec3 uColor;
uniform vec3 uColor2;
uniform float uIntensity;
uniform float uHover;
uniform float uOpacity;
uniform float uNear;       // 0 far .. 1 about to cross
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform float uHas0;
uniform float uHas1;
uniform float uAspect0;
uniform float uAspect1;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdHex(vec2 p) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p.yx);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z, k.z), 1.0);
  return length(p) * sign(p.y);
}

float shape(vec2 q) {
  if (uShape == 0) return length(q) - 1.0;
  if (uShape == 1) { // arch: a rounded top over straight sides
    vec2 c = vec2(0.0, 0.22);
    float top = length(q - c) - 0.8;
    float body = sdBox(q - vec2(0.0, -0.42), vec2(0.8, 0.64));
    return q.y > c.y ? top : body;
  }
  if (uShape == 2) { // vesica, tall
    vec2 s = vec2(q.x, q.y * 0.78);
    return max(length(s - vec2(0.62, 0.0)) - 1.12, length(s + vec2(0.62, 0.0)) - 1.12);
  }
  if (uShape == 3) return sdHex(q);
  if (uShape == 4) return sdBox(q, vec2(0.74, 1.0));
  float a = atan(q.y, q.x);
  float r = 1.0 + 0.07 * sin(3.0 * a + uTime * 0.7) + 0.045 * sin(5.0 * a - uTime * 1.1) + 0.03 * sin(2.0 * a + 1.7);
  return length(q) - r;
}

// Where the ray from the camera through this point meets a plane at depth d behind
// the surface, as uv on an image of the given aspect, scaled by s (cover fit).
vec2 interior(vec2 p, float d, float aspect, float s) {
  vec3 v = normalize(vec3(p, 0.0) - uCam);
  vec2 hit = p + v.xy * (d / max(-v.z, 0.05));
  float h = 2.0 * uR * s * max(1.0, 1.0 / aspect);
  float w = h * aspect;
  return vec2(hit.x / w, hit.y / h) + 0.5;
}

vec3 gray(vec3 c) { return vec3(dot(c, vec3(0.299, 0.587, 0.114))); }

void main() {
  vec2 q = vPos / uR;
  float d = shape(q);
  float aa = fwidth(d) * 1.2;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  float t = uTime;

  vec3 col = vec3(0.0);
  float alpha = 1.0;

  if (uVariant == 0) { // particles (precise, monochrome)
    vec2 uv = interior(vPos, 1.4 * uR, uAspect0, 1.25);
    vec3 img = uHas0 > 0.5 ? texture2D(uTex0, uv).rgb : vec3(0.05);
    img = gray(img) * 0.22;
    float g = hash(vPos * 80.0 + floor(t * 12.0)) * 0.07;
    col = img * (0.82 + 0.18 * (1.0 - length(q))) + g;
  } else if (uVariant == 1) { // poster (carnival)
    float a = atan(q.y, q.x) + t * 0.18;
    float rays = step(0.5, fract(a * 16.0 / 6.2831));
    col = mix(uColor, uColor2, rays * 0.85);
    // two posters take turns, crossfading; the chromatic split gives them a printed feel
    float swap = smoothstep(0.35, 0.65, abs(fract(t * 0.05) * 2.0 - 1.0));
    vec2 uv = interior(vPos, 0.6 * uR, uAspect0, 0.82);
    float inImg = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    vec3 imgA = uHas0 > 0.5 ? vec3(texture2D(uTex0, uv + vec2(0.004, 0.0)).r, texture2D(uTex0, uv).g, texture2D(uTex0, uv - vec2(0.004, 0.0)).b) : uColor2;
    vec3 imgB = uHas1 > 0.5 ? vec3(texture2D(uTex1, uv + vec2(0.004, 0.0)).r, texture2D(uTex1, uv).g, texture2D(uTex1, uv - vec2(0.004, 0.0)).b) : imgA;
    vec3 img = mix(imgA, imgB, swap);
    // black sticker edge around the poster
    float edge = inImg * (1.0 - step(0.012, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y))));
    col = mix(col, img, inImg);
    col = mix(col, vec3(0.08), edge);
  } else if (uVariant == 2) { // rift (energy)
    vec2 uv = interior(vPos, 1.6 * uR, uAspect0, 1.3);
    vec3 bg = uHas0 > 0.5 ? texture2D(uTex0, uv).rgb : vec3(0.02, 0.05, 0.12);
    bg = bg * vec3(0.45, 0.6, 1.0) * 0.75;
    float flow = fbm(vec2(q.x * 3.0, q.y * 1.4 - t * 0.6));
    float core = smoothstep(0.55, 0.0, abs(q.x) + flow * 0.25);
    col = bg + uColor2 * core * 0.25 * (0.6 + 0.4 * sin(t * 2.0));
    vec2 uv1 = interior(vPos - vec2(0.0, -0.05 * uR), 0.45 * uR, uAspect1, 0.42);
    if (uHas1 > 0.5) {
      vec4 a1 = texture2D(uTex1, uv1);
      float m = step(0.0, uv1.x) * step(uv1.x, 1.0) * step(0.0, uv1.y) * step(uv1.y, 1.0);
      col = mix(col, a1.rgb, a1.a * m * 0.95);
    }
    float e = smoothstep(-0.35, 0.0, d) * (0.6 + 0.6 * fbm(q * 5.0 + vec2(0.0, -t * 1.5)));
    col += uColor * e * 1.4;
  } else if (uVariant == 3) { // lattice (structural)
    vec2 uv = interior(vPos, 1.2 * uR, uAspect0, 1.2);
    vec3 img = uHas0 > 0.5 ? texture2D(uTex0, uv).rgb : uColor2;
    img = mix(gray(img), img, 0.35) * vec3(1.04, 0.98, 0.9);
    vec2 g = abs(fract(q * 6.0) - 0.5);
    float grid = 1.0 - smoothstep(0.0, 0.03, min(g.x, g.y));
    float scan = smoothstep(0.02, 0.0, abs(fract(q.y * 0.5 - t * 0.12) - 0.5) - 0.48);
    col = img * 0.9 + uColor * (grid * 0.18 + scan * 0.35);
  } else if (uVariant == 4) { // editorial (print on paper)
    float inner = sdBox(q - vec2(0.0, 0.1), vec2(0.6, 0.74));
    vec2 uv = interior(vPos, 0.25 * uR, uAspect0, 0.95);
    vec3 img = uHas0 > 0.5 ? texture2D(uTex0, uv).rgb : vec3(0.3);
    float m = 1.0 - smoothstep(-aa, aa, inner);
    float rule = (1.0 - smoothstep(0.0, 0.008, abs(q.y + 0.8))) * step(abs(q.x), 0.6);
    float rule2 = (1.0 - smoothstep(0.0, 0.006, abs(q.y + 0.88))) * step(abs(q.x + 0.35), 0.25);
    col = mix(uColor2, img, m);
    col = mix(col, uColor, max(rule, rule2 * 0.7));
  } else if (uVariant == 5) { // organic (soft, illustrated)
    float b1 = smoothstep(0.75, 0.0, length(q - vec2(0.45 * sin(t * 0.4), -0.35 + 0.1 * cos(t * 0.5))));
    float b2 = smoothstep(0.6, 0.0, length(q - vec2(-0.5, 0.45 + 0.08 * sin(t * 0.7))));
    col = mix(uColor2, uColor, b1 * 0.75);
    col = mix(col, vec3(1.0, 0.82, 0.55), b2 * 0.5);
    vec2 uv1 = interior(vPos - vec2(0.0, (0.06 + 0.035 * sin(t * 2.2)) * uR), 0.35 * uR, uAspect1, 0.5);
    if (uHas1 > 0.5) {
      vec4 a1 = texture2D(uTex1, uv1);
      float m = step(0.0, uv1.x) * step(uv1.x, 1.0) * step(0.0, uv1.y) * step(uv1.y, 1.0);
      col = mix(col, a1.rgb, a1.a * m);
    }
  } else {
    vec2 uv = interior(vPos, 1.0 * uR, uAspect0, 1.2);
    col = uHas0 > 0.5 ? texture2D(uTex0, uv).rgb : uColor * 0.3;
  }

  // Rim and the light the portal throws around itself
  float rimW = uVariant == 0 ? 0.012 : uVariant == 1 ? 0.05 : 0.025;
  float rim = 1.0 - smoothstep(0.0, rimW + aa, abs(d));
  vec3 rimCol = uVariant == 1 ? uColor2 : uColor;
  // The glow must reach zero before the edge of the plane, or the plane shows as a box
  vec2 e2 = abs(vPos) / (1.6 * uR);
  float fade = 1.0 - smoothstep(0.55, 0.95, max(e2.x, e2.y));
  float glow = exp(-max(d, 0.0) * (uVariant == 2 ? 5.0 : 7.0)) * (1.0 - inside) * uIntensity * fade;
  // Deep inside the dive, the edge light fades so the image takes the whole screen
  col = mix(col, rimCol, rim * (0.85 + 0.15 * uHover) * (1.0 - uNear));
  col *= 0.92 + 0.08 * uHover;

  vec3 outCol = col * inside + rimCol * glow * (0.55 + 0.45 * uHover);
  float a = max(inside, max(rim * inside, glow * 0.9));
  gl_FragColor = vec4(outCol, a * uOpacity);
}`;

/** Points that live around a portal. `uMode` picks the motion. */
export const pointsVertex = /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uR;
uniform int uMode;
uniform float uSize;
uniform float uPixel;
varying float vSeed;
varying float vFade;
void main() {
  vec3 p = position;
  float s = aSeed;
  vFade = 1.0;
  if (uMode == 0) { // slow precise orbit on a thin torus
    float a = atan(p.y, p.x) + uTime * (0.04 + 0.05 * s);
    float r = length(p.xy);
    p.xy = vec2(cos(a), sin(a)) * r;
  } else if (uMode == 1) { // confetti drifting and turning
    p.y += sin(uTime * (0.6 + s) + s * 20.0) * 0.25 * uR * 0.2;
    p.x += cos(uTime * (0.4 + s) + s * 13.0) * 0.2 * uR * 0.2;
  } else if (uMode == 2) { // sparks rising along the rift
    float k = fract(s * 7.3 + uTime * (0.08 + 0.12 * s));
    p.y = mix(-1.3, 1.3, k) * uR;
    p.x *= (1.0 - pow(abs(p.y / (1.3 * uR)), 2.0));
    vFade = sin(k * 3.14159);
  } else if (uMode == 3) { // bubbles bobbing
    p.y += sin(uTime * (0.5 + s) + s * 9.0) * 0.12 * uR;
  } else { // a point cloud turning slowly inside the portal
    float a = uTime * 0.16;
    p = vec3(cos(a) * p.x + sin(a) * p.z, p.y, -sin(a) * p.x + cos(a) * p.z) * uR * 0.58;
    p.z += 0.35 * uR;
    vFade = 0.55 + 0.45 * smoothstep(-0.6, 0.6, p.z / uR - 0.35);
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = min(uSize * uPixel * (0.6 + s * 0.8) * (8.0 / -mv.z), 10.0 * uPixel);
  gl_Position = projectionMatrix * mv;
  vSeed = s;
}`;

export const pointsFragment = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform vec3 uColor2;
uniform int uMode;
uniform float uOpacity;
varying float vSeed;
varying float vFade;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float a;
  vec3 col = uColor;
  if (uMode == 1) {
    // confetti: little squares in the party colours
    a = step(max(abs(c.x), abs(c.y)), 0.42);
    float k = floor(vSeed * 4.0);
    col = k < 1.0 ? vec3(1.0, 0.19, 0.66) : k < 2.0 ? vec3(0.98, 0.75, 0.04) : k < 3.0 ? vec3(0.28, 0.85, 0.0) : vec3(1.0, 0.47, 0.09);
  } else if (uMode == 3) {
    a = smoothstep(0.5, 0.35, r) * 0.8;
    col = mix(uColor, uColor2, vSeed);
  } else {
    a = smoothstep(0.5, 0.0, r);
    if (uMode == 2) col = mix(uColor, vec3(1.0), smoothstep(0.2, 0.0, r));
  }
  gl_FragColor = vec4(col, a * vFade * uOpacity);
}`;

/** The field of stars. Each star is lit a little by nearby portals and bent around them. */
export const starsVertex = /* glsl */ `
attribute float aSize;
attribute float aSeed;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixel;
uniform vec4 uLens[4];      // xy: portal centre in NDC, z: radius in NDC, w: portal depth
uniform vec3 uLight[4];     // portal positions (world)
uniform vec3 uLightCol[4];
uniform float uAspect;
uniform float uWarp;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * world;
  vec4 clip = projectionMatrix * mv;

  vec3 col = aColor;
  for (int i = 0; i < 4; i++) {
    float dl = distance(world.xyz, uLight[i]);
    col += uLightCol[i] * 3.0 / (1.0 + dl * dl * 0.06);
  }

  // Gravitational lensing: stars behind a portal are pushed out of its disc into a ring
  vec2 ndc = clip.xy / clip.w;
  for (int i = 0; i < 4; i++) {
    if (uLens[i].z <= 0.0 || -mv.z < uLens[i].w) continue;
    vec2 d = ndc - uLens[i].xy;
    d.x *= uAspect;
    float r = length(d) + 1e-4;
    float R = uLens[i].z;
    float push = R * R * 0.9 / r;
    vec2 nd = d / r * (r + push);
    nd.x /= uAspect;
    ndc = uLens[i].xy + nd;
  }
  clip.xy = ndc * clip.w;
  gl_Position = clip;

  float tw = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed * 2.4) + aSeed * 40.0);
  float size = aSize * uPixel * (12.0 / -mv.z);
  gl_PointSize = clamp(size * (1.0 + uWarp * 1.5), 0.0, 9.0 * uPixel);
  vColor = col;
  vAlpha = tw * smoothstep(160.0, 40.0, -mv.z) * smoothstep(0.2, 1.5, -mv.z);
}`;

export const starsFragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float core = smoothstep(0.5, 0.0, r);
  float a = core * core * vAlpha;
  gl_FragColor = vec4(vColor * (0.7 + core * 0.6), a);
}`;
