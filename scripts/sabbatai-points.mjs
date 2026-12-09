// Writes Sabbatai's specimen shapes as one point-cloud file for the particle portal.
// Format: Float32 [shapeCount, ...shape0 xyz, ...shape1 xyz, ...], same count per shape.
// Run: node scripts/sabbatai-points.mjs
import { writeFileSync } from "node:fs";
import { generateShape } from "../src/projects/sabbatai/components/specimens.ts";

const SHAPES = ["ore", "gold", "drop", "coffee"];
const N = 7000;
const out = new Float32Array(1 + SHAPES.length * N * 3);
out[0] = SHAPES.length;
SHAPES.forEach((s, i) => out.set(generateShape(s, N), 1 + i * N * 3));
writeFileSync(new URL("../public/projects/sabbatai/specimen.bin", import.meta.url), Buffer.from(out.buffer));
console.log("specimen.bin:", SHAPES.join(", "), N, "points each");
