// Writes the Sabbatai "ore" specimen as a point cloud the particle portal can load.
// Run: node scripts/sabbatai-points.mjs
import { writeFileSync } from "node:fs";
import { generateShape } from "../src/projects/sabbatai/components/specimens.ts";

const points = generateShape("ore", 9000);
writeFileSync(new URL("../public/projects/sabbatai/ore.bin", import.meta.url), Buffer.from(points.buffer));
console.log("ore.bin:", points.length / 3, "points");
