/**
 * GLSL for portals. A portal is a tear in space, not a frame: its outline (a signed
 * distance per shape) is eaten away by moving noise, light gathers into a thin unstable
 * filament where it bends, and a vortex of faint matter turns around it. What is seen
 * through it is drawn with interior parallax (images at a depth behind the surface,
 * defocused and swirling), fading into a dark throat toward the edge.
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
uniform float uEdge;       // how unstable the outline is
uniform float uTwist;      // how tightly the vortex winds
uniform float uSpin;       // how fast it turns
uniform float uHalf;       // half the plane's size, in world units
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
    return min(top, body); // a union: continuous inside, so the throat shows no seam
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
  bool soft = false; // every world reads sharp
  float ang = (soft ? 1.1 - 0.6 * uFocus : 0.75 - 0.45 * uFocus) * (1.0 - smoothstep(0.0, 0.75, r)) * sin(uTime * 0.23 + float(i) * 2.0);
  c = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * c;
  uv = 0.5 + c * (1.0 + 0.04 * sin(uTime * 0.4));
  float rad = soft ? mix(0.022, 0.006, uFocus) * (0.45 + 1.8 * r) : mix(0.004, 0.0015, uFocus) * (0.6 + 1.6 * r);
  vec3 centre = bTex(src, uv);
  vec3 ring = vec3(0.0);
  for (int k = 0; k < 8; k++) {
    float an = float(k) * 0.785398 + uTime * 0.15;
    ring += bTex(src, uv + vec2(cos(an), sin(an)) * rad) * 0.125;
  }
  // Soft worlds are the blur; the rest are sharpened by it (an unsharp mask)
  return soft ? centre * 0.2 + ring * 0.8 : clamp(centre + (centre - ring) * 0.9, 0.0, 1.0);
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
  // The plane's outer border is always empty (see the edge fade at the end): skip it
  vec2 e = abs(vPos) / uHalf;
  if (max(e.x, e.y) > 0.985) discard;
  vec2 q = vPos / uR;
  float t = uTime;
  float rq = length(q);
  float ang = atan(q.y, q.x);
  vec2 dirv = vec2(cos(ang), sin(ang));

  // The outline, unstable: slow large swells and quick fine tremor along the rim
  float swell = fbm(dirv * 1.6 + vec2(t * 0.09, -t * 0.07)) - 0.5;
  float d0 = shape(q);
  // The fine tremor only moves the outline by about a hundredth: far from it, it shows nowhere
  float tremor = abs(d0) < 0.45 ? fbm(dirv * 6.0 + q * 2.0 + vec2(t * 0.6, t * 0.45)) - 0.5 : 0.0;
  // Hard outlines (arch, hex, rectangle) soften toward a round tear: a phenomenon, not a frame
  if (uShape == 1 || uShape == 3 || uShape == 4) d0 = mix(d0, rq - 0.97, 0.4);
  float d = d0 + swell * uEdge + tremor * uEdge * 0.3;
  float aa = fwidth(d) * 1.4;
  float inside = 1.0 - smoothstep(-aa, aa, d);

  vec3 col = vec3(0.0);
  vec3 hot0 = mix(uColor, vec3(1.0, 0.97, 0.93), 0.3);
  if (inside > 0.0) {
    if (uVariant == 0) { // particles: a dark chamber where the specimen floats
      col = gray(backdrops(vPos, 1.4 * uR, 1.25)) * 0.16;
      col += hash(vPos * 80.0 + floor(t * 12.0)) * 0.03;
    } else {
      // Every other world is seen the same way: deep in a dark chamber, in a duotone of its
      // own colour, with a trace of its real colours and a quiet accent of its character
      float dep = uVariant == 1 ? 0.9 : uVariant == 2 ? 1.6 : uVariant == 3 ? 1.2 : uVariant == 4 ? 0.6 : 1.4;
      vec3 img = backdrops(vPos, dep * uR, 1.15);
      float l = dot(img, vec3(0.299, 0.587, 0.114));
      vec3 tone = mix(vec3(0.012), mix(uColor, vec3(1.0), 0.5), smoothstep(0.06, 0.92, l));
      // Real colours, pushed vivid and contrasty; the duotone only steadies the darks
      vec3 vivid = clamp(mix(vec3(l), img, 1.7), 0.0, 1.0);
      vivid = vivid * vivid * (3.0 - 2.0 * vivid) * 0.35 + vivid * 0.65;
      col = mix(tone, vivid, 0.93) * 1.14;
      if (uVariant == 1) { // poster: a few lights of the party drifting out of focus
        for (int k = 0; k < 5; k++) {
          float fk = float(k);
          vec2 c = vec2(sin(t * (0.11 + fk * 0.013) + fk * 2.4), cos(t * (0.09 + fk * 0.017) + fk * 1.3)) * 0.7;
          col += (mod(fk, 2.0) < 1.0 ? uColor : uColor2) * smoothstep(0.22, 0.12, length(q - c)) * 0.18;
        }
      } else if (uVariant == 2 || uVariant == 5) { // rift, organic: a figure standing in it
        vec4 fg = uVariant == 2 ? figure(vPos, 0.45 * uR, 0.46, vec2(0.0, -0.08)) : figure(vPos, 0.35 * uR, 0.52, vec2(0.0, 0.0));
        float fl = dot(fg.rgb, vec3(0.299, 0.587, 0.114));
        vec3 ft = mix(mix(vec3(0.02), mix(uColor, vec3(1.0), 0.6), fl), fg.rgb, 0.9);
        // Faded out toward its own edges, so the picture never shows as a box
        float fm = smoothstep(0.72, 0.3, length((q - vec2(0.0, -0.06)) * vec2(1.25, 0.95)));
        col = mix(col, ft, fg.a * 0.92 * fm);
      } else if (uVariant == 3) { // lattice: measured by a passing scan
        col += mix(uColor, vec3(1.0), 0.4) * exp(-pow((fract(q.y * 0.5 - t * 0.1) - 0.5) * 30.0, 2.0)) * 0.12;
      }
      col += (hash(vPos * 120.0 + floor(t * 14.0)) - 0.5) * 0.018; // film grain
    }
    // The throat: the view falls away into the dark toward the rim, tinted by the portal
    float depthIn = smoothstep(0.0, uVariant == 0 ? 0.5 : 0.34, -d);
    col = mix(vec3(0.004), col, depthIn * depthIn) * mix(uVariant == 0 ? 0.62 : 0.82, 1.0, uFocus);
    // Light from the rim reflecting a little way into the opening
    col += hot0 * exp(d * 9.0) * 0.2;
  }

  // The filament: a thin line of bent light along the rim, flickering and broken in places
  // The filament lives within a few hundredths of the rim: its noise is only needed there
  float flick = abs(d) < 0.22 ? fbm(dirv * 4.0 + vec2(t * 0.8, -t * 0.55)) : 0.0;
  float lit = smoothstep(0.42, 0.78, flick);
  // Bent light in the project's own colour, white only at its hottest
  vec3 hot = mix(uColor, vec3(1.0, 0.97, 0.93), 0.3);
  float fil = exp(-abs(d) * (52.0 - uHover * 16.0)) * (0.12 + 1.0 * lit);
  vec3 light = hot * fil * uIntensity * (0.85 + uHover * 0.5);

  // The vortex: faint matter winding into the tear, only outside it
  float out_ = max(d, 0.0);
  float s = ang + log(rq + 0.15) * uTwist - t * uSpin * (1.0 + uHover * 0.6);
  float fall = exp(-out_ * 2.6) * (1.0 - inside);
  // Past where it has fallen below one step of 8-bit colour, the vortex isn't computed
  float wisp = fall > 0.006 ? smoothstep(0.35, 0.95, fbm(vec2(cos(s), sin(s)) * 1.8 + vec2(rq * 1.6, t * 0.03))) : 0.0;
  light += uColor * wisp * wisp * fall * 0.75 * uIntensity;
  light += hot * exp(-out_ * 10.0) * (1.0 - inside) * 0.18 * uIntensity;

  // Nothing reaches the edge of the plane
  light *= 1.0 - smoothstep(0.7, 0.98, max(e.x, e.y));
  light *= 1.0 - uNear * 0.7;

  // Premultiplied: the opening covers what is behind it, the light only adds
  gl_FragColor = vec4((col * inside + light) * uOpacity, inside * uOpacity);
}`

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
uniform float uSpeed;
uniform float uSwirl;
uniform float uSquash;
varying float vSeed;
varying float vFade;
void main() {
  vec3 p = position;
  float s = aSeed;
  vFade = 1.0;
  vSeed = s;
  if (uMode == 5) { // inflow: matter spiralling in and vanishing at the rim
    // position = (start angle, start radius in units of R, depth)
    float life = fract(s * 13.7 + uTime * uSpeed * (0.55 + 0.9 * s));
    float k = life * life;
    float r = mix(p.y, 1.0, k) * uR;
    float a = p.x + k * uSwirl + uTime * 0.04;
    p = vec3(cos(a) * r, sin(a) * r * uSquash, p.z * (1.0 - k));
    vFade = smoothstep(0.0, 0.25, life) * (1.0 - smoothstep(0.75, 1.0, life));
    vSeed = life;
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
  float a = exp(-r * r * 18.0);
  vec3 col = uMode == 5 ? mix(uColor, vec3(1.0, 0.97, 0.92), vSeed * 0.7) : uColor;
  a *= vFade * uOpacity;
  gl_FragColor = vec4(col * a, a);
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
