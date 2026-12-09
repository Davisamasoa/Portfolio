// Point clouds of the commodities, all with the same number of particles so the specimen
// can morph from one into another. Every shape is centred and scaled to a radius of 1.
//
// Most solids are convex parts (rock facets, crystals, ingots, cubes, the cut gem) sampled
// by casting rays from their centre to their planes; the rest (beans, cob, drop, helix,
// heap, globe) are sampled from their own parametric surfaces. Points that fall inside a
// neighbouring part are dropped, so clusters read as solid objects, not overlapping ghosts.

export const SHAPES = [
	"ore",
	"crystal",
	"lattice",
	"ingot",
	"iron",
	"helix",
	"soy",
	"pyrite",
	"drop",
	"coffee",
	"gold",
	"sugar",
	"corn",
	"globe",
	"gem",
	"dust",
	"name",
] as const;

export type Shape = (typeof SHAPES)[number];

type Vec = [number, number, number];
type Rand = () => number;

// Deterministic generator, so every visit draws the same specimens
function mulberry32(seed: number): Rand {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const TAU = Math.PI * 2;

function unit(rand: Rand): Vec {
	const z = rand() * 2 - 1;
	const a = rand() * TAU;
	const r = Math.sqrt(1 - z * z);
	return [r * Math.cos(a), z, r * Math.sin(a)];
}

function norm(v: Vec): Vec {
	const l = Math.hypot(v[0], v[1], v[2]) || 1;
	return [v[0] / l, v[1] / l, v[2] / l];
}

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Rotation (Euler XYZ) as a 3×3 matrix, rows first
function rotation(x: number, y: number, z: number): number[] {
	const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
	return [
		cy * cz,
		-cy * sz,
		sy,
		sx * sy * cz + cx * sz,
		-sx * sy * sz + cx * cz,
		-sx * cy,
		-cx * sy * cz + sx * sz,
		cx * sy * sz + sx * cz,
		cx * cy,
	];
}

const IDENTITY = rotation(0, 0, 0);

const apply = (m: number[], v: Vec): Vec => [
	m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
	m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
	m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

// Transposed product, i.e. the inverse rotation
const unapply = (m: number[], v: Vec): Vec => [
	m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
	m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
	m[2] * v[0] + m[5] * v[1] + m[8] * v[2],
];

type Plane = { n: Vec; d: number };

type Part = {
	weight: number;
	// A point on the part's surface, in its local frame
	sample: (rand: Rand) => Vec;
	// Whether a local point is inside the solid (used to hide buried points of neighbours)
	inside?: (p: Vec) => boolean;
	rot?: number[];
	at?: Vec;
	scale?: Vec;
};

function toWorld(part: Part, p: Vec): Vec {
	const s = part.scale ?? [1, 1, 1];
	const r = apply(part.rot ?? IDENTITY, [p[0] * s[0], p[1] * s[1], p[2] * s[2]]);
	const t = part.at ?? [0, 0, 0];
	return [r[0] + t[0], r[1] + t[1], r[2] + t[2]];
}

function toLocal(part: Part, p: Vec): Vec {
	const t = part.at ?? [0, 0, 0];
	const r = unapply(part.rot ?? IDENTITY, [p[0] - t[0], p[1] - t[1], p[2] - t[2]]);
	const s = part.scale ?? [1, 1, 1];
	return [r[0] / s[0], r[1] / s[1], r[2] / s[2]];
}

// A convex solid given by its planes (n·p ≤ d), sampled by rays from the origin. Rays crowd
// onto the faces nearest the centre, so hits are kept in proportion to the surface each ray
// covers (r²/cos); `edges` keeps extra points where two faces meet, so the facets read.
function convex(
	planes: Plane[],
	options: { volume?: number; jitter?: number; edges?: number } = {},
): Pick<Part, "sample" | "inside"> {
	const { volume = 0.04, jitter = 0.004, edges = 0.3 } = options;
	const cast = (u: Vec) => {
		let r = Infinity;
		let second = Infinity;
		let cos = 1;
		for (const { n, d } of planes) {
			const c = dot(n, u);
			if (c <= 1e-6) continue;
			const t = d / c;
			if (t < r) {
				second = r;
				r = t;
				cos = c;
			} else if (t < second) second = t;
		}
		return { r: isFinite(r) ? r : 1, cos, edge: second - r < r * 0.012 };
	};
	let maxWeight = 0;
	return {
		sample(rand) {
			if (!maxWeight) {
				const weights: number[] = [];
				for (let i = 0; i < 2000; i++) {
					const { r, cos } = cast(unit(rand));
					weights.push((r * r) / cos);
				}
				weights.sort((a, b) => a - b);
				maxWeight = weights[Math.floor(weights.length * 0.98)];
			}
			for (;;) {
				const u = unit(rand);
				const hit = cast(u);
				const keep = rand() * maxWeight < (hit.r * hit.r) / hit.cos || (hit.edge && rand() < edges);
				if (!keep) continue;
				let r = hit.r;
				// A few points inside give the solid some body
				if (rand() < volume) r *= Math.pow(rand(), 0.5);
				const j = (rand() - 0.5) * jitter;
				return [u[0] * (r + j), u[1] * (r + j), u[2] * (r + j)];
			}
		},
		inside: (p) => planes.every(({ n, d }) => dot(n, p) < d - 0.01),
	};
}

function cubePlanes(s = 1): Plane[] {
	return [
		{ n: [1, 0, 0], d: s },
		{ n: [-1, 0, 0], d: s },
		{ n: [0, 1, 0], d: s },
		{ n: [0, -1, 0], d: s },
		{ n: [0, 0, 1], d: s },
		{ n: [0, 0, -1], d: s },
	];
}

// A raw, faceted lump of rock: random planes around a sphere
function rockPlanes(rand: Rand, faces: number, roughness: number): Plane[] {
	const planes: Plane[] = [];
	for (let i = 0; i < faces; i++) planes.push({ n: unit(rand), d: 1 + rand() * roughness });
	// Keep it closed in every direction
	for (const n of [
		[1, 0, 0],
		[-1, 0, 0],
		[0, 1, 0],
		[0, -1, 0],
		[0, 0, 1],
		[0, 0, -1],
	] as Vec[])
		planes.push({ n, d: 1.35 });
	return planes;
}

// Hexagonal prism with a pyramidal tip, like a quartz point (axis +y)
function quartzPlanes(width: number, length: number, base: number): Plane[] {
	const planes: Plane[] = [];
	const tilt = (52 * Math.PI) / 180;
	for (let k = 0; k < 6; k++) {
		const a = (k * Math.PI) / 3;
		planes.push({ n: [Math.cos(a), 0, Math.sin(a)], d: width });
		const n: Vec = [Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a)];
		planes.push({ n, d: width * Math.sin(tilt) + length * Math.cos(tilt) });
	}
	planes.push({ n: [0, -1, 0], d: base });
	return planes;
}

// Bullion bar: a frustum, wider at the bottom (axis +y)
function ingotPlanes(bx: number, bz: number, tx: number, tz: number, h: number): Plane[] {
	const side = (b: number, t: number) => norm([2 * h, b - t, 0]);
	const [sx, sy] = side(bx, tx);
	const [qx, qy] = side(bz, tz);
	return [
		{ n: [0, 1, 0], d: h },
		{ n: [0, -1, 0], d: h },
		{ n: [sx, sy, 0], d: sx * bx - sy * h },
		{ n: [-sx, sy, 0], d: sx * bx - sy * h },
		{ n: [0, qy, qx], d: qx * bz - qy * h },
		{ n: [0, qy, -qx], d: qx * bz - qy * h },
	];
}

// Round brilliant cut: table, crown and star facets, girdle, pavilion
function gemPlanes(): Plane[] {
	const planes: Plane[] = [{ n: [0, 1, 0], d: 0.36 }];
	const deg = Math.PI / 180;
	for (let k = 0; k < 8; k++) {
		const a = (k * Math.PI) / 4;
		const b = a + Math.PI / 8;
		const crown = 34.5 * deg;
		const star = 22 * deg;
		const pav = 40.75 * deg;
		planes.push({ n: [Math.sin(crown) * Math.cos(a), Math.cos(crown), Math.sin(crown) * Math.sin(a)], d: Math.sin(crown) });
		planes.push({ n: [Math.sin(star) * Math.cos(b), Math.cos(star), Math.sin(star) * Math.sin(b)], d: Math.sin(star) * 0.94 + 0.08 });
		planes.push({ n: [Math.sin(pav) * Math.cos(a), -Math.cos(pav), Math.sin(pav) * Math.sin(a)], d: Math.sin(pav) });
		planes.push({
			n: [Math.sin(pav + 3 * deg) * Math.cos(b), -Math.cos(pav + 3 * deg), Math.sin(pav + 3 * deg) * Math.sin(b)],
			d: Math.sin(pav + 3 * deg) * 0.99,
		});
	}
	for (let k = 0; k < 16; k++) {
		const a = (k * Math.PI) / 8;
		planes.push({ n: [Math.cos(a), 0, Math.sin(a)], d: 1 });
	}
	return planes;
}

function ellipsoid(r: Vec): Pick<Part, "sample" | "inside"> {
	return {
		sample(rand) {
			const u = unit(rand);
			return [u[0] * r[0], u[1] * r[1], u[2] * r[2]];
		},
		inside: (p) => (p[0] / r[0]) ** 2 + (p[1] / r[1]) ** 2 + (p[2] / r[2]) ** 2 < 0.96,
	};
}

function sphere(radius: number): Pick<Part, "sample" | "inside"> {
	return ellipsoid([radius, radius, radius]);
}

// Coffee bean: an oval, domed on top, almost flat underneath, with the crease down the middle
function coffeeBean(): Pick<Part, "sample" | "inside"> {
	const [a, b, top, bottom] = [0.34, 0.24, 0.17, 0.07];
	return {
		sample(rand) {
			const u = unit(rand);
			const x = u[0] * a;
			const z = u[2] * b;
			let y = u[1] * (u[1] > 0 ? top : bottom);
			if (u[1] < 0) {
				// The S-shaped crease
				const centre = 0.025 * Math.sin((x / a) * Math.PI);
				y += 0.09 * Math.exp(-(((z - centre) / 0.028) ** 2)) * (1 - (x / a) ** 2);
			}
			return [x, y, z];
		},
		inside: (p) => (p[0] / a) ** 2 + (p[1] / (p[1] > 0 ? top : bottom)) ** 2 + (p[2] / b) ** 2 < 0.96,
	};
}

// Points along a segment, as a thin rod
function rod(from: Vec, to: Vec, radius: number): Pick<Part, "sample"> {
	return {
		sample(rand) {
			const t = rand();
			const u = unit(rand);
			return [
				from[0] + (to[0] - from[0]) * t + u[0] * radius,
				from[1] + (to[1] - from[1]) * t + u[1] * radius,
				from[2] + (to[2] - from[2]) * t + u[2] * radius,
			];
		},
	};
}

function pick(parts: Part[], rand: Rand): Part {
	const total = parts.reduce((s, p) => s + p.weight, 0);
	let r = rand() * total;
	for (const p of parts) {
		r -= p.weight;
		if (r <= 0) return p;
	}
	return parts[parts.length - 1];
}

// Samples `count` points over the parts, hiding the ones buried inside a neighbour.
// `post` moves each point into place, or returns null to draw another.
function build(parts: Part[], count: number, rand: Rand, post?: (p: Vec, rand: Rand) => Vec | null): Float32Array {
	const out = new Float32Array(count * 3);
	let i = 0;
	let tries = 0;
	while (i < count) {
		const part = pick(parts, rand);
		let p = toWorld(part, part.sample(rand));
		tries++;
		if (tries < count * 6) {
			const buried = parts.some((other) => other !== part && other.inside?.(toLocal(other, p)));
			if (buried) continue;
		}
		if (post) {
			const q = post(p, rand);
			if (!q) continue;
			p = q;
		}
		out[i * 3] = p[0];
		out[i * 3 + 1] = p[1];
		out[i * 3 + 2] = p[2];
		i++;
	}
	return normalise(out);
}

// Centre on the bounding box and scale to a radius of 1
function normalise(points: Float32Array): Float32Array {
	const min = [Infinity, Infinity, Infinity];
	const max = [-Infinity, -Infinity, -Infinity];
	for (let i = 0; i < points.length; i += 3)
		for (let k = 0; k < 3; k++) {
			min[k] = Math.min(min[k], points[i + k]);
			max[k] = Math.max(max[k], points[i + k]);
		}
	const c = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
	let r = 0;
	for (let i = 0; i < points.length; i += 3)
		r = Math.max(r, Math.hypot(points[i] - c[0], points[i + 1] - c[1], points[i + 2] - c[2]));
	for (let i = 0; i < points.length; i += 3)
		for (let k = 0; k < 3; k++) points[i + k] = (points[i + k] - c[k]) / r;
	return points;
}

// The specimens

const generators: Record<Shape, (count: number, rand: Rand) => Float32Array> = {
	// A raw, faceted lump of ore with a few chips broken off around it
	ore(count, rand) {
		const parts: Part[] = [{ weight: 10, ...convex(rockPlanes(rand, 22, 0.32)), scale: [1.25, 0.88, 1] }];
		for (let i = 0; i < 3; i++) {
			const s = 0.12 + rand() * 0.1;
			const a = rand() * TAU;
			parts.push({
				weight: s * 4,
				...convex(rockPlanes(rand, 12, 0.4)),
				scale: [s, s * 0.8, s],
				rot: rotation(rand() * 3, rand() * 3, rand() * 3),
				at: [Math.cos(a) * 1.9, -0.75 + rand() * 0.2, Math.sin(a) * 1.2],
			});
		}
		return build(parts, count, rand);
	},

	// A cluster of quartz points rising from a common root
	crystal(count, rand) {
		const parts: Part[] = [];
		const spikes = [
			[0, 0, 1.25, 0.24],
			[0.55, 0.3, 0.9, 0.18],
			[-0.5, -0.25, 1.0, 0.2],
			[0.25, -0.75, 0.7, 0.15],
			[-0.3, 0.8, 0.65, 0.14],
			[0.9, -0.4, 0.55, 0.12],
			[-0.85, 0.35, 0.5, 0.12],
		];
		for (const [tz, tx, length, width] of spikes) {
			const rot = rotation(tx, rand() * 0.6, tz);
			parts.push({
				weight: length * width * 6,
				...convex(quartzPlanes(width, length, 0.15), { volume: 0.02, edges: 0.5 }),
				rot,
				at: apply(rot, [0, 0.1, 0]),
			});
		}
		return build(parts, count, rand, (p) => [p[0], p[1] - 0.5, p[2]]);
	},

	// A cubic crystal lattice: atoms at the nodes, bonds between them
	lattice(count, rand) {
		const parts: Part[] = [];
		const n = 4;
		const step = 0.55;
		const o = ((n - 1) * step) / 2;
		for (let x = 0; x < n; x++)
			for (let y = 0; y < n; y++)
				for (let z = 0; z < n; z++) {
					const at: Vec = [x * step - o, y * step - o, z * step - o];
					parts.push({ weight: 1.6, ...sphere(0.075), at });
					if (x < n - 1) parts.push({ weight: 0.35, ...rod(at, [at[0] + step, at[1], at[2]], 0.006) });
					if (y < n - 1) parts.push({ weight: 0.35, ...rod(at, [at[0], at[1] + step, at[2]], 0.006) });
					if (z < n - 1) parts.push({ weight: 0.35, ...rod(at, [at[0], at[1], at[2] + step], 0.006) });
				}
		const tilt = rotation(0.55, 0.65, 0);
		return build(parts, count, rand, (p) => apply(tilt, p));
	},

	// A single refined bar, the outcome of the process
	ingot(count, rand) {
		const parts: Part[] = [
			{ weight: 1, ...convex(ingotPlanes(0.9, 0.5, 0.74, 0.36, 0.26), { volume: 0.01, jitter: 0.002, edges: 0.4 }) },
		];
		return build(parts, count, rand, (p) => apply(rotation(0, -0.5, 0), p));
	},

	// Banded iron formation: a heavy rock with the layered bands of hematite
	iron(count, rand) {
		const parts: Part[] = [{ weight: 1, ...convex(rockPlanes(rand, 16, 0.22), { volume: 0.02 }), scale: [1.3, 0.8, 0.95] }];
		// Points between the bands are drawn again, so the layers of hematite read
		return build(parts, count, rand, (p) => (Math.sin(p[1] * 22 + Math.sin(p[0] * 2.2) * 1.4) < -0.25 ? null : p));
	},

	// Animal protein: an alpha helix, as a ribbon with its residues
	helix(count, rand) {
		const turns = 4.2;
		const radius = 0.42;
		const height = 2.4;
		const point = (t: number, r = radius): Vec => {
			const a = t * turns * TAU;
			return [Math.cos(a) * r, -height / 2 + t * height, Math.sin(a) * r];
		};
		const parts: Part[] = [
			{
				weight: 6,
				sample(rand) {
					// Ribbon: wide along the axis, thin across it
					const t = rand();
					const w = (rand() - 0.5) * 0.16;
					const th = (rand() - 0.5) * 0.025;
					const p = point(t, radius + th);
					return [p[0], p[1] + w, p[2]];
				},
			},
		];
		const residues = Math.round(turns * 3.6);
		for (let i = 0; i < residues; i++) {
			const t = (i + 0.5) / residues;
			const base = point(t);
			const tip = point(t, radius + 0.32);
			parts.push({ weight: 0.15, ...rod(base, tip, 0.008) });
			parts.push({ weight: 0.32, ...sphere(0.055), at: [tip[0], tip[1], tip[2]] });
		}
		const tilt = rotation(0.2, 0, -0.35);
		return build(parts, count, rand, (p) => apply(tilt, p));
	},

	// A heap of soybeans
	soy(count, rand) {
		const parts: Part[] = [];
		const beans: Vec[] = [];
		const layers = [
			[11, 0.82, 0],
			[7, 0.5, 0.26],
			[4, 0.24, 0.5],
			[1, 0, 0.72],
		];
		for (const [n, ring, y] of layers)
			for (let i = 0; i < n; i++) {
				const a = (i / n) * TAU + rand() * 0.3;
				const r = ring * (0.85 + rand() * 0.25);
				beans.push([Math.cos(a) * r, y + rand() * 0.06, Math.sin(a) * r]);
			}
		for (const at of beans)
			parts.push({
				weight: 1,
				...ellipsoid([0.2, 0.155, 0.165]),
				rot: rotation(rand() * 3, rand() * 3, rand() * 3),
				at,
			});
		return build(parts, count, rand);
	},

	// Minerals and metals: interpenetrating cubes of pyrite with striated faces
	pyrite(count, rand) {
		const parts: Part[] = [
			{ weight: 5, ...convex(cubePlanes(0.62), { volume: 0.02 }), rot: rotation(0.3, 0.5, 0.1) },
			{ weight: 3.2, ...convex(cubePlanes(0.5), { volume: 0.02 }), rot: rotation(-0.4, 1.3, 0.6), at: [0.55, 0.32, 0.1] },
			{ weight: 2.2, ...convex(cubePlanes(0.4), { volume: 0.02 }), rot: rotation(0.9, 0.2, -0.5), at: [-0.6, -0.3, 0.2] },
			{ weight: 0.7, ...convex(cubePlanes(0.2)), rot: rotation(0.2, 0.9, 0.4), at: [0.2, -0.75, 0.45] },
			{ weight: 0.4, ...convex(cubePlanes(0.15)), rot: rotation(1.1, 0.3, 0.8), at: [-0.2, 0.75, -0.3] },
		];
		return build(parts, count, rand, (p, r) => {
			// Striations: fine grooves along one axis of each face
			const s = Math.sin((p[0] + p[2]) * 60);
			return s < -0.6 && r() < 0.5 ? [p[0] * 0.985, p[1] * 0.985, p[2] * 0.985] : p;
		});
	},

	// Energy: a drop of crude with the ripples it leaves below
	drop(count, rand) {
		const profile = (t: number) => 0.62 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6);
		const parts: Part[] = [
			{
				weight: 8,
				sample(rand) {
					// Rejection-sample θ by the ring circumference, so the surface is even
					let t = 0;
					for (;;) {
						t = rand() * Math.PI;
						if (rand() * 0.62 < profile(t)) break;
					}
					const a = rand() * TAU;
					const r = profile(t);
					return [Math.cos(a) * r, 0.95 * Math.cos(t), Math.sin(a) * r];
				},
			},
		];
		[0.45, 0.8, 1.15].forEach((r, i) =>
			parts.push({
				weight: 0.7 + i * 0.3,
				sample(rand) {
					const a = rand() * TAU;
					const w = (rand() - 0.5) * 0.02;
					return [Math.cos(a) * (r + w), -1.15 + Math.sin(a * 3) * 0.004, Math.sin(a) * (r + w)];
				},
			}),
		);
		return build(parts, count, rand);
	},

	// A scatter of roasted coffee beans, some crease up
	coffee(count, rand) {
		const parts: Part[] = [];
		const spots: Vec[] = [
			[0, 0, 0],
			[0.66, 0.02, 0.18],
			[-0.62, 0.03, 0.12],
			[0.22, 0.04, -0.58],
			[-0.3, 0.02, 0.62],
			[0.4, 0.2, 0.6],
			[-0.45, 0.18, -0.48],
			[0.88, 0.0, -0.4],
			[0.05, 0.22, 0.28],
		];
		spots.forEach((at, i) =>
			parts.push({
				weight: 1,
				...coffeeBean(),
				rot: rotation(i % 3 === 1 ? Math.PI + 0.2 : rand() * 0.4, rand() * TAU, rand() * 0.4),
				at,
			}),
		);
		const tilt = rotation(0.4, 0, 0);
		return build(parts, count, rand, (p) => apply(tilt, p));
	},

	// Gold: a stack of three bars
	gold(count, rand) {
		const bar = ingotPlanes(0.72, 0.36, 0.6, 0.25, 0.19);
		const parts: Part[] = [
			{ weight: 1, ...convex(bar, { volume: 0.01, jitter: 0.002, edges: 0.4 }), at: [0, -0.2, -0.38] },
			{ weight: 1, ...convex(bar, { volume: 0.01, jitter: 0.002, edges: 0.4 }), at: [0, -0.2, 0.38] },
			{ weight: 1, ...convex(bar, { volume: 0.01, jitter: 0.002, edges: 0.4 }), at: [0, 0.19, 0] },
		];
		return build(parts, count, rand, (p) => apply(rotation(0, -0.6, 0), p));
	},

	// Sugar: a heap of granules, a fine stream still pouring onto it, two cubes beside
	sugar(count, rand) {
		const R = 1.2;
		const H = 0.95;
		const parts: Part[] = [
			{
				weight: 12,
				sample(rand) {
					const r = R * Math.sqrt(rand());
					const a = rand() * TAU;
					const y = H * (1 - Math.pow(r / R, 1.2)) * (1 - 0.15 * Math.pow(r / R, 6));
					return [Math.cos(a) * r, y + (rand() - 0.5) * 0.03, Math.sin(a) * r];
				},
			},
			{
				weight: 0.9,
				sample(rand) {
					const y = H + rand() * 1.05;
					const u = unit(rand);
					return [u[0] * 0.025, y, u[2] * 0.025];
				},
			},
			{
				weight: 0.6,
				sample(rand) {
					const r = R * (1 + rand() * 0.25);
					const a = rand() * TAU;
					return [Math.cos(a) * r, 0, Math.sin(a) * r];
				},
			},
			{ weight: 0.9, ...convex(cubePlanes(0.13)), rot: rotation(0, 0.4, 0), at: [0.65, 0.13, 1.05] },
			{ weight: 0.9, ...convex(cubePlanes(0.13)), rot: rotation(0, -0.3, 0), at: [0.98, 0.13, 0.82] },
		];
		return build(parts, count, rand);
	},

	// Corn: an ear, kernel by kernel, with the husk peeling back
	corn(count, rand) {
		const rows = 16;
		const along = 34;
		const radiusAt = (t: number) =>
			0.36 * (1 - 0.42 * t * t) * Math.min(1, t / 0.07) ** 0.5 * Math.min(1, (1 - t) / 0.08) ** 0.5;
		const parts: Part[] = [
			{
				weight: 9,
				sample(rand) {
					for (;;) {
						const t = rand();
						const a = rand() * TAU;
						const u = (a / TAU) * rows;
						const row = Math.floor(u);
						const v = t * along + (row % 2) * 0.5;
						const fu = (u - row - 0.5) * 2;
						const fv = (v - Math.floor(v) - 0.5) * 2;
						const f = (1 - fu * fu) * (1 - fv * fv);
						// Points crowd onto the kernels, the gaps between them stay dark
						if (f < 0.12 && rand() < 0.8) continue;
						const r = radiusAt(t) * (0.86 + 0.14 * Math.sqrt(Math.max(0, f)));
						return [Math.cos(a) * r, -1 + t * 2, Math.sin(a) * r];
					}
				},
			},
		];
		[0.3, 2.4, 4.4].forEach((phi, i) =>
			parts.push({
				weight: 1.2,
				sample(rand) {
					const s = rand();
					const w = (rand() - 0.5) * 2;
					const a = phi + w * 0.55 * Math.sin(Math.PI * Math.min(1, s * 1.1));
					const r = 0.36 + 0.04 + 0.55 * s * s * (0.8 + i * 0.15);
					const y = -1.05 + s * (1.15 + i * 0.12);
					return [Math.cos(a) * r, y, Math.sin(a) * r];
				},
			}),
		);
		const tilt = rotation(0.15, 0, -0.55);
		return build(parts, count, rand, (p) => apply(tilt, p));
	},

	// The four continents the firm works across: a dotted globe with its graticule and routes
	globe(count, rand) {
		const parts: Part[] = [
			{
				weight: 6,
				sample(rand) {
					const u = unit(rand);
					return u;
				},
			},
			{
				weight: 2.4,
				sample(rand) {
					// Meridians and parallels
					if (rand() < 0.5) {
						const lon = (Math.floor(rand() * 12) / 12) * Math.PI;
						const a = rand() * TAU;
						return [Math.cos(a) * Math.cos(lon), Math.sin(a), Math.cos(a) * Math.sin(lon)];
					}
					const lat = ((Math.floor(rand() * 7) - 3) / 4) * (Math.PI / 2);
					const a = rand() * TAU;
					return [Math.cos(lat) * Math.cos(a), Math.sin(lat), Math.cos(lat) * Math.sin(a)];
				},
			},
			{
				weight: 1.6,
				sample(rand) {
					// Three orbits, like shipping lanes around it
					const k = Math.floor(rand() * 3);
					const a = rand() * TAU;
					const p: Vec = [Math.cos(a) * 1.22, 0, Math.sin(a) * 1.22];
					return apply(rotation(0.35 + k * 0.5, k * 1.1, 0.2 * k), p);
				},
			},
		];
		return build(parts, count, rand, (p) => apply(rotation(0.35, 0, 0.2), p));
	},

	// A round brilliant: the scalpel to the ore's hammer
	gem(count, rand) {
		const parts: Part[] = [{ weight: 1, ...convex(gemPlanes(), { volume: 0.02, jitter: 0.002, edges: 0.7 }) }];
		return build(parts, count, rand);
	},

	// Loose dust, before the first specimen gathers
	dust(count, rand) {
		const out = new Float32Array(count * 3);
		for (let i = 0; i < count; i++) {
			const u = unit(rand);
			const r = 1.6 + rand() * 2.4;
			out[i * 3] = u[0] * r * 1.6;
			out[i * 3 + 1] = u[1] * r;
			out[i * 3 + 2] = u[2] * r;
		}
		return out;
	},
	// The portfolio's own specimen: "Davi Machado" drawn on a canvas and sampled from its
	// filled pixels, two units tall, with a little depth so it still breathes in 3D.
	name(count, rand) {
		const W = 1400;
		const H = 540;
		const c = document.createElement("canvas");
		c.width = W;
		c.height = H;
		const g = c.getContext("2d", { willReadFrequently: true })!;
		const host = document.querySelector(".u-root") ?? document.body;
		const family = getComputedStyle(host).getPropertyValue("--u-home").trim() || "sans-serif";
		g.fillStyle = "#fff";
		g.textAlign = "center";
		g.font = `800 236px ${family}`;
		g.fillText("Davi", W / 2, 232);
		g.fillText("Machado", W / 2, 470);
		const d = g.getImageData(0, 0, W, H).data;
		const px: number[] = [];
		let minX = W, maxX = 0, minY = H, maxY = 0;
		for (let y = 0; y < H; y++) {
			for (let x = 0; x < W; x++) {
				if (d[(y * W + x) * 4 + 3] > 128) {
					px.push(x, y);
					if (x < minX) minX = x;
					if (x > maxX) maxX = x;
					if (y < minY) minY = y;
					if (y > maxY) maxY = y;
				}
			}
		}
		const out = new Float32Array(count * 3);
		const n = px.length / 2;
		if (!n) return out;
		const half = (maxY - minY) / 2;
		const cx = (minX + maxX) / 2;
		const cy = (minY + maxY) / 2;
		for (let i = 0; i < count; i++) {
			const k = Math.floor(rand() * n) * 2;
			out[i * 3] = (px[k] + rand() - cx) / half;
			out[i * 3 + 1] = -(px[k + 1] + rand() - cy) / half;
			out[i * 3 + 2] = (rand() - 0.5) * 0.16;
		}
		return out;
	},
};

export function generateShape(shape: Shape, count: number): Float32Array {
	const seed = 1626 + SHAPES.indexOf(shape) * 7919;
	return generators[shape](count, mulberry32(seed));
}
