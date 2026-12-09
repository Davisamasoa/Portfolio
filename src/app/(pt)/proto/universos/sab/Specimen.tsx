"use client";

import React, { useEffect, useRef } from "react";
import { SHAPES, Shape, generateShape } from "./specimens";

// The specimen: one fixed WebGL canvas behind the page, a cloud of particles that turns
// from one commodity into the next as you scroll.
//
// Sections declare the specimen with markers (`specimenProps` from `lib/specimen.ts`):
// which shape, which frame element it fills and how visible it is. The specimen holds a
// marker's shape while the middle of the screen is near that marker's centre and morphs
// between neighbours in the space between them, so every turn of the wheel moves it. It is
// fitted to its frame's box on every frame, so it travels with the page and never lands on
// text. The canvas is white particles with `mix-blend-difference`: black on the white
// sections, white on the black ones.

const COUNT_DESKTOP = 26000;
const COUNT_MOBILE = 14000;
const FOV = 35;
const CAMERA_Z = 6;

// Share of the frame's shorter side the specimen's diameter fills
const FILL = 0.84;

// Centre and radius in canvas pixels
type Box = { x: number; y: number; r: number };
type State = { shape: Shape; opacity: number; box: Box | null };

const vertex = /* glsl */ `
	attribute vec3 aFrom;
	attribute vec3 aTo;
	attribute vec3 aDust;
	attribute float aRand;
	uniform float uMix;
	uniform float uGather;
	uniform float uTime;
	uniform float uSize;
	uniform float uPixelRatio;
	uniform vec2 uMouse;
	uniform float uMouseForce;
	uniform float uAspect;
	varying float vAlpha;

	void main() {
		// Each particle leaves and lands at its own moment, so the change ripples through
		float delay = aRand * 0.45;
		float t = clamp((uMix - delay) / 0.55, 0.0, 1.0);
		t = t * t * (3.0 - 2.0 * t);
		vec3 p = mix(aFrom, aTo, t);

		// Midway, the particles lift off into a loose swirl before settling
		float lift = sin(3.14159 * t);
		vec3 dir = normalize(vec3(sin(aRand * 91.7), cos(aRand * 57.3), sin(aRand * 23.1 + 1.3)));
		p += dir * lift * (0.1 + 0.22 * aRand);

		// Gathering from dust at the opening
		float g = clamp((uGather - aRand * 0.5) / 0.5, 0.0, 1.0);
		g = 1.0 - pow(1.0 - g, 3.0);
		p = mix(aDust, p, g);

		// A slow breath, so the specimen is never frozen
		p += 0.008 * vec3(
			sin(uTime * 1.3 + aRand * 40.0),
			cos(uTime * 1.1 + aRand * 31.0),
			sin(uTime * 0.9 + aRand * 17.0)
		);

		vec4 mv = modelViewMatrix * vec4(p, 1.0);
		vec4 clip = projectionMatrix * mv;

		// The cursor parts the particles around it
		vec2 ndc = clip.xy / clip.w;
		vec2 d = ndc - uMouse;
		d.x *= uAspect;
		float f = exp(-dot(d, d) * 30.0) * uMouseForce;
		mv.xy += normalize(d + 1e-5) * f * 0.35;

		gl_Position = projectionMatrix * mv;
		float depth = -mv.z;
		gl_PointSize = uSize * uPixelRatio * (0.7 + aRand * 0.6) * (${CAMERA_Z.toFixed(1)} / depth);
		// Nearer particles read brighter, the far side of the solid recedes
		vAlpha = clamp(1.25 - (depth - ${CAMERA_Z.toFixed(1)} + 1.0) * 0.42, 0.18, 1.0);
	}
`;

const fragment = /* glsl */ `
	uniform float uOpacity;
	varying float vAlpha;

	void main() {
		float r = length(gl_PointCoord - 0.5);
		if (r > 0.5) discard;
		float a = smoothstep(0.5, 0.15, r) * vAlpha * uOpacity;
		gl_FragColor = vec4(vec3(1.0), a);
	}
`;

function readState(el: HTMLElement): State {
	const d = el.dataset;
	const shape = (SHAPES as readonly string[]).includes(d.specimen ?? "") ? (d.specimen as Shape) : "ore";
	const frame = d.frame ? document.getElementById(d.frame) : null;
	let box: Box | null = null;
	if (frame) {
		const r = frame.getBoundingClientRect();
		if (r.width > 0) box = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: (Math.min(r.width, r.height) / 2) * FILL };
	}
	return { shape, opacity: box ? Number(d.opacity ?? 1) : 0, box };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Specimen({ gather }: { gather?: number } = {}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	// Read every frame, so the page can drive the opening "gather from dust" from outside
	const gatherRef = useRef<number | undefined>(gather);
	gatherRef.current = gather;

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let disposed = false;
		let cleanup = () => {};

		import("three").then((THREE) => {
			if (disposed) return;

			const desktop = window.matchMedia("(min-width: 1024px)").matches;
			const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const count = desktop ? COUNT_DESKTOP : COUNT_MOBILE;

			let renderer: InstanceType<typeof THREE.WebGLRenderer>;
			try {
				renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
			} catch {
				return; // No WebGL: the page reads fine without the specimen
			}
			renderer.setClearColor(0x000000, 0);
			const pixelRatio = Math.min(window.devicePixelRatio, 2);
			renderer.setPixelRatio(pixelRatio);

			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
			camera.position.z = CAMERA_Z;

			// One buffer per shape, uploaded once; a morph only swaps which two are bound
			const attributes = new Map<Shape, InstanceType<typeof THREE.BufferAttribute>>();
			const attributeFor = (shape: Shape) => {
				let a = attributes.get(shape);
				if (!a) {
					a = new THREE.BufferAttribute(generateShape(shape, count), 3);
					attributes.set(shape, a);
				}
				return a;
			};

			const geometry = new THREE.BufferGeometry();
			const rand = new Float32Array(count);
			for (let i = 0; i < count; i++) rand[i] = Math.random();
			geometry.setAttribute("position", attributeFor("dust"));
			geometry.setAttribute("aDust", attributeFor("dust"));
			geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
			geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);

			const uniforms = {
				uMix: { value: 0 },
				uGather: { value: reduceMotion ? 1 : 0 },
				uTime: { value: 0 },
				uSize: { value: desktop ? 2.1 : 2.4 },
				uPixelRatio: { value: pixelRatio },
				uMouse: { value: new THREE.Vector2(9, 9) },
				uMouseForce: { value: 0 },
				uAspect: { value: 1 },
				uOpacity: { value: 1 },
			};
			const material = new THREE.ShaderMaterial({
				vertexShader: vertex,
				fragmentShader: fragment,
				uniforms,
				transparent: true,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
			});
			const points = new THREE.Points(geometry, material);
			scene.add(points);

			let from: Shape | null = null;
			let to: Shape | null = null;
			const bind = (a: Shape, b: Shape) => {
				if (a === from && b === to) return;
				from = a;
				to = b;
				geometry.setAttribute("aFrom", attributeFor(a));
				geometry.setAttribute("aTo", attributeFor(b));
			};

			let width = 0;
			let height = 0;
			const resize = () => {
				width = canvas.clientWidth;
				height = canvas.clientHeight;
				renderer.setSize(width, height, false);
				camera.aspect = width / height;
				camera.updateProjectionMatrix();
				uniforms.uAspect.value = width / height;
			};
			resize();
			window.addEventListener("resize", resize);

			// The cursor, eased, in normalised device coordinates
			const mouse = { x: 9, y: 9, tx: 9, ty: 9, force: 0, target: 0, tiltX: 0, tiltY: 0 };
			const onMove = (e: PointerEvent) => {
				if (e.pointerType !== "mouse") return;
				mouse.tx = (e.clientX / width) * 2 - 1;
				mouse.ty = -(e.clientY / height) * 2 + 1;
				if (mouse.x > 5) {
					mouse.x = mouse.tx;
					mouse.y = mouse.ty;
				}
				mouse.target = 1;
			};
			const onLeave = () => (mouse.target = 0);
			if (!reduceMotion) {
				window.addEventListener("pointermove", onMove, { passive: true });
				document.documentElement.addEventListener("pointerleave", onLeave);
			}

			// Where the scroll puts the specimen: hold at each marker's centre, morph between
			const current = { x: 0, y: 0, r: 0, opacity: 0 };
			let markers: HTMLElement[] = [];
			const collect = () => {
				markers = Array.from(document.querySelectorAll<HTMLElement>("[data-specimen]"));
			};
			collect();

			// Build the other shapes while the browser is idle, so no morph waits on one
			const pending = [...SHAPES];
			let idle = 0;
			const warm = () => {
				const next = pending.shift();
				if (!next || disposed) return;
				attributeFor(next);
				idle = window.setTimeout(warm, 30);
			};
			idle = window.setTimeout(warm, 600);
			const observer = new MutationObserver(collect);
			observer.observe(document.body, { childList: true, subtree: true });

			const target = () => {
				// Markers hidden at this width (display: none) have no box and are skipped
				const live: { el: HTMLElement; centre: number }[] = [];
				for (const el of markers) {
					const r = el.getBoundingClientRect();
					if (r.height > 0) live.push({ el, centre: r.top + r.height / 2 });
				}
				if (!live.length) return null;
				const anchor = window.innerHeight * 0.5;
				const centres = live.map((m) => m.centre);
				let i = centres.findIndex((c) => c > anchor);
				if (i === -1) i = live.length;
				const a = readState(live[Math.max(0, i - 1)].el);
				if (i === 0 || i === live.length) return { a, b: a, t: 0 };
				const b = readState(live[i].el);
				const u = (anchor - centres[i - 1]) / (centres[i] - centres[i - 1]);
				// The middle half of the gap is the morph; a quarter either side holds still
				return { a, b, t: Math.min(1, Math.max(0, (u - 0.25) / 0.5)) };
			};

			const visibleHeight = 2 * Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
			const start = performance.now();
			const gatherAt = reduceMotion ? 0 : 1.5; // seconds, as the intro lifts
			let frame = 0;
			let last = start;
			let drawn = false;

			const tick = (now: number) => {
				frame = requestAnimationFrame(tick);
				const dt = Math.min(0.05, (now - last) / 1000);
				last = now;
				const time = (now - start) / 1000;

				const state = target();
				if (state) {
					bind(state.a.shape, state.b.shape);
					uniforms.uMix.value = state.t;
					const e = smooth(state.t);
					// A hidden end of the morph keeps the visible one's box, so it fades in place
					const from = state.a.box ?? state.b.box;
					const to = state.b.box ?? state.a.box;
					if (from && to) {
						// The box tracks its frame exactly: frames scroll, and the specimen with them
						current.x = lerp(from.x, to.x, e);
						current.y = lerp(from.y, to.y, e);
						current.r = lerp(from.r, to.r, e);
					}
					const opacity = lerp(state.a.opacity, state.b.opacity, e);
					current.opacity = lerp(current.opacity, opacity, 1 - Math.exp(-dt * 12));
				}

				const driven = gatherRef.current;
				if (driven !== undefined) uniforms.uGather.value = Math.min(1, Math.max(0, driven));
				else if (!reduceMotion && time > gatherAt) uniforms.uGather.value = Math.min(1, (time - gatherAt) / 2.4);
				uniforms.uTime.value = reduceMotion ? 0 : time;
				uniforms.uOpacity.value = current.opacity;

				mouse.x = lerp(mouse.x, mouse.tx, 1 - Math.exp(-dt * 8));
				mouse.y = lerp(mouse.y, mouse.ty, 1 - Math.exp(-dt * 8));
				mouse.force = lerp(mouse.force, mouse.target, 1 - Math.exp(-dt * 4));
				uniforms.uMouse.value.set(mouse.x, mouse.y);
				uniforms.uMouseForce.value = mouse.force;
				mouse.tiltX = lerp(mouse.tiltX, mouse.target ? mouse.ty : 0, 1 - Math.exp(-dt * 2));
				mouse.tiltY = lerp(mouse.tiltY, mouse.target ? mouse.tx : 0, 1 - Math.exp(-dt * 2));

				// Turns slowly on its own and a little with the scroll; leans toward the cursor
				const unit = visibleHeight / height; // world units per canvas pixel
				points.position.set((current.x - width / 2) * unit, -(current.y - height / 2) * unit, 0);
				points.scale.setScalar(current.r * unit);
				// The name must read: it does not spin or lean, only follows the cursor a little
				const flat = state ? (state.a.shape === "name" ? 1 - smooth(state.t) : 0) + (state.b.shape === "name" ? smooth(state.t) : 0) : 0;
				points.rotation.y = ((reduceMotion ? 0 : time * 0.12) + window.scrollY * 0.00035) * (1 - flat) + mouse.tiltY * 0.25;
				// Leaning a little toward the viewer, so the tops of bars, heaps and beans show
				points.rotation.x = 0.32 * (1 - flat) - mouse.tiltX * 0.15;

				if (current.opacity < 0.005) {
					if (drawn) renderer.clear();
					drawn = false;
					return;
				}
				renderer.render(scene, camera);
				drawn = true;
			};
			frame = requestAnimationFrame(tick);

			cleanup = () => {
				cancelAnimationFrame(frame);
				clearTimeout(idle);
				observer.disconnect();
				window.removeEventListener("resize", resize);
				window.removeEventListener("pointermove", onMove);
				document.documentElement.removeEventListener("pointerleave", onLeave);
				geometry.dispose();
				material.dispose();
				renderer.dispose();
			};
		});

		return () => {
			disposed = true;
			cleanup();
		};
	}, []);

	return (
		<canvas
			ref={canvasRef}
			aria-hidden
			className="pointer-events-none fixed inset-0 z-40 w-full h-[100lvh] mix-blend-difference"
		/>
	);
}
