import { test } from "node:test";
import assert from "node:assert/strict";
import {
  entryMinutes, totalMinutes, entryMatchesScope, byProjectMinutes, byTagMinutes,
  goalProgress, responsibilityActual,
} from "../src/lib/domain.js";

const E = (day, start, end, project, tags = []) => ({ day, start, end, project, tags });

const identities = [
  { id: "mentor", responsibilities: [{ id: "r1", ref: { type: "tag", id: "oneone" } }, { id: "r2", ref: { type: "tag", id: "review" } }] },
];

test("entryMinutes: normal + cross-day", () => {
  assert.equal(entryMinutes(E(0, 540, 570)), 30);
  assert.equal(entryMinutes(E(0, 600, 720)), 120);
  assert.equal(entryMinutes(E(0, 1400, 100)), (1440 - 1400) + 100); // 140 跨天
});

test("totalMinutes sums a list", () => {
  assert.equal(totalMinutes([E(0, 0, 60), E(0, 60, 90)]), 90);
});

test("entryMatchesScope: project / tag / identity / combo / responsibility", () => {
  const e = E(0, 0, 60, "arch", ["deep", "review"]);
  assert.equal(entryMatchesScope(e, { type: "project", id: "arch" }), true);
  assert.equal(entryMatchesScope(e, { type: "project", id: "dev" }), false);
  assert.equal(entryMatchesScope(e, { type: "tag", id: "deep" }), true);
  assert.equal(entryMatchesScope(e, { type: "tag", id: "comm" }), false);
  assert.equal(entryMatchesScope(e, { type: "combo", all: [{ type: "project", id: "arch" }, { type: "tag", id: "deep" }] }), true);
  assert.equal(entryMatchesScope(e, { type: "combo", all: [{ type: "project", id: "arch" }, { type: "tag", id: "comm" }] }), false);
  // identity mentor matches via review tag
  assert.equal(entryMatchesScope(e, { type: "identity", id: "mentor" }, identities), true);
  assert.equal(entryMatchesScope(E(0, 0, 60, "dev", ["deep"]), { type: "identity", id: "mentor" }, identities), false);
  assert.equal(entryMatchesScope(e, { type: "responsibility", id: "r2" }, identities), true);
});

test("byProjectMinutes / byTagMinutes aggregate", () => {
  const list = [E(0, 0, 60, "dev", ["deep"]), E(0, 60, 120, "dev", []), E(0, 0, 30, "meet", ["comm"])];
  assert.deepEqual(byProjectMinutes(list), { dev: 120, meet: 30 });
  assert.deepEqual(byTagMinutes(list), { deep: 60, comm: 30 });
});

test("goalProgress: min (behind / warn / met)", () => {
  const g = { kind: "min", period: "weekly", hours: 10, scope: { type: "tag", id: "deep" } };
  const behind = goalProgress(g, [E(0, 0, 300, "x", ["deep"])]); // 5h / 10h
  assert.equal(behind.status, "behind");
  const warn = goalProgress(g, [E(0, 0, 9 * 60, "x", ["deep"])]); // 9h -> ratio .9 >= .85
  assert.equal(warn.status, "warn");
  const met = goalProgress(g, [E(0, 0, 11 * 60, "x", ["deep"])]);
  assert.equal(met.status, "met");
});

test("goalProgress: max (met / over)", () => {
  const g = { kind: "max", period: "weekly", hours: 8, scope: { type: "project", id: "meet" } };
  assert.equal(goalProgress(g, [E(0, 0, 7 * 60, "meet")]).status, "met");
  assert.equal(goalProgress(g, [E(0, 0, 9 * 60, "meet")]).status, "over");
});

test("goalProgress: range (behind / met / over)", () => {
  const g = { kind: "range", period: "weekly", min: 3, max: 8, scope: { type: "project", id: "arch" } };
  assert.equal(goalProgress(g, [E(0, 0, 2 * 60, "arch")]).status, "behind");
  assert.equal(goalProgress(g, [E(0, 0, 5 * 60, "arch")]).status, "met");
  assert.equal(goalProgress(g, [E(0, 0, 9 * 60, "arch")]).status, "over");
});

test("goalProgress: monthly adds monthActual hours", () => {
  const g = { kind: "min", period: "monthly", hours: 8, monthActual: 6, scope: { type: "project", id: "arch" } };
  const pr = goalProgress(g, [E(0, 0, 3 * 60, "arch")]); // 3h live + 6h month = 9h
  assert.equal(pr.actual, 9 * 60);
  assert.equal(pr.status, "met");
});

test("responsibilityActual: ratio of total", () => {
  const list = [E(0, 0, 60, "arch", ["deep"]), E(0, 60, 120, "dev", [])];
  const r = { ref: { type: "project", id: "arch" } };
  const { minutes, ratio } = responsibilityActual(r, list);
  assert.equal(minutes, 60);
  assert.equal(Math.round(ratio), 50);
});
