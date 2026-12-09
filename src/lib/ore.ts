/**
 * The ore: a WebGL fragment shader of dark stone with veins of gold.
 * The pointer "polishes" it: every pass leaves gold behind, which slowly
 * tarnishes back to black, like the gold of Ouro Preto under iron oxide.
 */

export const ORE_FRAGMENT = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uGlobal;
uniform vec2 uLight;
uniform sampler2D uPolish;
varying vec2 vUv;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
float height(vec2 p){
  vec2 q=vec2(fbm(p+vec2(0.,uTime*.015)),fbm(p+vec2(5.2,1.3-uTime*.01)));
  return fbm(p+1.9*q);
}

void main(){
  vec2 uv=vUv;
  vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*2.6;
  float h=height(p);
  float e=.012;
  vec3 n=normalize(vec3((h-height(p+vec2(e,0.)))*55.,(h-height(p+vec2(0.,e)))*55.,1.));

  float v=fbm(p*1.6+h*2.4+3.1);
  float vein=1.-smoothstep(0.,.05,abs(v-.5));

  float pol=clamp(texture2D(uPolish,uv).r+uGlobal,0.,1.);

  vec3 L=normalize(vec3(uLight,.75));
  float dif=max(dot(n,L),0.);
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float spec=pow(max(dot(n,H),0.),mix(10.,70.,pol));

  vec3 stone=mix(vec3(.03,.028,.026),vec3(.12,.11,.1),h)*(.3+.95*dif);
  vec3 gold=vec3(.79,.6,.32);
  float amt=vein*(.06+.94*pol)+pol*.35*smoothstep(.42,.78,h);
  vec3 col=stone+gold*amt*(.35+1.3*dif)+gold*spec*(.03+1.2*pol)*(.25+vein);

  col*=smoothstep(1.3,.25,length((uv-.5)*vec2(1.,1.25)));
  col+=(hash(uv*uRes+fract(uTime))-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;

const VERTEX = `attribute vec2 aPos;varying vec2 vUv;
void main(){vUv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`;

type OreOptions = {
  /** Fraction of the device pixel ratio to render at (shader is heavy). */
  quality?: number;
  /** Listen to the pointer over this element to polish. */
  pointerTarget?: HTMLElement | null;
  /** Polish along a slow path until the visitor interacts. */
  ghost?: boolean;
  /** Freeze time: render only when something changes. */
  still?: boolean;
};

export type Ore = {
  setGlobal: (v: number) => void;
  destroy: () => void;
};

export function createOre(canvas: HTMLCanvasElement, opts: OreOptions = {}): Ore | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("ore shader:", gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ORE_FRAGMENT));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u("uRes"), uTime = u("uTime"), uGlobal = u("uGlobal"), uLight = u("uLight");

  // Polish map: a small 2D canvas painted by the pointer, uploaded as a texture.
  const map = document.createElement("canvas");
  map.width = 192;
  map.height = 120;
  const mctx = map.getContext("2d")!;
  mctx.fillStyle = "#000";
  mctx.fillRect(0, 0, map.width, map.height);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(u("uPolish"), 0);

  let global = 0;
  let light = { x: -0.4, y: 0.6 };
  let targetLight = { ...light };
  let last: { x: number; y: number } | null = null;
  let ghost = !!opts.ghost;
  let visible = true;
  let raf = 0;
  let dirty = true;
  const start = performance.now();

  const resize = () => {
    const q = opts.quality ?? 0.75;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * q;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    dirty = true;
  };

  const paint = (x: number, y: number, strength: number) => {
    const px = x * map.width, py = y * map.height;
    const from = last ?? { x: px, y: py };
    const dist = Math.hypot(px - from.x, py - from.y);
    const steps = Math.max(1, Math.ceil(dist / 3));
    for (let i = 1; i <= steps; i++) {
      const cx = from.x + ((px - from.x) * i) / steps;
      const cy = from.y + ((py - from.y) * i) / steps;
      const g = mctx.createRadialGradient(cx, cy, 0, cx, cy, 16);
      g.addColorStop(0, `rgba(255,255,255,${0.22 * strength})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = g;
      mctx.fillRect(cx - 16, cy - 16, 32, 32);
    }
    last = { x: px, y: py };
    dirty = true;
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      last = null;
      return;
    }
    if (ghost) {
      ghost = false;
      last = null;
    }
    paint(x, y, 1);
    targetLight = { x: (x - 0.5) * 2.2, y: (0.5 - y) * 2.2 };
  };
  const onLeave = () => (last = null);

  const target = opts.pointerTarget;
  target?.addEventListener("pointermove", onMove, { passive: true });
  target?.addEventListener("pointerdown", onMove, { passive: true });
  target?.addEventListener("pointerleave", onLeave);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    resize();
    wake();
  });
  ro.observe(canvas);
  resize();

  let frameCount = 0;
  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    const t = opts.still ? 0 : (now - start) / 1000;

    if (ghost && !opts.still) {
      const gx = 0.5 + 0.34 * Math.sin(t * 0.37) * Math.cos(t * 0.11);
      const gy = 0.5 + 0.28 * Math.sin(t * 0.53 + 1.2);
      paint(gx, gy, 0.4);
      targetLight = { x: (gx - 0.5) * 2.2, y: (0.5 - gy) * 2.2 };
    }

    // Tarnish: the polish fades back to black, slowly.
    frameCount++;
    if (!opts.still && frameCount % 3 === 0) {
      mctx.fillStyle = "rgba(0,0,0,0.018)";
      mctx.fillRect(0, 0, map.width, map.height);
      dirty = true;
    }

    light.x += (targetLight.x - light.x) * 0.06;
    light.y += (targetLight.y - light.y) * 0.06;

    if (dirty || !opts.still) {
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.LUMINANCE, gl!.LUMINANCE, gl!.UNSIGNED_BYTE, map);
      gl!.uniform2f(uRes, canvas.width, canvas.height);
      gl!.uniform1f(uTime, t);
      gl!.uniform1f(uGlobal, global);
      gl!.uniform2f(uLight, light.x, light.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      dirty = false;
    }
    if (!opts.still || Math.abs(targetLight.x - light.x) > 0.002) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  const wake = () => {
    dirty = true;
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };
  if (opts.still) target?.addEventListener("pointermove", wake, { passive: true });

  return {
    setGlobal(v) {
      global = v;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      target?.removeEventListener("pointermove", onMove);
      target?.removeEventListener("pointerdown", onMove);
      target?.removeEventListener("pointerleave", onLeave);
      target?.removeEventListener("pointermove", wake);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
