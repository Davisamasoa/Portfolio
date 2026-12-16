// Writes Sabbatai's specimen shapes as one point-cloud file for the particle portal.
// Format: Int16 [shapeCount, ...shape0 xyz, ...shape1 xyz, ...], same count per shape;
// coordinates are in -1..1, stored as value * 32767 (half the size of Float32).
// Run: node scripts/sabbatai-points.mjs
import { writeFileSync } from "node:fs";
import { generateShape } from "../src/projects/sabbatai/components/specimens.ts";

const SHAPES = ["ore", "gold", "drop", "coffee"];
const N = 7000;
const out = new Int16Array(1 + SHAPES.length * N * 3);
out[0] = SHAPES.length;
SHAPES.forEach((s, i) => out.set(generateShape(s, N).map((v) => Math.round(v * 32767)), 1 + i * N * 3));
writeFileSync(new URL("../public/projects/sabbatai/specimen.bin", import.meta.url), Buffer.from(out.buffer));
console.log("specimen.bin:", SHAPES.join(", "), N, "points each");
