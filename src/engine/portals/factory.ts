/**
 * Builds one portal from its config: the surface (shader), the points that live around
 * it, an optional structure (lines), and its glow. Variants differ by data in VARIANTS,
 * so a new variant is a new entry here plus, if needed, a branch in the shader.
 */
import * as THREE from "three";
import type { PortalConfig, PortalPlacement } from "../../core/types";
import { PORTAL_RADIUS } from "../path";
import { SHAPE_ID, VARIANT_ID, pointsFragment, pointsVertex, surfaceFragment, surfaceVertex } from "./shaders";


type Extra = { mode: number; count: number; size: number; color?: string; spread: (r: number, rnd: () => number) => [number, number, number] };

/** What surrounds each variant. */
const VARIANTS: Record<PortalConfig["variant"], { extra?: Extra; structure?: "hexprism" | "frame" }> = {
  particles: {
    extra: {
      mode: 0,
      count: 2600,
      size: 0.55,
      spread: (r, rnd) => {
        const a = rnd() * Math.PI * 2;
        const rr = r * (1.08 + Math.pow(rnd(), 3) * 0.55);
        return [Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - 0.5) * 0.25 * r];
      },
    },
  },
  poster: {
    extra: {
      mode: 1,
      count: 140,
      size: 2.4,
      spread: (r, rnd) => {
        const a = rnd() * Math.PI * 2;
        const rr = r * (1.15 + rnd() * 0.9);
        return [Math.cos(a) * rr, Math.sin(a) * rr * 1.1, (rnd() - 0.3) * r];
      },
    },
  },
  rift: { extra: { mode: 2, count: 420, size: 1.1, spread: (r, rnd) => [(rnd() - 0.5) * 1.5 * r, 0, (rnd() - 0.5) * 0.6] } },
  lattice: { structure: "hexprism" },
  editorial: { structure: "frame" },
  organic: {
    extra: {
      mode: 3,
      count: 26,
      size: 4.5,
      spread: (r, rnd) => {
        const a = rnd() * Math.PI * 2;
        const rr = r * (1.2 + rnd() * 0.7);
        return [Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - 0.5) * r];
      },
    },
  },
  default: {},
};

function seeded(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface PortalHandle {
  group: THREE.Group;
  surface: THREE.Mesh;
  radius: number;
  load: (loader: THREE.TextureLoader) => void;
  update: (camera: THREE.Camera, time: number, opts: { near: number; hover: number; opacity: number; live: boolean; focus: number }) => void;
  dispose: () => void;
}

export function createPortal(cfg: PortalConfig, place: PortalPlacement, pixelRatio: number): PortalHandle {
  const R = PORTAL_RADIUS * place.scale;
  const group = new THREE.Group();
  group.position.set(...place.position);
  const spec = VARIANTS[cfg.variant] ?? VARIANTS.default;
  const color = new THREE.Color(cfg.color);
  const color2 = new THREE.Color(cfg.color2 ?? cfg.color);
  const intensity = cfg.intensity ?? 0.7;

  const uniforms = {
    uR: { value: R },
    uShape: { value: SHAPE_ID[cfg.shape] },
    uVariant: { value: VARIANT_ID[cfg.variant] },
    uTime: { value: 0 },
    uCam: { value: new THREE.Vector3(0, 0, 10) },
    uColor: { value: color },
    uColor2: { value: color2 },
    uIntensity: { value: intensity },
    uHover: { value: 0 },
    uOpacity: { value: 1 },
    uNear: { value: 0 },
    uFocus: { value: 0 },
    uB0: { value: null as THREE.Texture | null },
    uB1: { value: null as THREE.Texture | null },
    uB2: { value: null as THREE.Texture | null },
    uBn: { value: 0 },
    uBa: { value: new THREE.Vector3(1, 1, 1) },
    uF0: { value: null as THREE.Texture | null },
    uF1: { value: null as THREE.Texture | null },
    uF2: { value: null as THREE.Texture | null },
    uF3: { value: null as THREE.Texture | null },
    uFn: { value: 0 },
    uFa: { value: new THREE.Vector4(1, 1, 1, 1) },
  };
  const size = R * 3.2;
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  surface.userData.portalIndex = place.index;
  group.add(surface);

  // Light thrown into space around the portal: a soft radial falloff that reaches zero
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader:
      "uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; void main() { float r = length(vUv - 0.5) * 2.0; float a = pow(max(1.0 - r, 0.0), 2.6); gl_FragColor = vec4(uColor, a * uOpacity); }",
    uniforms: { uColor: { value: color }, uOpacity: { value: 0.5 * intensity } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(R * 7, R * 7), haloMat);
  halo.position.z = -0.4;
  halo.renderOrder = -1;
  group.add(halo);

  let points: THREE.Points | null = null;
  let pointsMat: THREE.ShaderMaterial | null = null;
  if (spec.extra) {
    const e = spec.extra;
    const rnd = seeded(Math.floor(place.position[2] * -1000) + place.index * 7919);
    const pos = new Float32Array(e.count * 3);
    const seed = new Float32Array(e.count);
    for (let i = 0; i < e.count; i++) {
      pos.set(e.spread(R, rnd), i * 3);
      seed[i] = rnd();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    pointsMat = new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: {
        uTime: { value: 0 },
        uR: { value: R },
        uMode: { value: e.mode },
        uSize: { value: e.size },
        uPixel: { value: pixelRatio },
        uColor: { value: cfg.variant === "particles" ? new THREE.Color("#f4f2ec") : color },
        uColor2: { value: color2 },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: e.mode === 1 || e.mode === 3 ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    points = new THREE.Points(geo, pointsMat);
    group.add(points);
  }

  let structure: THREE.LineSegments | null = null;
  if (spec.structure === "hexprism") {
    // A hexagonal prism drawn in thin lines, the portal's own scaffolding
    const pts: number[] = [];
    const ring = (z: number, r: number) =>
      Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        return [Math.cos(a) * r, Math.sin(a) * r, z];
      });
    const a = ring(0.6, R * 1.16);
    const b = ring(-1.4, R * 1.16);
    const c = ring(-3.4, R * 0.9);
    for (let k = 0; k < 6; k++) {
      const n = (k + 1) % 6;
      pts.push(...a[k], ...a[n], ...b[k], ...b[n], ...c[k], ...c[n], ...a[k], ...b[k], ...b[k], ...c[k]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    structure = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
    group.add(structure);
  } else if (spec.structure === "frame") {
    // Offset frames behind the print, like proofs stacked on a wall
    const pts: number[] = [];
    const rect = (w: number, h: number, x: number, y: number, z: number) => {
      const c = [
        [x - w, y - h, z],
        [x + w, y - h, z],
        [x + w, y + h, z],
        [x - w, y + h, z],
      ];
      for (let k = 0; k < 4; k++) pts.push(...c[k], ...c[(k + 1) % 4]);
    };
    rect(R * 0.74, R, R * 0.12, -R * 0.1, -0.8);
    rect(R * 0.74, R, R * 0.24, -R * 0.2, -1.6);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    structure = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 }));
    group.add(structure);
  }

  let loaded = false;
  const textures: THREE.Texture[] = [];
  let cloudMat: THREE.ShaderMaterial | null = null;
  let cloud: THREE.Points | null = null;
  let cloudShapes = 1;
  const load = (loader: THREE.TextureLoader) => {
    if (loaded) return;
    loaded = true;
    if (cfg.cloud) {
      fetch(cfg.cloud)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((buf) => {
          // Float32: [shapeCount, ...shape0 xyz, ...shape1 xyz, ...]
          const all = new Float32Array(buf);
          const shapes = Math.max(1, Math.min(4, Math.round(all[0])));
          const n = (all.length - 1) / 3 / shapes;
          const shape = (k: number) => all.subarray(1 + Math.min(k, shapes - 1) * n * 3, 1 + (Math.min(k, shapes - 1) + 1) * n * 3);
          const seed = new Float32Array(n).map(() => Math.random());
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(shape(0), 3));
          geo.setAttribute("aP1", new THREE.BufferAttribute(shape(1), 3));
          geo.setAttribute("aP2", new THREE.BufferAttribute(shape(2), 3));
          geo.setAttribute("aP3", new THREE.BufferAttribute(shape(3), 3));
          geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
          cloudShapes = shapes;
          cloudMat = new THREE.ShaderMaterial({
            vertexShader: pointsVertex,
            fragmentShader: pointsFragment,
            uniforms: {
              uTime: { value: 0 },
              uR: { value: R },
              uMode: { value: 4 },
              uFromIdx: { value: 0 },
              uToIdx: { value: 0 },
              uMorph: { value: 0 },
              uSize: { value: 0.42 },
              uPixel: { value: pixelRatio },
              uColor: { value: new THREE.Color("#f4f2ec") },
              uColor2: { value: color2 },
              uOpacity: { value: 0 },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          cloud = new THREE.Points(geo, cloudMat);
          cloud.frustumCulled = false;
          group.add(cloud);
        })
        .catch(() => {});
    }
    const take = (src: string, onTex: (tex: THREE.Texture, aspect: number) => void) =>
      loader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.anisotropy = 4;
        const img = tex.image as { width: number; height: number };
        textures.push(tex);
        onTex(tex, img.width / img.height);
      });
    const backs = cfg.layers.slice(0, 3);
    const backAspect = uniforms.uBa.value;
    let backsIn = 0;
    backs.forEach((src, i) =>
      take(src, (tex, aspect) => {
        (uniforms[`uB${i}` as "uB0"] as { value: THREE.Texture | null }).value = tex;
        backAspect.setComponent(i, aspect);
        // Show the turns only once every image is there
        if (++backsIn === backs.length) uniforms.uBn.value = backs.length;
      }),
    );
    const figs = (cfg.figures ?? []).slice(0, 4);
    const figAspect = uniforms.uFa.value;
    let figsIn = 0;
    figs.forEach((src, i) =>
      take(src, (tex, aspect) => {
        (uniforms[`uF${i}` as "uF0"] as { value: THREE.Texture | null }).value = tex;
        figAspect.setComponent(i, aspect);
        if (++figsIn === figs.length) uniforms.uFn.value = figs.length;
      }),
    );
  };

  const local = new THREE.Vector3();
  const look = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const id = new THREE.Quaternion();

  let face = 0.35;
  const update: PortalHandle["update"] = (camera, time, o) => {
    // Turn a little towards the camera as it passes, so portals feel like objects
    m.lookAt(camera.position, group.position, up);
    look.setFromRotationMatrix(m);
    // Seen from behind (the camera turned around), it swings round to face it
    const behind = camera.position.z < group.position.z - 0.5 ? 1 : 0.35;
    face += (behind - face) * 0.06;
    group.quaternion.slerpQuaternions(id, look, face * (1 - o.near));
    if (o.live) uniforms.uTime.value = time;
    local.copy(camera.position);
    surface.worldToLocal(local);
    uniforms.uCam.value.copy(local);
    uniforms.uNear.value = o.near;
    uniforms.uFocus.value += (o.focus - uniforms.uFocus.value) * 0.05;
    uniforms.uHover.value += (o.hover - uniforms.uHover.value) * 0.12;
    uniforms.uOpacity.value = o.opacity;
    const s = 1 + uniforms.uHover.value * 0.035;
    surface.scale.setScalar(s);
    haloMat.uniforms.uOpacity.value = 0.5 * intensity * o.opacity * (1 - o.near * 0.6) * (1 + uniforms.uHover.value * 0.5);
    if (pointsMat) {
      if (o.live) pointsMat.uniforms.uTime.value = time;
      pointsMat.uniforms.uOpacity.value = o.opacity * (1 - o.near);
    }
    if (cloudMat) {
      if (o.live) {
        cloudMat.uniforms.uTime.value = time;
        // Hold each shape, then morph into the next
        const ph = time / 6;
        const k = Math.floor(ph) % cloudShapes;
        cloudMat.uniforms.uFromIdx.value = k;
        cloudMat.uniforms.uToIdx.value = (k + 1) % cloudShapes;
        cloudMat.uniforms.uMorph.value = Math.min(1, Math.max(0, (ph % 1 - 0.6) / 0.4));
      }
      const op = cloudMat.uniforms.uOpacity;
      op.value += (o.opacity - op.value) * 0.05;
    }
    if (structure) {
      if (o.live) structure.rotation.z = time * 0.05;
      (structure.material as THREE.LineBasicMaterial).opacity = 0.55 * o.opacity * (1 - o.near);
    }
  };

  const dispose = () => {
    surface.geometry.dispose();
    (surface.material as THREE.Material).dispose();
    halo.geometry.dispose();
    haloMat.dispose();
    points?.geometry.dispose();
    pointsMat?.dispose();
    structure?.geometry.dispose();
    (structure?.material as THREE.Material | undefined)?.dispose();
    textures.forEach((t) => t.dispose());
    cloud?.geometry.dispose();
    cloudMat?.dispose();
  };

  return { group, surface, radius: R, load, update, dispose };
}
