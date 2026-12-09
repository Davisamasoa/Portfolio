/**
 * The technologies as a constellation over the line of portals. Each one is a star placed
 * near the portals of the projects that used it (a technology used everywhere sits in the
 * middle, one used once sits by its portal), tied to each of them by a thread of light.
 * Lighting one (`lit`) brightens its threads and lets the others fade. Data only: names
 * and portal indices, nothing about any one project.
 */
import * as THREE from "three";

export interface ConstellationItem {
  name: string;
  /** Indices of the portals of the projects that used it. */
  portals: number[];
}

const starVertex = /* glsl */ `
attribute float aIndex;
attribute float aWeight;
uniform float uLit;
uniform float uFade;
uniform float uPixel;
uniform float uTime;
varying float vA;
varying float vOn;
void main() {
  float on = uLit < -0.5 ? 0.9 : (abs(aIndex - uLit) < 0.5 ? 1.0 : 0.18);
  vOn = abs(aIndex - uLit) < 0.5 ? 1.0 : 0.0;
  vA = on * uFade * (0.85 + 0.15 * sin(uTime * 1.7 + aIndex * 2.1));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uPixel * (7.0 + aWeight * 8.0 + vOn * 9.0) * (95.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const starFragment = /* glsl */ `
precision mediump float;
varying float vA;
varying float vOn;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  float core = exp(-r * r * 18.0);
  float halo = exp(-r * 4.0) * 0.35;
  // A thin cross flare, like a bright star seen through optics
  float flare = (exp(-abs(p.x) * 40.0) * exp(-abs(p.y) * 3.0) + exp(-abs(p.y) * 40.0) * exp(-abs(p.x) * 3.0)) * 0.5;
  float a = (core + halo + flare * (0.4 + vOn * 0.6)) * vA * smoothstep(1.0, 0.7, r);
  vec3 col = mix(vec3(0.82, 0.88, 1.0), vec3(1.0, 0.97, 0.9), core);
  gl_FragColor = vec4(col * a, a);
}`;

const lineVertex = /* glsl */ `
attribute float aIndex;
attribute float aEnd;
uniform float uLit;
uniform float uFade;
varying float vOn;
varying float vEnd;
varying float vIdle;
void main() {
  vOn = abs(aIndex - uLit) < 0.5 ? 1.0 : 0.0;
  vIdle = uLit < -0.5 ? 1.0 : 0.0;
  vEnd = aEnd;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const lineFragment = /* glsl */ `
precision mediump float;
uniform float uFade;
uniform float uTime;
varying float vOn;
varying float vEnd;
varying float vIdle;
void main() {
  // Light runs from the star to the portal along a lit thread
  float pulse = pow(fract(vEnd * 2.0 - uTime * 0.6), 6.0);
  float a = vIdle * 0.13 + vOn * (0.5 + pulse * 0.9);
  a *= uFade * mix(1.0, 0.55, vEnd);
  vec3 col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.95, 0.85), pulse * vOn);
  gl_FragColor = vec4(col * a, a);
}`;

function label(text: string, dpr: number) {
  const size = 28 * dpr;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = `400 ${size}px ui-monospace, "Geist Mono", monospace`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 8 * dpr;
  c.width = w;
  c.height = Math.ceil(size * 1.4);
  ctx.font = font;
  ctx.fillStyle = "#eceae4";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 4 * dpr, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, opacity: 0 });
  const sprite = new THREE.Sprite(mat);
  const h = 0.024;
  sprite.scale.set((h * c.width) / c.height, h, 1);
  sprite.center.set(-0.12, 0.5);
  sprite.renderOrder = 10;
  return sprite;
}

export function makeConstellation(items: ConstellationItem[], portals: THREE.Vector3[], dpr: number) {
  const group = new THREE.Group();
  const n = items.length;
  const max = Math.max(1, ...items.map((it) => it.portals.length));

  // Where each star sits: the centre of its portals, lifted over the line and fanned out
  const stars = items.map((it, i) => {
    const c = new THREE.Vector3();
    for (const p of it.portals) c.add(portals[p]);
    c.divideScalar(Math.max(1, it.portals.length));
    const a = i * 2.39996;
    const spread = 4 + (i % 4) * 2.4;
    return c.add(new THREE.Vector3(Math.cos(a) * spread + 6, 12 + Math.sin(a) * spread * 0.6, Math.sin(a * 1.3) * 4));
  });

  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(stars.flatMap((s) => [s.x, s.y, s.z])), 3));
  sGeo.setAttribute("aIndex", new THREE.BufferAttribute(new Float32Array(items.map((_, i) => i)), 1));
  sGeo.setAttribute("aWeight", new THREE.BufferAttribute(new Float32Array(items.map((it) => it.portals.length / max)), 1));
  const uniforms = { uLit: { value: -1 }, uFade: { value: 0 }, uTime: { value: 0 }, uPixel: { value: dpr } };
  const sMat = new THREE.ShaderMaterial({
    vertexShader: starVertex,
    fragmentShader: starFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const points = new THREE.Points(sGeo, sMat);
  points.frustumCulled = false;
  group.add(points);

  const lPos: number[] = [];
  const lIdx: number[] = [];
  const lEnd: number[] = [];
  items.forEach((it, i) => {
    for (const p of it.portals) {
      const s = stars[i];
      const e = portals[p];
      lPos.push(s.x, s.y, s.z, e.x, e.y, e.z);
      lIdx.push(i, i);
      lEnd.push(0, 1);
    }
  });
  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lPos), 3));
  lGeo.setAttribute("aIndex", new THREE.BufferAttribute(new Float32Array(lIdx), 1));
  lGeo.setAttribute("aEnd", new THREE.BufferAttribute(new Float32Array(lEnd), 1));
  const lMat = new THREE.ShaderMaterial({
    vertexShader: lineVertex,
    fragmentShader: lineFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const lines = new THREE.LineSegments(lGeo, lMat);
  lines.frustumCulled = false;
  group.add(lines);

  const labels = items.map((it, i) => {
    const s = label(it.name, dpr);
    s.position.copy(stars[i]);
    group.add(s);
    return s;
  });

  let litK = 0;
  return {
    group,
    /** `lit`: index of the lit technology or -1; `fade`: 0..1 how present it is. */
    update(time: number, dt: number, lit: number, fade: number) {
      group.visible = fade > 0.002;
      if (!group.visible) return;
      uniforms.uTime.value = time;
      uniforms.uFade.value = fade;
      uniforms.uLit.value = lit;
      litK += ((lit >= 0 ? 1 : 0) - litK) * Math.min(1, dt * 6);
      for (let i = 0; i < n; i++) {
        // Only the lit one is named: the list beside it already names them all
        labels[i].material.opacity = (lit === i ? litK : 0) * fade;
      }
    },
    dispose() {
      sGeo.dispose();
      sMat.dispose();
      lGeo.dispose();
      lMat.dispose();
      for (const l of labels) {
        l.material.map?.dispose();
        l.material.dispose();
      }
    },
  };
}
