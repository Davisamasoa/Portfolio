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
uniform float uNear;       // 0..1 while diving in
uniform float uFocus;      // 0 far .. 1 in front: the view through clears a little
// Backdrops (up to 3) and figures with transparency (up to 4), each shown in turn
uniform sampler2D uB0;
uniform sampler2D uB1;
uniform sampler2D uB2;
uniform float uBn;
uniform vec3 uBa;
uniform sampler2D uF0;
uniform sampler2D uF1;
uniform sampler2D uF2;
uniform sampler2D uF3;
uniform float uFn;
uniform vec4 uFa;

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
  if (uShape == 1) {
    vec2 c = vec2(0.0, 0.22);
    float top = length(q - c) - 0.8;
    float body = sdBox(q - vec2(0.0, -0.42), vec2(0.8, 0.64));
    return q.y > c.y ? top : body;
  }
  if (uShape == 2) {
    vec2 s = vec2(q.x, q.y * 0.78);
    return max(length(s - vec2(0.62, 0.0)) - 1.12, length(s + vec2(0.62, 0.0)) - 1.12);
  }
  if (uShape == 3) return sdHex(q);
  if (uShape == 4) return sdBox(q, vec2(0.74, 1.0));
  float a = atan(q.y, q.x);
  float r = 1.0 + 0.07 * sin(3.0 * a + uTime * 0.7) + 0.045 * sin(5.0 * a - uTime * 1.1) + 0.03 * sin(2.0 * a + 1.7);
  return length(q) - r;
}

// Ray from the camera through this point, met at a plane d behind the surface, as uv
// on an image of the given aspect, scaled by s (cover fit). This is the window depth.
vec2 interior(vec2 p, float d, float aspect, float s) {
  vec3 v = normalize(vec3(p, 0.0) - uCam);
  vec2 hit = p + v.xy * (d / max(-v.z, 0.05));
  float h = 2.0 * uR * s * max(1.0, 1.0 / aspect);
  return vec2(hit.x / (h * aspect), hit.y / h) + 0.5;
}

vec3 bTex(int i, vec2 uv) { return i == 0 ? texture2D(uB0, uv).rgb : i == 1 ? texture2D(uB1, uv).rgb : texture2D(uB2, uv).rgb; }
vec4 fTex(int i, vec2 uv) { return i == 0 ? texture2D(uF0, uv) : i == 1 ? texture2D(uF1, uv) : i == 2 ? texture2D(uF2, uv) : texture2D(uF3, uv); }
float bAspect(int i) { return i == 0 ? uBa.x : i == 1 ? uBa.y : uBa.z; }
float fAspect(int i) { return i == 0 ? uFa.x : i == 1 ? uFa.y : i == 2 ? uFa.z : uFa.w; }

// Backdrop number i as seen through the portal: depth, a slow swirl, and defocus that
// opens up a little as the camera comes close. One image alone still changes: each turn
// frames a different part of it.
vec3 backdrop(int i, vec2 p, float depth, float s) {
  int src = uBn < 1.5 ? 0 : i;
  vec2 uv = interior(p, depth, bAspect(src), s);
  if (uBn < 1.5) {
    vec2 foc = i == 0 ? vec2(0.5, 0.55) : i == 1 ? vec2(0.28, 0.4) : vec2(0.72, 0.62);
    uv = foc + (uv - 0.5) * 0.58;
  }
  vec2 c = uv - 0.5;
  float r = length(c);
  float ang = (1.1 - 0.6 * uFocus) * (1.0 - smoothstep(0.0, 0.75, r)) * sin(uTime * 0.23 + float(i) * 2.0);
  c = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * c;
  uv = 0.5 + c * (1.0 + 0.04 * sin(uTime * 0.4));
  float rad = mix(0.02, 0.007, uFocus) * (0.45 + 1.8 * r);
  vec3 col = bTex(src, uv) * 0.2;
  for (int k = 0; k < 8; k++) {
    float an = float(k) * 0.785398 + uTime * 0.15;
    col += bTex(src, uv + vec2(cos(an), sin(an)) * rad) * 0.1;
  }
  return col;
}

// The backdrops in turn, each dissolving into the next through a noise mask
vec3 backdrops(vec2 p, float depth, float s) {
  float n = uBn < 1.5 ? 3.0 : uBn;
  float ph = uTime / 5.5;
  float cur = mod(floor(ph), n);
  float f = smoothstep(0.62, 1.0, fract(ph));
  vec3 a = backdrop(int(cur), p, depth, s);
  if (f <= 0.0) return a;
  vec3 b = backdrop(int(mod(cur + 1.0, n)), p, depth, s);
  float m = smoothstep(-0.12, 0.12, f * 1.3 - 0.15 - fbm(p / uR * 2.2 + uTime * 0.05));
  return mix(a, b, m);
}

// Figures (cut-outs) in turn, rising and fading through each other
vec4 figure(vec2 p, float depth, float s, vec2 shift) {
  if (uFn < 0.5) return vec4(0.0);
  float ph = uTime / 4.0 + 0.5;
  float cur = mod(floor(ph), uFn);
  float f = smoothstep(0.7, 1.0, fract(ph));
  vec2 bob = vec2(0.0, 0.03 * sin(uTime * 1.8)) * uR;
  vec2 uvA = interior(p - shift * uR - bob, depth, fAspect(int(cur)), s);
  vec4 a = fTex(int(cur), uvA) * step(0.0, uvA.x) * step(uvA.x, 1.0) * step(0.0, uvA.y) * step(uvA.y, 1.0);
  if (f <= 0.0) return a;
  float nx = mod(cur + 1.0, uFn);
  vec2 uvB = interior(p - shift * uR - bob - vec2(0.0, (1.0 - f) * -0.25 * uR), depth, fAspect(int(nx)), s);
  vec4 b = fTex(int(nx), uvB) * step(0.0, uvB.x) * step(uvB.x, 1.0) * step(0.0, uvB.y) * step(uvB.y, 1.0);
  return mix(a, b, f);
}

vec3 gray(vec3 c) { return vec3(dot(c, vec3(0.299, 0.587, 0.114))); }

void main() {
  vec2 q = vPos / uR;
  float d = shape(q);
  float aa = fwidth(d) * 1.2;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  float t = uTime;
  vec3 col;

  if (uVariant == 0) { // particles: a dark chamber where the specimen floats
    col = gray(backdrops(vPos, 1.4 * uR, 1.25)) * 0.2;
    col += hash(vPos * 80.0 + floor(t * 12.0)) * 0.05;
  } else if (uVariant == 1) { // poster: carnival rays behind the party posters
    float a = atan(q.y, q.x) + t * 0.18;
    float rays = step(0.5, fract(a * 16.0 / 6.2831));
    col = mix(uColor, uColor2, rays * 0.85) * 0.8;
    vec2 uv = interior(vPos, 0.6 * uR, 0.8, 0.82);
    float inImg = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    vec3 img = backdrops(vPos, 0.6 * uR, 0.82);
    float edge = inImg * (1.0 - step(0.012, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y))));
    col = mix(col, img, inImg);
    col = mix(col, vec3(0.06), edge);
  } else if (uVariant == 2) { // rift: blue energy, a character standing in it
    col = backdrops(vPos, 1.6 * uR, 1.3) * vec3(0.4, 0.55, 1.0) * 0.6;
    float flow = fbm(vec2(q.x * 3.0, q.y * 1.4 - t * 0.6));
    float core = smoothstep(0.55, 0.0, abs(q.x) + flow * 0.25);
    col += uColor2 * core * 0.3 * (0.6 + 0.4 * sin(t * 2.0));
    vec4 fg = figure(vPos, 0.45 * uR, 0.46, vec2(0.0, -0.08));
    col = mix(col, fg.rgb, fg.a * 0.95);
    float e = smoothstep(-0.35, 0.0, d) * (0.6 + 0.6 * fbm(q * 5.0 + vec2(0.0, -t * 1.5)));
    col += uColor * e * 1.4;
  } else if (uVariant == 3) { // lattice: warm, measured, scanned
    vec3 img = backdrops(vPos, 1.2 * uR, 1.2);
    img = mix(gray(img), img, 0.4) * vec3(1.04, 0.97, 0.88);
    vec2 g = abs(fract(q * 6.0) - 0.5);
    float grid = 1.0 - smoothstep(0.0, 0.03, min(g.x, g.y));
    float scan = smoothstep(0.02, 0.0, abs(fract(q.y * 0.5 - t * 0.12) - 0.5) - 0.48);
    col = img * 0.85 + uColor * (grid * 0.16 + scan * 0.4);
  } else if (uVariant == 4) { // editorial: a print on paper, the photograph changing
    float inner = sdBox(q - vec2(0.0, 0.1), vec2(0.6, 0.74));
    vec3 img = backdrops(vPos, 0.25 * uR, 0.95);
    float m = 1.0 - smoothstep(-aa, aa, inner);
    float rule = (1.0 - smoothstep(0.0, 0.008, abs(q.y + 0.8))) * step(abs(q.x), 0.6);
    float rule2 = (1.0 - smoothstep(0.0, 0.006, abs(q.y + 0.88))) * step(abs(q.x + 0.35), 0.25);
    col = mix(uColor2 * 0.92, img, m);
    col = mix(col, uColor, max(rule, rule2 * 0.7));
  } else if (uVariant == 5) { // organic: warm blobs, the mascot changing mood
    float b1 = smoothstep(0.75, 0.0, length(q - vec2(0.45 * sin(t * 0.4), -0.35 + 0.1 * cos(t * 0.5))));
    float b2 = smoothstep(0.6, 0.0, length(q - vec2(-0.5, 0.45 + 0.08 * sin(t * 0.7))));
    col = mix(uColor2, backdrops(vPos, 1.4 * uR, 1.3), 0.18);
    col = mix(col, uColor, b1 * 0.7);
    col = mix(col, vec3(1.0, 0.82, 0.55), b2 * 0.45);
    vec4 fg = figure(vPos, 0.35 * uR, 0.52, vec2(0.0, 0.0));
    col = mix(col, fg.rgb, fg.a);
  } else {
    col = backdrops(vPos, 1.0 * uR, 1.2);
  }

  // Mystery: darker toward the rim, a coloured mist breathing at the edge
  float depthIn = clamp(-d, 0.0, 1.0);
  col *= mix(0.25, 1.0, smoothstep(0.0, 0.55, depthIn)) * mix(0.62, 1.0, uFocus);
  float mist = smoothstep(-0.45, 0.0, d) * (0.4 + 0.6 * fbm(q * 3.0 + vec2(t * 0.08, -t * 0.11)));
  col += uColor * mist * 0.55 * uIntensity * (1.0 - uNear);

  // Rim and the light thrown around
  float rimW = uVariant == 0 ? 0.012 : uVariant == 1 ? 0.05 : 0.025;
  float rim = 1.0 - smoothstep(0.0, rimW + aa, abs(d));
  vec3 rimCol = uVariant == 1 ? uColor2 : uColor;
  vec2 e2 = abs(vPos) / (1.6 * uR);
  float fade = 1.0 - smoothstep(0.55, 0.95, max(e2.x, e2.y));
  float glow = exp(-max(d, 0.0) * (uVariant == 2 ? 5.0 : 7.0)) * (1.0 - inside) * uIntensity * fade;
  col = mix(col, rimCol, rim * (0.85 + 0.15 * uHover) * (1.0 - uNear));
  col *= 0.92 + 0.08 * uHover;

  vec3 outCol = col * inside + rimCol * glow * (0.55 + 0.45 * uHover);
  float a = max(inside, glow * 0.9);
  gl_FragColor = vec4(outCol, a * uOpacity);
}`;

/** Points that live around a portal. `uMode` picks the motion. */
export const pointsVertex = /* glsl */ `
attribute float aSeed;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
uniform float uTime;
uniform float uR;
uniform int uMode;
uniform int uFromIdx;
uniform int uToIdx;
uniform float uMorph;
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
  } else { // a point cloud inside the portal, morphing from shape to shape
    float k = clamp((uMorph - s * 0.45) / 0.55, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    vec3 a = uFromIdx == 0 ? position : uFromIdx == 1 ? aP1 : uFromIdx == 2 ? aP2 : aP3;
    vec3 b = uToIdx == 0 ? position : uToIdx == 1 ? aP1 : uToIdx == 2 ? aP2 : aP3;
    p = mix(a, b, k);
    vec3 dir = normalize(vec3(sin(s * 91.7), cos(s * 57.3), sin(s * 23.1 + 1.3)));
    p += dir * sin(3.14159 * k) * (0.12 + 0.25 * s);
    float an = uTime * 0.16;
    p = vec3(cos(an) * p.x + sin(an) * p.z, p.y, -sin(an) * p.x + cos(an) * p.z) * uR * 0.58;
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
