/**
 * The space: one WebGL canvas, one scene. Stars, portals, the camera rig and the render
 * loop live here. It knows portals only through their config and placement, never by
 * project. Loaded on demand by SpaceCanvas, so three.js stays out of the first bundle.
 */
import * as THREE from "three";
import type { PortalConfig, PortalPlacement } from "../../core/types";
import { APPROACH, aboutLandmark, arcLift, arcPose, diveTarget, segmentAt, viewAt, type CameraPose, type Journey, type Vec3 } from "../path";
import { createPortal, type PortalHandle } from "../portals/factory";
import { starsFragment, starsVertex } from "../portals/shaders";
import { QUALITY_PROFILE, type Quality } from "../quality";
import { frame } from "../store";

export interface SpaceOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  portals: { config: PortalConfig; placement: PortalPlacement }[];
  journey: Journey;
  quality: Exclude<Quality, "fallback">;
  reducedMotion: boolean;
  labels: () => (HTMLElement | null)[];
  onFail: () => void;
}

export interface SpaceController {
  setPaused: (paused: boolean) => void;
  /** Fly straight to journey progress `to` along an arc, in `dur` seconds (for far places). */
  travelTo: (to: number, dur: number, done: () => void) => void;
  pick: (clientX: number, clientY: number) => number;
  /** Screen centre and radius of a portal, in CSS pixels. */
  project: (i: number) => { x: number; y: number; r: number } | null;
  dispose: () => void;
}

/**
 * The about station's landmark: a slow body of light with a tilted ring, high above the
 * portals, out of sight from the journey. A place to fly to, not a portal.
 */
function makeLandmark(at: Vec3, pixel: number) {
  const n = 5200;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    seed[i] = Math.random();
    if (i < n * 0.55) {
      // A sphere, denser at its surface
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = 4.2 * Math.pow(Math.random(), 0.25);
      const q = Math.sqrt(1 - u * u);
      pos.set([Math.cos(a) * q * r, u * r, Math.sin(a) * q * r], i * 3);
    } else {
      // The ring, tilted, with a little thickness
      const a = Math.random() * Math.PI * 2;
      const r = 7 + Math.random() * 2.6 + (Math.random() < 0.3 ? Math.random() * 1.5 : 0);
      const y = (Math.random() - 0.5) * 0.18;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixel: { value: pixel } },
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixel;
      varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = min((1.2 + aSeed * 1.6) * uPixel * (30.0 / -mv.z), 6.0 * uPixel);
        vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(vec3(1.0, 0.93, 0.82) * vA * smoothstep(0.5, 0.0, d), 1.0);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.position.set(...at);
  points.rotation.set(0.42, 0, -0.3);
  points.frustumCulled = false;
  return { points, mat };
}

function makeStars(count: number, zFrom: number, zTo: number, pixel: number) {
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const seed = new Float32Array(count);
  const col = new Float32Array(count * 3);
  const temps = [
    [0.74, 0.82, 1.0],
    [1.0, 0.94, 0.86],
    [0.92, 0.93, 0.96],
    [1.0, 0.86, 0.74],
  ];
  for (let i = 0; i < count; i++) {
    const near = i % 5 === 0; // a fifth of the stars hug the path: they give parallax
    const spread = near ? 14 : 80;
    const a = Math.random() * Math.PI * 2;
    const r = (near ? 2.5 : 10) + Math.pow(Math.random(), 0.7) * spread;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r * 0.7;
    pos[i * 3 + 2] = zFrom + Math.random() * (zTo - zFrom);
    const big = Math.random();
    size[i] = near ? 0.18 + Math.random() * 0.25 : big > 0.985 ? 1.6 + Math.random() * 1.4 : 0.35 + Math.pow(Math.random(), 3) * 1.1;
    seed[i] = Math.random();
    const t = temps[Math.floor(Math.random() * temps.length)];
    const b = near ? 0.55 : 0.75 + Math.random() * 0.35;
    col.set([t[0] * b, t[1] * b, t[2] * b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: starsVertex,
    fragmentShader: starsFragment,
    uniforms: {
      uTime: { value: 0 },
      uPixel: { value: pixel },
      uLens: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uLight: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 9999)) },
      uLightCol: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
      uAspect: { value: 1 },
      uWarp: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, mat };
}

export function createSpace(o: SpaceOptions): SpaceController {
  const profile = QUALITY_PROFILE[o.quality];
  let dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);

  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: dpr < 1.5, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 260);
  const start = o.journey.start;
  camera.position.set(...start);

  const lastZ = o.portals.length ? o.portals[o.portals.length - 1].placement.position[2] : -40;
  const starCount = Math.min(profile.stars + o.portals.length * 600, profile.stars * 2.2);
  const stars = makeStars(Math.round(starCount), 20, lastZ - 120, dpr);
  scene.add(stars.points);
  const landmark = makeLandmark(aboutLandmark(o.journey), dpr);
  scene.add(landmark.points);

  const portals: PortalHandle[] = o.portals.map(({ config, placement }) => {
    const h = createPortal(config, placement, dpr);
    scene.add(h.group);
    return h;
  });
  const colors = o.portals.map(({ config }) => new THREE.Color(config.color).multiplyScalar((config.intensity ?? 0.7) * 0.11));
  const loader = new THREE.TextureLoader();

  // Rig state: the camera eases towards the journey pose; the pointer adds a small offset
  const pos = new THREE.Vector3(...start);
  const quat = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  const goalQuat = new THREE.Quaternion();
  // A direct flight to a far place (a station), outside the scroll: see travelTo
  let jump: { k: number; dur: number; from: CameraPose; to: number; done: () => void } | null = null;
  const lookAt = new THREE.Vector3(0, 0, -10);
  const fwd = new THREE.Vector3();
  const rel = new THREE.Vector3();
  const right = new THREE.Vector3();
  const ptr = { x: 0, y: 0 };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const surfaces = portals.map((p) => p.surface);

  let w = 1;
  let h = 1;
  const resize = () => {
    w = o.canvas.clientWidth || window.innerWidth;
    h = o.canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    stars.mat.uniforms.uAspect.value = camera.aspect;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  let raf = 0;
  let paused = false;
  let last = performance.now();
  let time = 0;
  let slow = 0;
  let frames = 0;
  let prevT = frame.t;
  const baseFov = () => (camera.aspect < 0.8 ? 64 : 48);

  const project = (i: number) => {
    const p = portals[i];
    if (!p) return null;
    tmp.copy(p.group.position).project(camera);
    if (tmp.z > 1) return null;
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    tmp2.copy(p.group.position).addScaledVector(right, p.radius).project(camera);
    const x = (tmp.x * 0.5 + 0.5) * w;
    const y = (-tmp.y * 0.5 + 0.5) * h;
    const r = Math.abs((tmp2.x - tmp.x) * 0.5 * w);
    return { x, y, r };
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!o.reducedMotion) time += dt;

    // Ease the journey and the pointer
    const ease = 1 - Math.exp(-dt * (o.reducedMotion ? 12 : 3.2));
    frame.t += (frame.goal - frame.t) * ease;
    if (Math.abs(frame.goal - frame.t) < 1e-4) frame.t = frame.goal;
    ptr.x += (frame.px - ptr.x) * (1 - Math.exp(-dt * 2.5));
    ptr.y += (frame.py - ptr.y) * (1 - Math.exp(-dt * 2.5));
    const t = frame.t;
    const seg = segmentAt(o.journey, t);
    const u = t - seg;
    // `near` is the dive: only a click dives into a portal; scrolling flies past
    const di = frame.diveIndex;
    const near = di >= 0 ? frame.dive : 0;

    let pose = viewAt(o.journey, t);
    if (jump) {
      jump.k = Math.min(1, jump.k + dt / jump.dur);
      const e = jump.k < 0.5 ? 4 * jump.k ** 3 : 1 - (-2 * jump.k + 2) ** 3 / 2;
      const dest = viewAt(o.journey, jump.to);
      pose = arcPose(jump.from, dest, e, arcLift(jump.from.position, dest.position));
      if (jump.k >= 1) {
        const done = jump.done;
        jump = null;
        done();
      }
    }
    goalPos.set(...pose.position);
    goalTarget.set(...pose.target);
    if (di >= 0 && frame.dive > 0) {
      const k = frame.dive * frame.dive * (1.6 - 0.6 * frame.dive);
      const p = o.portals[di].placement;
      goalPos.lerp(tmp.set(...diveTarget(p)), k);
      goalTarget.lerp(tmp.set(p.position[0], p.position[1], p.position[2] - 4), Math.min(1, frame.dive * 1.5));
    }
    // The pointer moves the camera sideways a little; less so in the dive
    const sway = (1 - near) * (o.reducedMotion ? 0 : 1);
    tmp.set(ptr.x * 0.55 * sway, ptr.y * 0.32 * sway, 0);
    goalPos.add(tmp);
    goalTarget.addScaledVector(tmp, -0.6);
    pos.lerp(goalPos, 1 - Math.exp(-dt * 6));
    camera.position.copy(pos);
    lookAt.copy(goalTarget);
    m.lookAt(pos, goalTarget, up);
    goalQuat.setFromRotationMatrix(m);
    quat.slerp(goalQuat, 1 - Math.exp(-dt * 5));
    camera.quaternion.copy(quat);
    const fov = baseFov() + near * near * 14;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // Portals: detail by distance, light and lensing from the nearest
    const lens = stars.mat.uniforms.uLens.value as THREE.Vector4[];
    const light = stars.mat.uniforms.uLight.value as THREE.Vector3[];
    const lightCol = stars.mat.uniforms.uLightCol.value as THREE.Vector3[];
    let k = 0;
    const labels = o.labels();
    fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    for (let i = 0; i < portals.length; i++) {
      const p = portals[i];
      const d = p.group.position.distanceTo(pos);
      const ahead = rel.subVectors(p.group.position, pos).dot(fwd);
      const visible = d < 150 && ahead > -3;
      p.group.visible = visible;
      if (d < 110 || i <= seg + 2) p.load(loader);
      const pn = i === di ? near : 0;
      const opacity = Math.min(1, Math.max(0, (130 - d) / 50));
      if (visible) p.update(camera, time, { near: pn, hover: frame.hover === i ? 1 : 0, opacity, live: d < 55 || i === seg, focus: Math.min(1, Math.max(0, (34 - d) / 26)) });

      if (visible && k < 4 && ahead > 1) {
        const s = project(i);
        tmp.copy(p.group.position).applyMatrix4(camera.matrixWorldInverse);
        if (s) {
          lens[k].set((s.x / w) * 2 - 1, -((s.y / h) * 2 - 1), (s.r / h) * 2 * 0.9 * opacity, -tmp.z);
          light[k].copy(p.group.position);
          lightCol[k].set(colors[i].r, colors[i].g, colors[i].b).multiplyScalar(opacity);
          k++;
        }
      }

      const label = labels[i];
      if (label) {
        tmp.set(p.group.position.x, p.group.position.y - p.radius * 1.22, p.group.position.z).project(camera);
        const focus = (i === seg && u < APPROACH + 0.12) || (u < 0.3 && i > seg && i <= seg + 2);
        const show = visible && focus && tmp.z < 1 && d > 4 && near < 0.25 ? Math.min(1, Math.max(0, (40 - d) / 14)) : 0;
        // Kept clear of the floating nav at the bottom
        const ly = Math.min((-tmp.y * 0.5 + 0.5) * h, h - 150);
        label.style.transform = `translate3d(${((tmp.x * 0.5 + 0.5) * w).toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, 0)`;
        label.style.opacity = show.toFixed(3);
        label.toggleAttribute("data-ready", i === seg && Math.abs(u - APPROACH) < 0.15 && di < 0);
        label.style.visibility = show > 0.02 ? "visible" : "hidden";
      }
    }
    for (; k < 4; k++) {
      lens[k].set(0, 0, 0, 0);
      lightCol[k].set(0, 0, 0);
    }

    const speed = Math.abs(t - prevT) / Math.max(dt, 1e-3);
    prevT = t;
    stars.mat.uniforms.uWarp.value += (Math.min(speed * 0.5, 1) - stars.mat.uniforms.uWarp.value) * 0.1;
    stars.mat.uniforms.uTime.value = time;
    landmark.mat.uniforms.uTime.value = time;
    landmark.points.rotation.y = time * 0.05;

    // The space takes on the colour of the portal ahead as the camera closes in
    const c = colors[di >= 0 ? di : seg];
    if (c) {
      const a = Math.min(1, near * 1.2 + Math.max(0, 1 - Math.abs(u - APPROACH) * 3) * 0.35);
      o.stage.style.setProperty("--tint", `${Math.round(c.r * 900)}, ${Math.round(c.g * 900)}, ${Math.round(c.b * 900)}`);
      o.stage.style.setProperty("--tint-a", a.toFixed(3));
    }

    renderer.render(scene, camera);

    // Adapt resolution when frames run long
    frames++;
    if (dt > 0.024) slow++;
    if (frames >= 90) {
      if (slow > 45 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        renderer.setPixelRatio(dpr);
        resize();
      }
      frames = 0;
      slow = 0;
    }
  };

  const run = () => {
    if (raf || paused || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener("visibilitychange", onVisibility);
  const onLost = (e: Event) => {
    e.preventDefault();
    stop();
    o.onFail();
  };
  o.canvas.addEventListener("webglcontextlost", onLost);
  run();

  return {
    travelTo(to, dur, done) {
      jump = {
        k: 0,
        dur: o.reducedMotion ? 0.01 : dur,
        from: { position: [pos.x, pos.y, pos.z] as Vec3, target: [lookAt.x, lookAt.y, lookAt.z] as Vec3 },
        to,
        done,
      };
      frame.t = frame.goal = to;
    },
    setPaused(p) {
      paused = p;
      if (p) stop();
      else run();
    },
    pick(x, y) {
      const r = o.canvas.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(surfaces.filter((s) => s.parent?.visible), false);
      for (const hit of hits) {
        // Only count hits inside the outline, not on the glow margin of the plane
        const local = hit.object.worldToLocal(hit.point.clone());
        const p = portals[hit.object.userData.portalIndex as number];
        if (Math.hypot(local.x, local.y) < p.radius * 1.05) return hit.object.userData.portalIndex as number;
      }
      return -1;
    },
    project,
    dispose() {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      o.canvas.removeEventListener("webglcontextlost", onLost);
      portals.forEach((p) => p.dispose());
      stars.points.geometry.dispose();
      stars.mat.dispose();
      landmark.points.geometry.dispose();
      landmark.mat.dispose();
      renderer.dispose();
    },
  };
}
