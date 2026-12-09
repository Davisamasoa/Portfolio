/**
 * Shaders of the space itself (not of portals): the far sky, baked once into a cube map;
 * the dust that streams past the camera; and the final pass that bends the light around
 * portals and lets their colour scatter into the dark.
 */

const noise3 = /* glsl */ `
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y),
    u.z);
}
float fbm3(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise3(p); p = p * 2.02 + 7.13; a *= 0.5; } return v; }
`;

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/**
 * The far sky, rendered once per face of a cube map: a pale galactic band crossed by
 * dark dust lanes, and two layers of distant stars, denser inside the band. Colour stays
 * close to white: the cold blue and warm amber of real starlight, nothing saturated.
 */
export const skyFragment = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform vec3 uBandN;
uniform vec3 uBandU;
${noise3}

vec3 starTone(float h) {
  return h < 0.35 ? vec3(0.78, 0.85, 1.0) : h < 0.8 ? vec3(1.0, 0.97, 0.93) : vec3(1.0, 0.84, 0.66);
}

// One layer of stars on the sphere: a jittered point per 3D cell, kept as a gaussian
// whose energy is preserved when it is smaller than a pixel (no shimmering)
vec3 stars(vec3 d, float S, float thr, float r0, float gain) {
  vec3 p = d * S;
  vec3 c = floor(p);
  float h = hash13(c);
  if (h < thr) return vec3(0.0);
  vec3 off = (hash33(c) - 0.5) * 0.5;
  vec3 f = p - (c + 0.5 + off);
  f -= d * dot(f, d);
  float dist = length(f);
  float px = length(fwidth(p)) * 0.6;
  float s = max(r0, px);
  float e = exp(-dist * dist / (2.0 * s * s)) * (r0 * r0) / (s * s);
  float b = (h - thr) / (1.0 - thr);
  return starTone(fract(h * 91.7)) * e * (0.12 + gain * b * b * b);
}

void main() {
  vec3 d = normalize(vDir);
  float lat = dot(d, uBandN);
  float lon = dot(d, uBandU);
  // The band: wide faint glow, a brighter core, swelling toward one side of the sky
  float swell = 0.65 + 0.35 * smoothstep(-1.0, 1.0, lon);
  float band = exp(-lat * lat / 0.05) * swell;
  float core = exp(-lat * lat / 0.007) * swell;
  float clouds = fbm3(d * 3.0 + 1.7);
  float fine = fbm3(d * 9.0 + 4.1);
  float lanes = smoothstep(0.48, 0.72, fbm3(d * 5.5 + vec3(9.1, 2.3, 4.7))) * smoothstep(0.0, 0.6, core + band * 0.4);
  float glow = band * (0.2 + 0.8 * clouds * clouds) * (0.55 + 0.45 * fine) + core * 0.6 * clouds;
  glow *= 1.0 - lanes * 0.9;
  vec3 bandCol = mix(vec3(0.55, 0.6, 0.72), vec3(1.0, 0.86, 0.7), smoothstep(0.1, 0.9, core));
  vec3 col = vec3(0.0045, 0.0052, 0.0085);
  col += bandCol * glow * 0.17;
  // A faint cold veil away from the band, so no direction is flat black
  col += vec3(0.02, 0.025, 0.04) * pow(fbm3(d * 1.6 + 3.3), 3.0) * 1.2;

  float dark = 1.0 - lanes * 0.85;
  col += stars(d, 620.0, mix(0.975, 0.86, band), 0.07, 1.4) * dark * 0.55;
  col += stars(d, 260.0, mix(0.988, 0.95, band), 0.08, 2.6) * dark;
  col += stars(d, 90.0, 0.993, 0.06, 5.0);
  // Dither, so the dark gradient does not band once stored in 8 bits
  col += (hash13(vec3(gl_FragCoord.xy, d.x * 100.0)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

/** Stars with parallax: points scattered along the journey, lit by nearby portals. */
export const starsVertex = /* glsl */ `
attribute float aSize;
attribute float aSeed;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixel;
uniform vec3 uLight[4];
uniform vec3 uLightCol[4];
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * world;
  vec3 col = aColor;
  for (int i = 0; i < 4; i++) {
    float dl = distance(world.xyz, uLight[i]);
    col += uLightCol[i] * 2.4 / (1.0 + dl * dl * 0.05);
  }
  float tw = 0.82 + 0.18 * sin(uTime * (0.5 + aSeed * 2.0) + aSeed * 40.0);
  float size = aSize * uPixel * (11.0 / -mv.z);
  gl_PointSize = clamp(size, 0.0, 7.0 * uPixel);
  // Below a pixel, a star dims instead of shrinking
  vAlpha = tw * smoothstep(150.0, 50.0, -mv.z) * smoothstep(0.3, 2.0, -mv.z) * clamp(size / uPixel, 0.15, 1.0);
  vColor = col;
  gl_Position = projectionMatrix * mv;
}`;

export const starsFragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float core = exp(-r * r * 5.0);
  float wing = exp(-r * 2.6) * 0.25;
  float a = (core + wing) * (1.0 - smoothstep(0.85, 1.0, r)) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}`;

/**
 * Dust: motes in a box that travels with the camera (wrapped around it), so there is
 * always something close by to show motion. As lines they become short streaks along the
 * camera's velocity; as points, soft specks.
 */
export const dustVertex = /* glsl */ `
attribute float aSeed;
attribute float aEnd;
uniform vec3 uCam;
uniform vec3 uVel;
uniform float uBox;
uniform float uPixel;
uniform float uStreak;
uniform float uSpeed;
uniform float uLine;
uniform vec3 uLight[4];
uniform vec3 uLightCol[4];
varying float vA;
varying vec3 vCol;
void main() {
  vec3 rel = mod(position - uCam + uBox * 0.5, uBox) - uBox * 0.5;
  // Streak length follows speed but stays short: motion, not hyperspace
  vec3 v = uVel;
  float vl = length(v);
  if (vl > 18.0) v *= 18.0 / vl;
  vec3 wp = uCam + rel - v * uStreak * aEnd;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  float dist = -mv.z;
  vA = smoothstep(0.6, 3.0, dist) * (1.0 - smoothstep(uBox * 0.28, uBox * 0.5, length(rel))) * (0.3 + 0.7 * aSeed);
  vA *= uLine > 0.5 ? clamp(uSpeed * 0.03, 0.0, 0.45) * (1.0 - aEnd) : 0.55;
  vec3 c = vec3(0.5, 0.53, 0.6);
  for (int i = 0; i < 4; i++) {
    float dl = distance(wp, uLight[i]);
    c += uLightCol[i] * 9.0 / (1.0 + dl * dl * 0.04);
  }
  vCol = c;
  gl_PointSize = clamp((0.5 + aSeed * 1.3) * uPixel * 5.0 / max(dist, 0.1), 0.0, 3.5 * uPixel);
  gl_Position = projectionMatrix * mv;
}`;

export const dustFragment = /* glsl */ `
precision highp float;
uniform float uLine;
varying float vA;
varying vec3 vCol;
void main() {
  float a = vA;
  if (uLine < 0.5) { float r = length(gl_PointCoord - 0.5) * 2.0; a *= exp(-r * r * 3.0); }
  gl_FragColor = vec4(vCol * a, a);
}`;

export const compositeVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/**
 * The background as the eye receives it: light bent around each portal (an Einstein
 * ring of stretched stars hugging its edge), the portal's colour scattered softly into
 * the medium as the camera comes close, a zoom smear at speed, and a lens vignette.
 */
export const compositeFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tBg;
uniform vec2 uRes;
uniform vec4 uLens[4];     // xy: centre (uv), z: radius (fraction of height), w: strength
uniform vec3 uLensCol[4];
uniform float uWarp;
uniform float uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
void main() {
  float aspect = uRes.x / uRes.y;
  vec2 uv = vUv;
  vec2 suv = uv;
  vec3 scatter = vec3(0.0);
  float ring = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 L = uLens[i];
    if (L.z <= 0.0) continue;
    vec2 d = suv - L.xy;
    d.x *= aspect;
    float r = length(d) + 1e-5;
    float R = L.z;
    // Point-mass lens: what is seen at r comes from r - R^2/r, kept local to the portal
    float k = R * R * L.w / r * (1.0 - smoothstep(R * 2.5, R * 7.0, r));
    vec2 nd = d / r * (r - k);
    nd.x /= aspect;
    suv = L.xy + nd;
    ring = max(ring, exp(-pow((r - R * 1.15) / (R * 0.35), 2.0)) * L.w);
    // Light scattered by the dust around it: wide, soft, broken up, never a disc
    vec2 e = (uv - L.xy) * vec2(aspect, 1.0);
    float fall = exp(-length(e) / (R * 2.6 + 0.04));
    float n = vnoise(e / (R + 0.05) * 1.3 + vec2(uTime * 0.02, -uTime * 0.015));
    scatter += uLensCol[i] * fall * (0.45 + 0.55 * n);
  }
  vec2 ca = (uv - 0.5) * (0.0016 + ring * 0.006);
  vec3 col = vec3(texture2D(tBg, suv + ca).r, texture2D(tBg, suv).g, texture2D(tBg, suv - ca).b);
  if (uWarp > 0.02) {
    vec3 acc = col;
    for (int j = 1; j < 7; j++) acc += texture2D(tBg, mix(suv, vec2(0.5), float(j) * 0.009 * uWarp)).rgb;
    col = mix(col, acc / 7.0, clamp(uWarp, 0.0, 1.0));
  }
  col += scatter;
  vec2 v = (uv - 0.5) * vec2(aspect, 1.0);
  col *= mix(0.5, 1.0, smoothstep(1.15, 0.3, length(v)));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;
