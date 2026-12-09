// Unit tests for the engine and the registry rules. Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultLayout, hash01, layoutPortals } from "../../src/engine/layout.ts";
import { initialState, transition } from "../../src/engine/machine.ts";
import { APPROACH, ENTER_AT, createJourney, enterProgress, poseAt, segmentAt } from "../../src/engine/path.ts";
import { neighbours, sortProjects, validateProjects } from "../../src/projects/validate.ts";

const fake = (n) => Array.from({ length: n }, (_, i) => ({ id: `p-${i}`, featured: i % 3 === 0 }));

test("layout is deterministic and scales to any count", () => {
  for (const n of [0, 1, 3, 6, 12, 25, 50]) {
    const a = layoutPortals(fake(n));
    const b = layoutPortals(fake(n));
    assert.equal(a.length, n);
    assert.deepEqual(a, b);
  }
});

test("portals keep their distance and run away from the camera", () => {
  const l = layoutPortals(fake(50));
  for (let i = 1; i < l.length; i++) {
    assert.ok(l[i].position[2] < l[i - 1].position[2], "depth decreases");
    for (let j = 0; j < i; j++) {
      const [ax, ay, az] = l[i].position;
      const [bx, by, bz] = l[j].position;
      assert.ok(Math.hypot(ax - bx, ay - by, az - bz) >= defaultLayout.minDistance - 1e-9);
    }
  }
});

test("adding a project does not move the ones before it", () => {
  const six = layoutPortals(fake(6));
  const seven = layoutPortals(fake(7));
  assert.deepEqual(seven.slice(0, 6), six);
});

test("hash01 is stable and in [0, 1)", () => {
  assert.equal(hash01("sabbatai"), hash01("sabbatai"));
  for (const s of ["a", "geb", "papo-cheio", ""]) {
    const h = hash01(s);
    assert.ok(h >= 0 && h < 1);
  }
});

test("the camera path is continuous and finite for 3 to 50 portals", () => {
  for (const n of [3, 12, 50]) {
    const j = createJourney(layoutPortals(fake(n)));
    let prev = poseAt(j, 0).position;
    for (let t = 0; t <= n; t += 0.01) {
      const { position, target } = poseAt(j, t);
      [...position, ...target].forEach((v) => assert.ok(Number.isFinite(v)));
      // Inside a segment the camera never jumps; between segments it crosses a portal
      const local = t - Math.floor(t);
      if (local > 0.02) assert.ok(Math.hypot(...position.map((v, k) => v - prev[k])) < 2.5, `jump at t=${t.toFixed(2)}`);
      prev = position;
    }
  }
});

test("at the crossing the camera sits on the portal's surface", () => {
  const l = layoutPortals(fake(4));
  const j = createJourney(l);
  const { position } = poseAt(j, enterProgress(2));
  const p = l[2].position;
  assert.ok(Math.abs(position[0] - p[0]) < 0.3 && Math.abs(position[1] - p[1]) < 0.3);
  assert.ok(position[2] > p[2] && position[2] - p[2] < 1);
  assert.equal(segmentAt(j, 2 + APPROACH), 2);
  assert.ok(ENTER_AT > APPROACH);
});

test("state machine follows space → entering → universe → exiting → space", () => {
  let s = transition(initialState, { type: "READY" });
  assert.equal(s.phase, "space");
  s = transition(s, { type: "ENTER", id: "a" });
  assert.deepEqual(s, { phase: "entering", active: "a", target: null });
  s = transition(s, { type: "ENTERED" });
  assert.equal(s.phase, "universe");
  assert.equal(transition(s, { type: "ENTER", id: "b" }), s, "no entering from inside");
  s = transition(s, { type: "EXIT" });
  assert.equal(s.phase, "exiting");
  s = transition(s, { type: "EXITED" });
  assert.deepEqual(s, { phase: "space", active: null, target: null });
});

test("flights can be redirected and cancelled", () => {
  let s = transition(initialState, { type: "READY" });
  s = transition(s, { type: "FLY", id: "a" });
  s = transition(s, { type: "FLY", id: "b" });
  assert.equal(s.target, "b");
  assert.equal(transition(s, { type: "CANCEL" }).phase, "space");
  assert.equal(transition(s, { type: "ENTER", id: "b" }).phase, "entering");
});

test("a direct link boots inside its universe", () => {
  const s = transition(initialState, { type: "READY", inside: "geb" });
  assert.deepEqual(s, { phase: "universe", active: "geb", target: null });
});

const valid = {
  slug: "ok",
  name: "Ok",
  order: 1,
  content: { line: "x" },
  links: [{ label: "l", url: "https://x.y" }],
  theme: { background: "#000000", foreground: "#ffffff", accent: "#ff0000", muted: "#888888" },
  portal: { variant: "default", shape: "circle", color: "#ffffff", layers: ["/a.jpg"] },
};

test("validation accepts a good project and names each problem", () => {
  assert.deepEqual(validateProjects([valid]), []);
  const bad = { ...valid, slug: "Not OK", portal: { ...valid.portal, variant: "warp", layers: [] }, links: [{ label: "rel", url: "/x" }] };
  const errors = validateProjects([bad, valid, valid]);
  assert.ok(errors.some((e) => e.includes("kebab-case")));
  assert.ok(errors.some((e) => e.includes('unknown portal variant "warp"')));
  assert.ok(errors.some((e) => e.includes("at least one layer")));
  assert.ok(errors.some((e) => e.includes("must be absolute")));
  assert.ok(errors.some((e) => e.includes("duplicate slug")));
});

test("order and neighbours come from the registry", () => {
  const list = sortProjects([
    { slug: "c", name: "C", order: 3 },
    { slug: "a", name: "A", order: 1 },
    { slug: "b", name: "B", order: 2 },
  ]);
  assert.deepEqual(list.map((p) => p.slug), ["a", "b", "c"]);
  assert.deepEqual(neighbours(list, "b"), { prev: list[0], next: list[2] });
  assert.deepEqual(neighbours(list, "a").prev, null);
  assert.deepEqual(neighbours(list, "zz"), { prev: null, next: null });
});
