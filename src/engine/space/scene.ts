/**
 * The space: one WebGL canvas, one scene. Stars, portals, the camera rig and the render
 * loop live here. It knows portals only through their config and placement, never by
 * project. Loaded on demand by SpaceCanvas, so three.js stays out of the first bundle.
 */
import * as THREE from "three";
import type { PortalConfig, PortalPlacement } from "../../core/types";
import { APPROACH, arcLift, arcPose, diveTarget, fitBack, sectionProgress, segmentAt, viewAt, type CameraPose, type Journey, type Vec3 } from "../path";
import { createPortal, type PortalHandle } from "../portals/factory";
import { makeConstellation, type ConstellationItem } from "./constellation";
import { makeSun } from "./sun";
import { compositeFragment, compositeVertex, dustFragment, dustVertex, skyFragment, skyVertex, starsFragment, starsVertex } from "./shaders";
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
  /** Technologies drawn as stars over the portals, near the about station. */
  constellation?: ConstellationItem[];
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
      uLight: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 9999)) },
      uLightCol: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, mat };
}

/** Bakes the far sky into a cube map once: it has no parallax, so it never needs redrawing. */
function bakeSky(renderer: THREE.WebGLRenderer, size: number) {
  const target = new THREE.WebGLCubeRenderTarget(size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const n = new THREE.Vector3(0.55, 0.85, -0.14).normalize();
  const u = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 0, 1)).normalize();
  const mat = new THREE.ShaderMaterial({ vertexShader: skyVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false, uniforms: { uBandN: { value: n }, uBandU: { value: u } } });
  const box = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), mat);
  const scene = new THREE.Scene();
  scene.add(box);
  const cam = new THREE.CubeCamera(0.1, 100, target);
  cam.update(renderer, scene);
  box.geometry.dispose();
  mat.dispose();
  return target;
}

function makeDust(count: number, box: number, pixel: number) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos.set([(Math.random() - 0.5) * box, (Math.random() - 0.5) * box, (Math.random() - 0.5) * box], i * 3);
    seed[i] = Math.random();
  }
  const uniforms = {
    uCam: { value: new THREE.Vector3() },
    uVel: { value: new THREE.Vector3() },
    uBox: { value: box },
    uPixel: { value: pixel },
    uStreak: { value: 0.06 },
    uSpeed: { value: 0 },
    uLine: { value: 0 },
    uLight: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 9999)) },
    uLightCol: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
  };
  const opts = { vertexShader: dustVertex, fragmentShader: dustFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true };
  const motesGeo = new THREE.BufferGeometry();
  motesGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  motesGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  motesGeo.setAttribute("aEnd", new THREE.BufferAttribute(new Float32Array(count), 1));
  const motes = new THREE.Points(motesGeo, new THREE.ShaderMaterial({ ...opts, uniforms }));
  // The same motes as segments: head where the mote is, tail behind along the velocity
  const lpos = new Float32Array(count * 6);
  const lseed = new Float32Array(count * 2);
  const lend = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    lpos.set(pos.subarray(i * 3, i * 3 + 3), i * 6);
    lpos.set(pos.subarray(i * 3, i * 3 + 3), i * 6 + 3);
    lseed[i * 2] = lseed[i * 2 + 1] = seed[i];
    lend[i * 2 + 1] = 1;
  }
  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute("position", new THREE.BufferAttribute(lpos, 3));
  linesGeo.setAttribute("aSeed", new THREE.BufferAttribute(lseed, 1));
  linesGeo.setAttribute("aEnd", new THREE.BufferAttribute(lend, 1));
  const lineMat = new THREE.ShaderMaterial({ ...opts, uniforms: { ...uniforms, uLine: { value: 1 } } });
  const lines = new THREE.LineSegments(linesGeo, lineMat);
  motes.frustumCulled = lines.frustumCulled = false;
  return { motes, lines, uniforms, dispose: () => [motesGeo, linesGeo, motes.material as THREE.Material, lineMat].forEach((x) => x.dispose()) };
}

const smoothK = (x: number) => x * x * (3 - 2 * x);

export function createSpace(o: SpaceOptions): SpaceController {
  const profile = QUALITY_PROFILE[o.quality];
  let dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);

  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: dpr < 1.5, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.autoClear = false;

  // Two passes: the background (sky and stars) into a texture, then drawn bent around the
  // portals (composite), then the foreground (portals, dust, landmarks) on top
  const sky = bakeSky(renderer, profile.sky);
  const bgScene = new THREE.Scene();
  bgScene.background = sky.texture;
  const bgRT = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
  const composite = new THREE.ShaderMaterial({
    vertexShader: compositeVertex,
    fragmentShader: compositeFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tBg: { value: bgRT.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uLens: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
      uLensCol: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
      uWarp: { value: 0 },
      uTime: { value: 0 },
    },
  });
  const compScene = new THREE.Scene();
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), composite));
  const compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 260);
  const start = o.journey.start;
  camera.position.set(...start);

  const lastZ = o.portals.length ? o.portals[o.portals.length - 1].placement.position[2] : -40;
  const starCount = Math.min(profile.stars + o.portals.length * 600, profile.stars * 2.2);
  const stars = makeStars(Math.round(starCount), 20, lastZ - 120, dpr);
  bgScene.add(stars.points);
  const dust = makeDust(profile.dust, 60, dpr);
  scene.add(dust.motes, dust.lines);

  const portals: PortalHandle[] = o.portals.map(({ config, placement }) => {
    const h = createPortal(config, placement, dpr, profile.extras);
    scene.add(h.group);
    return h;
  });
  const constellation = o.constellation?.length ? makeConstellation(o.constellation, portals.map((p) => p.group.position), dpr) : null;
  if (constellation) scene.add(constellation.group);
  const aboutT = sectionProgress(o.journey, "sobre");
  // The sun is a real place in the space, ahead and to the right of the line of portals:
  // flying along it brings the sun closer (it grows), and every turn of the camera moves
  // it across the view, or out of it (behind you at the contact station)
  const sun = makeSun();
  // Its own pass, after the bent background and before the portals: the lensing would
  // otherwise tear it every time a portal crosses it
  const sunScene = new THREE.Scene();
  sunScene.add(sun.mesh);
  const sunPoint = new THREE.Vector3(30, 8, Math.min(-140, (o.portals.at(-1)?.placement.position[2] ?? -75) - 65));
  const tint = new THREE.Vector3(255, 170, 90);
  const tintS = tint.clone();
  let tintA = 0;
  let tintAS = 0;
  let lastTint = "";
  let lastTintA = "";
  const colors = o.portals.map(({ config }) => new THREE.Color(config.color).multiplyScalar((config.intensity ?? 0.7) * 0.11));
  // Images are decoded off the main thread and sent to the GPU as soon as they arrive,
  // while the portal is still far: decoding or uploading on first sight stalls a frame
  const bitmaps = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  const loader = {
    load(src: string, onLoad: (tex: THREE.Texture) => void) {
      bitmaps.load(src, (bmp) => {
        const tex = new THREE.Texture(bmp as unknown as HTMLImageElement);
        tex.flipY = false;
        tex.needsUpdate = true;
        tex.addEventListener("dispose", () => bmp.close());
        onLoad(tex);
        renderer.initTexture(tex);
      });
    },
  };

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
  const prevPos = new THREE.Vector3(...start);
  const vel = new THREE.Vector3();
  let roll = 0;
  const lensK = o.portals.map(({ config }) => 0.55 + (config.intensity ?? 0.7) * 0.5);
  const lensW = o.portals.map(() => 0);
  const labelState = o.portals.map(() => ({ tf: "", op: "", ready: false, vis: true }));
  const ahead4: number[] = [];
  const lensOn: { i: number; s: { x: number; y: number; r: number }; d: number; opacity: number; w: number }[] = [];
  const litK = o.portals.map(() => 0);
  // A direct flight to a far place (a station), outside the scroll: see travelTo
  let jump: { k: number; dur: number; from: CameraPose; fromT: number; to: number; done: () => void } | null = null;
  const lookAt = new THREE.Vector3(0, 0, -10);
  const fwd = new THREE.Vector3();
  const rel = new THREE.Vector3();
  const right = new THREE.Vector3();
  const ptr = { x: 0, y: 0 };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const surfaces = portals.map((p) => p.surface);

  // Touch screens carry one more line in the label (see .dim-label-tap)
  const touch = window.matchMedia("(hover: none)").matches;
  let w = 1;
  let h = 1;
  const resize = () => {
    w = o.canvas.clientWidth || window.innerWidth;
    h = o.canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    bgRT.setSize(Math.round(w * dpr * profile.bgScale), Math.round(h * dpr * profile.bgScale));
    composite.uniforms.uRes.value.set(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  let raf = 0;
  let ready = false;
  let disposed = false;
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
    // Where the eye is along the journey: during a jump it travels with the camera, so
    // what hangs off it (the sun, the constellation) moves on the flight, never cuts
    let vt = t;
    if (jump) {
      jump.k = Math.min(1, jump.k + dt / jump.dur);
      const e = jump.k < 0.5 ? 4 * jump.k ** 3 : 1 - (-2 * jump.k + 2) ** 3 / 2;
      const dest = viewAt(o.journey, jump.to);
      pose = arcPose(jump.from, dest, e, arcLift(jump.from.position, dest.position));
      vt = jump.fromT + (jump.to - jump.fromT) * e;
      if (jump.k >= 1) {
        const done = jump.done;
        jump = null;
        done();
      }
    }
    goalPos.set(...pose.position);
    goalTarget.set(...pose.target);
    // Narrow screens: step back until the whole portal is in view, sides included
    const back = jump ? 0 : fitBack(o.journey, t, Math.tan(THREE.MathUtils.degToRad(baseFov() / 2)) * camera.aspect);
    if (back > 0) goalPos.addScaledVector(tmp.subVectors(goalPos, goalTarget).normalize(), back);
    if (di >= 0 && frame.dive > 0) {
      const k = frame.dive * frame.dive * (1.6 - 0.6 * frame.dive);
      const p = o.portals[di].placement;
      goalPos.lerp(tmp.set(...diveTarget(p)), k);
      goalTarget.lerp(tmp.set(p.position[0], p.position[1], p.position[2] - 4), Math.min(1, frame.dive * 1.5));
    }
    // On a tall screen the opening looks a little down, so the portals sit above the title
    if (camera.aspect < 0.8 && t < 0.4) goalTarget.y -= 2.2 * (1 - smoothK(t / 0.4));
    // The pointer moves the camera sideways a little; less so in the dive
    const sway = (1 - near) * (o.reducedMotion ? 0 : 1);
    tmp.set(ptr.x * 0.55 * sway, ptr.y * 0.32 * sway, 0);
    goalPos.add(tmp);
    goalTarget.addScaledVector(tmp, -0.6);
    prevPos.copy(pos);
    pos.lerp(goalPos, 1 - Math.exp(-dt * 6));
    camera.position.copy(pos);
    // Velocity (world units per second), smoothed: drives streaks, smear and breathing
    vel.lerp(tmp.subVectors(pos, prevPos).divideScalar(Math.max(dt, 1e-3)), 1 - Math.exp(-dt * 8));
    const speed = vel.length();
    lookAt.copy(goalTarget);
    m.lookAt(pos, goalTarget, up);
    goalQuat.setFromRotationMatrix(m);
    quat.slerp(goalQuat, 1 - Math.exp(-dt * 5));
    camera.quaternion.copy(quat);
    // Bank a touch into sideways motion, like a craft, never enough to unsettle
    right.set(1, 0, 0).applyQuaternion(quat);
    roll += (THREE.MathUtils.clamp(-vel.dot(right) * 0.004, -0.03, 0.03) * (o.reducedMotion ? 0 : 1) - roll) * (1 - Math.exp(-dt * 3));
    camera.rotateZ(roll);
    const fov = baseFov() + near * near * 14 + Math.min(speed * 0.12, 5);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // Portals: detail by distance, light and lensing from the nearest
    const lens = composite.uniforms.uLens.value as THREE.Vector4[];
    const lensCol = composite.uniforms.uLensCol.value as THREE.Vector3[];
    const light = stars.mat.uniforms.uLight.value as THREE.Vector3[];
    const lightCol = stars.mat.uniforms.uLightCol.value as THREE.Vector3[];
    let k = 0;
    const labels = o.labels();
    fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    // The constellation shows only around the about station, and not on tall (phone) screens
    const aboutK = Math.max(0, 1 - Math.abs(vt - aboutT) / 0.6) ** 2;
    constellation?.update(time, dt, frame.litTech, camera.aspect < 0.8 ? 0 : aboutK);
    sun.update(camera, sunPoint, time, 1 - near);
    // Past the last portal (about, contact) the whole line of them stays in sight
    const far = Math.min(1, Math.max(0, frame.t - portals.length + 0.5)) * 110;
    // Only the four nearest portals in front can bend the space: a fifth fades in as it
    // becomes one of them, instead of popping in when a slot frees up
    ahead4.length = 0;
    for (let i = 0; i < portals.length; i++) if (rel.subVectors(portals[i].group.position, pos).dot(fwd) > 3) ahead4.push(i);
    ahead4.sort((a, b) => portals[a].group.position.distanceToSquared(pos) - portals[b].group.position.distanceToSquared(pos));
    ahead4.length = Math.min(ahead4.length, 4);
    for (let i = 0; i < portals.length; i++) {
      const p = portals[i];
      const d = p.group.position.distanceTo(pos);
      const ahead = rel.subVectors(p.group.position, pos).dot(fwd);
      if (d < 170 || i <= seg + 2) p.load(loader);
      const pn = i === di ? near : 0;
      // Lit from outside: these portals reach further and glow, the others step back
      const lit = frame.lit.length ? (frame.lit.includes(i) ? 1 : -1) : 0;
      litK[i] += (lit - litK[i]) * Math.min(1, dt * 5);
      const reach = Math.max(0, litK[i]);
      const opacity = Math.min(1, Math.max(0, (130 + far + reach * 140 - d) / 50)) * (1 - Math.max(0, -litK[i]) * 0.7);
      // Not drawn at all while fully faded: the portal shader is the costliest thing on screen
      const visible = (d < 150 + far || (litK[i] > 0.01 && d < 280)) && ahead > -3 && opacity > 0.002;
      p.group.visible = visible;
      if (visible) p.update(camera, time, { near: pn, hover: Math.max(frame.hover === i ? 1 : 0, reach), opacity, live: d < 55 || i === seg, focus: Math.min(1, Math.max(0, (60 - d) / 44)) });

      // Lensing: wanted while in front of the camera, fading out as the portal slips past
      // (a hard cut-off there made the bent space snap back in one frame)
      const s = visible && ahead > 0.2 ? project(i) : null;
      const want = s && ahead4.includes(i) ? smoothK(Math.min(1, Math.max(0, (ahead - 3) / 7))) : 0;
      // Eased in (a portal joining the nearest four), followed exactly out (already smooth)
      lensW[i] = want > lensW[i] ? lensW[i] + (want - lensW[i]) * (1 - Math.exp(-dt * 3)) : want;
      if (s && lensW[i] > 0.003) lensOn.push({ i, s, d, opacity, w: lensW[i] });
      else if (!s) lensW[i] = Math.min(lensW[i], want);

      const label = labels[i];
      if (label) {
        tmp.set(p.group.position.x, p.group.position.y - p.radius * 1.22, p.group.position.z).project(camera);
        // The opening is a title card: names appear once the journey starts
        const focus = t > 0.22 && ((i === seg && u < APPROACH + 0.12) || (u < 0.3 && i > seg && i <= seg + 2));
        const show = visible && focus && tmp.z < 1 && d > 4 && near < 0.25 ? Math.min(1, Math.max(0, (40 - d) / 14)) : 0;
        // Kept clear of the floating nav at the bottom
        const ly = Math.min((-tmp.y * 0.5 + 0.5) * h, h - (touch ? 200 : 176));
        // Written only when they change: style writes every frame cost layout on slow phones
        const vis = show > 0.02;
        const prev = labelState[i];
        if (vis) {
          const tf = `translate3d(${((tmp.x * 0.5 + 0.5) * w).toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, 0)`;
          if (tf !== prev.tf) label.style.transform = prev.tf = tf;
        }
        const op = show.toFixed(2);
        if (op !== prev.op) label.style.opacity = prev.op = op;
        const ready = i === seg && Math.abs(u - APPROACH) < 0.15 && di < 0;
        if (ready !== prev.ready) label.toggleAttribute("data-ready", (prev.ready = ready));
        if (vis !== prev.vis) label.style.visibility = (prev.vis = vis) ? "visible" : "hidden";
      }
    }
    // The nearest four take the slots; the next one fades in as it moves up (see `rank`)
    lensOn.sort((a, b) => a.d - b.d);
    for (const { i, s, d, opacity, w: lw } of lensOn.slice(0, 4)) {
      const close = Math.min(1, Math.max(0, (30 - d) / 24));
      lens[k].set(s.x / w, 1 - s.y / h, Math.min(s.r / h, 1.4), opacity * lensK[i] * lw);
      lensCol[k].set(colors[i].r, colors[i].g, colors[i].b).multiplyScalar(opacity * (0.25 + close * 0.9) * 0.55 * lw);
      light[k].copy(portals[i].group.position);
      lightCol[k].set(colors[i].r, colors[i].g, colors[i].b).multiplyScalar(opacity * (0.5 + close) * lw);
      k++;
    }
    lensOn.length = 0;
    for (; k < 4; k++) {
      lens[k].set(0, 0, 0, 0);
      lensCol[k].set(0, 0, 0);
      lightCol[k].set(0, 0, 0);
    }

    prevT = t;
    composite.uniforms.uWarp.value = Math.min(Math.max(speed - 20, 0) / 60, 0.6) * (o.reducedMotion ? 0 : 1);
    composite.uniforms.uTime.value = time;
    const du = dust.uniforms;
    du.uCam.value.copy(pos);
    du.uVel.value.copy(vel);
    du.uSpeed.value = speed;
    for (let j = 0; j < 4; j++) {
      du.uLight.value[j].copy(light[j]);
      du.uLightCol.value[j].copy(lightCol[j]);
    }
    stars.mat.uniforms.uTime.value = time;

    // The space is warmed by the sun; the portal ahead takes over as the camera closes in.
    // One continuous blend, so passing from one portal to the next never flips the colour
    const c = colors[di >= 0 ? di : seg];
    const pa = c ? Math.min(1, near * 1.2 + Math.max(0, 1 - Math.abs(u - APPROACH) * 3) * 0.35) : 0;
    const sa = (0.45 + aboutK * 0.45) * (1 - near);
    const total = pa + sa;
    if (total > 0.001) {
      const wp = pa / total;
      const cr = c ? c.r * 900 : 0, cg = c ? c.g * 900 : 0, cb = c ? c.b * 900 : 0;
      tint.set(255 + (cr - 255) * wp, 170 + (cg - 170) * wp, 90 + (cb - 90) * wp);
      tintA = Math.min(1, Math.max(pa, sa));
    } else tintA = 0;
    tintS.lerp(tint, 1 - Math.exp(-dt * 4));
    tintAS += (tintA - tintAS) * (1 - Math.exp(-dt * 4));
    const tintStr = `${Math.round(tintS.x)}, ${Math.round(tintS.y)}, ${Math.round(tintS.z)}`;
    const tintAStr = tintAS.toFixed(2);
    if (tintStr !== lastTint) o.stage.style.setProperty("--tint", (lastTint = tintStr));
    if (tintAStr !== lastTintA) o.stage.style.setProperty("--tint-a", (lastTintA = tintAStr));

    renderer.setRenderTarget(bgRT);
    renderer.clear();
    renderer.render(bgScene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(compScene, compCam);
    renderer.render(sunScene, camera);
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
    if (!ready || raf || paused || document.hidden) return;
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
  // Shaders compile in the driver's own threads before the first frame: drawing straight
  // away would make the page wait, frozen, for all of them. The background is compiled
  // for its own target, whose colour space is part of the program.
  renderer.setRenderTarget(bgRT);
  const compiled = [renderer.compileAsync(bgScene, camera)];
  renderer.setRenderTarget(null);
  compiled.push(renderer.compileAsync(compScene, compCam), renderer.compileAsync(sunScene, camera), renderer.compileAsync(scene, camera));
  void Promise.allSettled(compiled).then(() => {
    if (disposed) return;
    ready = true;
    run();
  });

  return {
    travelTo(to, dur, done) {
      jump = {
        k: 0,
        dur: o.reducedMotion ? 0.01 : dur,
        from: { position: [pos.x, pos.y, pos.z] as Vec3, target: [lookAt.x, lookAt.y, lookAt.z] as Vec3 },
        fromT: jump ? jump.fromT + (jump.to - jump.fromT) * jump.k : frame.t,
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
      disposed = true;
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      o.canvas.removeEventListener("webglcontextlost", onLost);
      portals.forEach((p) => p.dispose());
      stars.points.geometry.dispose();
      stars.mat.dispose();
      dust.dispose();
      constellation?.dispose();
      sun.dispose();
      sky.dispose();
      bgRT.dispose();
      composite.dispose();
      renderer.dispose();
    },
  };
}
