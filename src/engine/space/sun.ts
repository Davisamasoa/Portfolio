/**
 * A sun over the about station: warm, far away (it rides with the camera like the sky),
 * drawn into the background pass so the portals bend its light like everything behind them.
 */
import * as THREE from "three";

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragment = /* glsl */ `
uniform float uTime;
uniform float uFade;
varying vec2 vUv;
void main() {
  vec2 p = vUv;
  float r = length(p);
  float a = atan(p.y, p.x);
  // Disc, a hot rim of corona, a wide warm halo
  float disc = smoothstep(0.05, 0.04, r);
  float corona = 0.006 / (r * r + 0.006);
  float halo = exp(-r * 2.6) * 0.5;
  // Soft rays that breathe slowly, and a thin horizontal streak like a lens would make
  float rays = pow(0.5 + 0.5 * sin(a * 9.0 + sin(a * 3.0 + uTime * 0.15) * 1.6), 6.0) * exp(-r * 5.0) * 0.18;
  float streak = exp(-abs(p.y) * 90.0) * exp(-abs(p.x) * 2.6) * 0.3;
  float edge = smoothstep(1.0, 0.55, r);
  vec3 white = vec3(1.0, 0.97, 0.9);
  vec3 warm = vec3(1.0, 0.62, 0.28);
  vec3 col = white * (disc * 1.6 + corona * 0.5) + mix(warm, white, 0.25) * (halo + rays) + vec3(1.0, 0.78, 0.55) * streak;
  col *= edge * uFade;
  gl_FragColor = vec4(col, 1.0);
}`;

export function makeSun() {
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  const DIST = 200;
  const SIZE = 170;
  return {
    mesh,
    /** `dir` is a fixed world direction: the sun is infinitely far, so it never parallaxes. */
    update(camera: THREE.Camera, dir: THREE.Vector3, time: number, fade: number, zoom = 1) {
      mesh.visible = fade > 0.002;
      if (!mesh.visible) return;
      mesh.position.copy(camera.position).addScaledVector(dir, DIST);
      mesh.quaternion.copy(camera.quaternion);
      mesh.scale.setScalar(SIZE * zoom);
      mat.uniforms.uTime.value = time;
      mat.uniforms.uFade.value = fade;
    },
    dispose() {
      mesh.geometry.dispose();
      mat.dispose();
    },
  };
}
