import { test } from "node:test";
import assert from "node:assert/strict";
import { generateReport } from "../src/lib/aiReport.js";
import { projects, tags, entries, goals, identities, week } from "../src/seedData.js";

const norm = (e) => ({ ...e, tags: e.tags || [] });

test("generateReport: shape + populated fields", () => {
  const r = generateReport({ entries: entries.map(norm), projects, tags, goals: goals.map((g) => ({ ...g, enabled: !!g.enabled })), identities, week });
  assert.equal(r.engine, "local-heuristic");
  assert.ok(r.totalMinutes > 0);
  assert.equal(r.entriesCount, entries.length);
  assert.ok(Array.isArray(r.summary) && r.summary.length > 0);
  assert.ok(Array.isArray(r.findings) && r.findings.length >= 3);
  assert.ok(Array.isArray(r.actions) && r.actions.length >= 1);
  // summary segments carry text
  assert.ok(r.summary.map((s) => s.t).join("").includes("本周共投入"));
});

test("generateReport: findings reflect over-budget meeting goal", () => {
  const r = generateReport({ entries: entries.map(norm), projects, tags, goals: goals.map((g) => ({ ...g, enabled: !!g.enabled })), identities, week });
  const titles = r.findings.map((f) => f.t).join(" | ");
  // 会议上限 8h 被超出 -> 出现“超出”发现
  assert.match(titles, /会议上限|超出|会议/);
  // 每个 finding 有 sev 与描述
  for (const f of r.findings) {
    assert.ok(["high", "warn", "ok"].includes(f.sev));
    assert.ok(f.t && f.d);
  }
});

test("generateReport: empty data degrades gracefully", () => {
  const r = generateReport({ entries: [], projects, tags, goals: [], identities, week });
  assert.equal(r.totalMinutes, 0);
  assert.ok(Array.isArray(r.actions) && r.actions.length >= 1); // 兜底建议
});
