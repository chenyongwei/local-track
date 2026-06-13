import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, cStatus, classifySuggestion } from "../src/lib/classify.js";
import { projects, tags } from "../src/seedData.js";

test("classify: project + tag hit with reason", () => {
  const c = classify("架构评审 · 数据迁移 review", projects, tags);
  assert.equal(c.project, "arch");          // 命中“架构”
  assert.equal(c.projectReason, "架构");
  assert.ok(c.tags.includes("review"));     // 命中“review”
  assert.ok(c.confidence > 0.6 && c.confidence <= 0.97);
});

test("classify: tag-only hit (no project)", () => {
  const c = classify("Sprint Review", projects, tags);
  assert.equal(c.project, null);
  assert.ok(c.tags.includes("review"));
});

test("classify: no hit -> low confidence default", () => {
  const c = classify("zzzz", projects, tags);
  assert.equal(c.project, null);
  assert.deepEqual(c.tags, []);
  assert.equal(c.confidence, 0.3);
});

test("cStatus: manual vs auto vs explicit", () => {
  assert.equal(cStatus({ source: "manual" }), "manual");
  assert.equal(cStatus({ source: "wecom" }), "auto");
  assert.equal(cStatus({ source: "import" }), "auto");
  assert.equal(cStatus({ source: "wecom", cstatus: "confirmed" }), "confirmed");
});

test("classifySuggestion: suggests reproject + tag for auto entry", () => {
  const e = { description: "重构支付清算模块", project: "misc", tags: [], source: "wecom", cstatus: null };
  const s = classifySuggestion(e, projects, tags);
  assert.ok(s);
  assert.equal(s.newProject, "dev");        // “重构” -> dev
  assert.ok(s.newTags.includes("deep"));    // “重构” -> 深度工作
});

test("classifySuggestion: null for manual / confirmed entries", () => {
  assert.equal(classifySuggestion({ description: "重构", project: "misc", tags: [], source: "manual" }, projects, tags), null);
  assert.equal(classifySuggestion({ description: "重构", project: "misc", tags: [], source: "wecom", cstatus: "confirmed" }, projects, tags), null);
});

test("classifySuggestion: null when already well classified", () => {
  const e = { description: "重构订单", project: "dev", tags: ["deep"], source: "wecom", cstatus: null };
  assert.equal(classifySuggestion(e, projects, tags), null);
});
