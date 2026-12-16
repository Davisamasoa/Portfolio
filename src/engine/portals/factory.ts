/**
 * Builds one portal from its config: the tear (surface shader) and the matter it pulls
 * in (points), plus an optional point cloud floating inside. Variants differ by data in
 * VARIANTS (how unstable the rim is, how the vortex winds, how much matter falls in), so
 * a new variant is a new entry here plus, if needed, a branch in the shader.
 */
import * as THREE from "three";
import type { PortalConfig, PortalPlacement } from "../../core/types";
import { PORTAL_RADIUS } from "../path";
import { SHAPE_ID, VARIANT_ID, pointsFragment, pointsVertex, surfaceFragment, surfaceVertex } from "./shaders";

type Character = {
  /** Instability of the outline. */
  edge: number;
  /** Winding and speed of the vortex around it. */
  twist: number;
  spin: number;
  /** Matter falling in: how much, how fast, how much it turns on the way, how flat. */
  inflow: { count: number; speed: number; swirl: number; squash: number; size: number };
};

const VARIANTS: Record<PortalConfig["variant"], Character> = {
  // One language for all: the round, steady tear of a black hole; they differ in pace and matter
  particles: { edge: 0.06, twist: 2.4, spin: 0.12, inflow: { count: 900, speed: 0.05, swirl: 2.6, squash: 1, size: 0.42 } },
  poster: { edge: 0.07, twist: 2.3, spin: 0.16, inflow: { count: 820, speed: 0.06, swirl: 2.4, squash: 1, size: 0.44 } },
  rift: { edge: 0.07, twist: 2.0, spin: 0.18, inflow: { count: 820, speed: 0.07, swirl: 2.2, squash: 1, size: 0.44 } },
  lattice: { edge: 0.05, twist: 2.5, spin: 0.1, inflow: { count: 760, speed: 0.045, swirl: 2.6, squash: 1, size: 0.42 } },
  editorial: { edge: 0.05, twist: 2.6, spin: 0.09, inflow: { count: 760, speed: 0.04, swirl: 2.7, squash: 1, size: 0.42 } },
  organic: { edge: 0.07, twist: 2.2, spin: 0.14, inflow: { count: 820, speed: 0.06, swirl: 2.4, squash: 1, size: 0.44 } },
  default: { edge: 0.06, twist: 2.4, spin: 0.12, inflow: { count: 800, speed: 0.05, swirl: 2.5, squash: 1, size: 0.42 } },
};

function seeded(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Where a portal gets its images: anything that loads a URL into a texture. */
export interface ImageSource {
  load: (src: string, onLoad: (tex: THREE.Texture) => void) => unknown;
}

export interface PortalHandle {
  group: THREE.Group;
  surface: THREE.Mesh;
  radius: number;
  load: (loader: ImageSource) => void;
  update: (camera: THREE.Camera, time: number, opts: { near: number; hover: number; opacity: number; live: boolean; focus: number }) => void;
  dispose: () => void;
}

export function createPortal(cfg: PortalConfig, place: PortalPlacement, pixelRatio: number, extras = 1): PortalHandle {
  const R = PORTAL_RADIUS * place.scale;
  const group = new THREE.Group();
  group.position.set(...place.position);
  const spec = VARIANTS[cfg.variant] ?? VARIANTS.default;
  const size = R * 4.2;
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
    uEdge: { value: spec.edge },
    uTwist: { value: spec.twist },
    uSpin: { value: spec.spin },
    uHalf: { value: size / 2 },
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
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  surface.userData.portalIndex = place.index;
  group.add(surface);

  // Matter spiralling in: (start angle, start radius in R, depth) per particle
  const fl = spec.inflow;
  const count = Math.round(fl.count * extras);
  const rnd = seeded(Math.floor(place.position[2] * -1000) + place.index * 7919);
  const ipos = new Float32Array(count * 3);
  const iseed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    ipos.set([rnd() * Math.PI * 2, 1.25 + Math.pow(rnd(), 1.6) * 1.5, (rnd() - 0.5) * 0.7 * R], i * 3);
    iseed[i] = rnd();
  }
  const igeo = new THREE.BufferGeometry();
  igeo.setAttribute("position", new THREE.BufferAttribute(ipos, 3));
  igeo.setAttribute("aSeed", new THREE.BufferAttribute(iseed, 1));
  const pointsMat = new THREE.ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    uniforms: {
      uTime: { value: 0 },
      uR: { value: R },
      uMode: { value: 5 },
      uSize: { value: fl.size },
      uPixel: { value: pixelRatio },
      uSpeed: { value: fl.speed },
      uSwirl: { value: fl.swirl },
      uSquash: { value: fl.squash },
      uColor: { value: color.clone().lerp(new THREE.Color("#ffffff"), 0.35) },
      uColor2: { value: color2 },
      uOpacity: { value: 1 },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(igeo, pointsMat);
  points.frustumCulled = false;
  group.add(points);

  let loaded = false;
  const textures: THREE.Texture[] = [];
  let cloudMat: THREE.ShaderMaterial | null = null;
  let cloud: THREE.Points | null = null;
  let cloudShapes = 1;
  const load = (loader: ImageSource) => {
    if (loaded) return;
    loaded = true;
    if (cfg.cloud) {
      fetch(cfg.cloud)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((buf) => {
          // Int16: [shapeCount, ...shape0 xyz, ...shape1 xyz, ...], coordinates scaled to ±32767
          const all = new Int16Array(buf);
          const shapes = Math.max(1, Math.min(4, Math.round(all[0])));
          const n = (all.length - 1) / 3 / shapes;
          const shape = (k: number) => all.subarray(1 + Math.min(k, shapes - 1) * n * 3, 1 + (Math.min(k, shapes - 1) + 1) * n * 3);
          const seed = new Float32Array(n).map(() => Math.random());
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(shape(0), 3, true));
          geo.setAttribute("aP1", new THREE.BufferAttribute(shape(1), 3, true));
          geo.setAttribute("aP2", new THREE.BufferAttribute(shape(2), 3, true));
          geo.setAttribute("aP3", new THREE.BufferAttribute(shape(3), 3, true));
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
            premultipliedAlpha: true,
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
        tex.anisotropy = 8;
        // Mirrored outside the image, so the swirl and the blur never show an edge
        tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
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
    // The clocks always run: a clock frozen while far would jump when it came back to life
    uniforms.uTime.value = time;
    local.copy(camera.position);
    surface.worldToLocal(local);
    uniforms.uCam.value.copy(local);
    uniforms.uNear.value = o.near;
    uniforms.uFocus.value += (o.focus - uniforms.uFocus.value) * 0.05;
    uniforms.uHover.value += (o.hover - uniforms.uHover.value) * 0.12;
    uniforms.uOpacity.value = o.opacity;
    const s = 1 + uniforms.uHover.value * 0.035;
    surface.scale.setScalar(s);
    pointsMat.uniforms.uTime.value = time;
    pointsMat.uniforms.uOpacity.value = o.opacity * (1 - o.near) * (0.55 + 0.45 * o.focus);
    if (cloudMat) {
      {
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
  };

  const dispose = () => {
    surface.geometry.dispose();
    (surface.material as THREE.Material).dispose();
    igeo.dispose();
    pointsMat.dispose();
    textures.forEach((t) => t.dispose());
    cloud?.geometry.dispose();
    cloudMat?.dispose();
  };

  return { group, surface, radius: R, load, update, dispose };
}
