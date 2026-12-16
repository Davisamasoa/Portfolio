// Unit tests for the engine and the registry rules. Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultLayout, hash01, layoutPortals } from "../../src/engine/layout.ts";
import { initialState, transition } from "../../src/engine/machine.ts";
import { createWheelGesture } from "../../src/engine/gesture.ts";
import { APPROACH, PORTAL_RADIUS, SECTIONS, TAIL, createJourney, diveTarget, fitBack, nearestStop, nextStop, poseAt, sectionAt, sectionProgress, segmentAt, stations, stops, viewpoint, viewAt, viewProgress } from "../../src/engine/path.ts";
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

test("scrolling flies past portals, never through them", () => {
  const l = layoutPortals(fake(12));
  const j = createJourney(l);
  for (let t = 0; t <= l.length; t += 0.002) {
    const { position } = poseAt(j, t);
    for (const p of l) {
      if (Math.abs(position[2] - p.position[2]) > 0.6) continue;
      const d = Math.hypot(position[0] - p.position[0], position[1] - p.position[1]);
      assert.ok(d > PORTAL_RADIUS * p.scale * 1.3, `camera crosses portal ${p.id} at t=${t.toFixed(3)}`);
    }
  }
});

test("the view and the dive point face the portal", () => {
  const l = layoutPortals(fake(4));
  const j = createJourney(l);
  const p = l[2];
  const view = poseAt(j, viewProgress(2)).position;
  assert.ok(view[2] > p.position[2] + 4, "view is in front");
  assert.equal(segmentAt(j, viewProgress(2)), 2);
  const d = diveTarget(p);
  assert.ok(d[2] > p.position[2] && d[2] - p.position[2] < 1);
  assert.ok(APPROACH > 0 && APPROACH < 1);
});

test("sections: each one is reached by its own progress, turning past the journey", () => {
  const j = createJourney(layoutPortals(fake(6)));
  for (const id of SECTIONS) assert.equal(sectionAt(j, sectionProgress(j, id)), id);
  assert.equal(sectionProgress(j, "contato"), j.length + TAIL);
  // The journey hands over to the stations without a jump
  const end = poseAt(j, j.length).position;
  const after = viewAt(j, j.length + 1e-4).position;
  assert.ok(Math.hypot(end[0] - after[0], end[1] - after[1], end[2] - after[2]) < 0.01);
  // The stations are places off the line of portals, reached exactly
  const st = stations(j);
  assert.deepEqual(viewAt(j, sectionProgress(j, "contato")).position, st.contact.position);
  assert.ok(st.about.position[1] > 25, "about is high above");
  assert.ok(st.contact.position[1] < -15, "contact is far below");
  const c = st.contact;
  assert.ok(c.target[2] > c.position[2], "contact looks back at the portals");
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

test("stops: steps walk the opening, every portal, about and contact, both ways", () => {
  const j = createJourney(layoutPortals(fake(6)));
  const all = stops(j);
  assert.equal(all.length, 9);
  const walk = (t, dir) => {
    const seen = [];
    for (let s = nextStop(j, t, dir); s !== null; s = nextStop(j, s, dir)) seen.push(s);
    return seen;
  };
  assert.deepEqual(walk(0, 1), all.slice(1));
  assert.deepEqual(walk(all.at(-1), -1), all.slice(0, -1).reverse());
  assert.equal(all.at(-2), sectionProgress(j, "sobre"));
  assert.equal(nearestStop(j, j.length + 1.2), sectionProgress(j, "sobre"));
});

test("wheel: a flick with inertia is one step; a new gesture is another", () => {
  const g = createWheelGesture();
  let now = 0;
  let steps = 0;
  for (let d = 80; d > 1; d *= 0.96) steps += Math.abs(g.push(d, (now += 16), steps > 0 && now < 900));
  assert.equal(steps, 1);
  assert.equal(g.push(40, now + 400, false), 1);
  // Turning back mid-flight works at once
  assert.equal(g.push(-40, now + 420, true), -1);
  // A panel's leftover inertia does not move the page
  g.hold(30, now + 1000);
  assert.equal(g.push(30, now + 1016, false), 0);
});

test("narrow screens: the portal in view fits the width; wide ones are left alone", () => {
  const j = createJourney(layoutPortals(fake(6)));
  const half = (fov, aspect) => Math.tan((fov * Math.PI) / 360) * aspect;
  j.portals.forEach((p, i) => {
    const v = viewpoint(p);
    const d = Math.hypot(...v.map((x, k) => x - p.position[k]));
    for (const aspect of [320 / 568, 360 / 800, 390 / 844, 430 / 932]) {
      const dist = d + fitBack(j, viewProgress(i), half(64, aspect));
      assert.ok(dist * half(64, aspect) >= PORTAL_RADIUS * p.scale * 1.15, `portal ${i} at ${aspect}`);
    }
    assert.equal(fitBack(j, viewProgress(i), half(48, 16 / 9)), 0);
  });
});

test("wheel: inertia with a stall in the middle is still one step", () => {
  const g = createWheelGesture();
  let now = 0;
  let steps = 0;
  let i = 0;
  for (let d = 90; d > 1; d *= 0.93) steps += Math.abs(g.push(d, (now += ++i % 9 ? 16 : 300), false));
  assert.equal(steps, 1);
  // The same strength again after a short pause is a new gesture
  assert.equal(g.push(60, now + 200, false), 1);
});
