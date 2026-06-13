import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

let server, base;
const dbPath = path.join(os.tmpdir(), `lt-api-test-${process.pid}-${Date.now()}.db`);

before(async () => {
  process.env.LT_DB_PATH = dbPath;
  const mod = await import("../src/index.js");
  server = mod.start(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  if (server) server.close();
  for (const f of [dbPath, dbPath + "-wal", dbPath + "-shm"]) { try { fs.unlinkSync(f); } catch { /* ignore */ } }
});

const req = async (method, url, body) => {
  const opts = { method };
  if (body !== undefined) { opts.headers = { "content-type": "application/json" }; opts.body = JSON.stringify(body); }
  const r = await fetch(base + url, opts);
  const ct = r.headers.get("content-type") || "";
  return { status: r.status, body: ct.includes("json") ? await r.json() : await r.text() };
};

test("GET /api/bootstrap returns seeded data", async () => {
  const { status, body } = await req("GET", "/api/bootstrap");
  assert.equal(status, 200);
  assert.equal(body.projects.length, 7);
  assert.equal(body.tags.length, 7);
  assert.equal(body.entries.length, 34);
  assert.equal(body.goals.length, 7);
  assert.equal(body.identities.length, 4);
  assert.equal(body.accounts.length, 3);
});

test("entries: create -> patch -> delete", async () => {
  const created = await req("POST", "/api/entries", { day: 2, start: 900, end: 960, description: "测试", project: "dev", tags: ["deep"] });
  assert.equal(created.status, 201);
  const id = created.body.id;
  assert.ok(id);

  const patched = await req("PATCH", `/api/entries/${id}`, { description: "改了", cstatus: "confirmed" });
  assert.equal(patched.body.description, "改了");
  assert.equal(patched.body.cstatus, "confirmed");

  const del = await req("DELETE", `/api/entries/${id}`);
  assert.equal(del.body.ok, true);
  const after = await req("GET", "/api/entries");
  assert.equal(after.body.find((e) => e.id === id), undefined);
});

test("POST /api/classify", async () => {
  const { body } = await req("POST", "/api/classify", { text: "代码评审 review" });
  assert.ok(body.tags.includes("review"));
});

test("reclassify suggestions = 2, apply updates entries", async () => {
  const sug = await req("GET", "/api/reclassify/suggestions");
  assert.equal(sug.body.length, 2);
  const ids = sug.body.map((s) => s.entry.id);
  const applied = await req("POST", "/api/reclassify/apply", { ids });
  assert.equal(applied.body.updated.length, 2);
  // after applying, no more suggestions
  const after = await req("GET", "/api/reclassify/suggestions");
  assert.equal(after.body.length, 0);
});

test("POST /api/ai/report returns local report", async () => {
  const { body } = await req("POST", "/api/ai/report", {});
  assert.equal(body.engine, "local-heuristic");
  assert.ok(body.findings.length >= 3);
});

test("calendar sample sync preview summarizes diff", async () => {
  const { body } = await req("POST", "/api/calendar/sync/preview", {});
  assert.ok(body.summary);
  assert.ok(body.events.length > 0);
});

test("ics import preview parses + diffs", async () => {
  const ics = "BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:t1\nSUMMARY:每日站会\nDTSTART:20260608T090000Z\nDTEND:20260608T093000Z\nEND:VEVENT\nEND:VCALENDAR";
  const { body } = await req("POST", "/api/calendar/ics/preview", { ics, source: "import" });
  assert.equal(body.count, 1);
  assert.equal(body.events[0].status, "matched"); // 命中已存在的站会
});

test("goals patch persists enabled flag", async () => {
  const off = await req("PATCH", "/api/goals/g_learn", { enabled: false });
  assert.equal(off.body.enabled, false);
  await req("PATCH", "/api/goals/g_learn", { enabled: true });
});

test("settings deep-merge", async () => {
  const r = await req("PUT", "/api/settings", { sync: { rangeDays: 30 } });
  assert.equal(r.body.sync.rangeDays, 30);
  assert.equal(r.body.sync.conflictStrategy, "keep"); // 未被覆盖
});

test("GET /api/export returns CSV with UTF-8 BOM", async () => {
  // 注意：fetch().text() 会按规范剥离 BOM，这里读原始字节验证 BOM (EF BB BF)
  const r = await fetch(base + "/api/export?fields=description,project,duration");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type") || "", /text\/csv/);
  const bytes = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([bytes[0], bytes[1], bytes[2]], [0xef, 0xbb, 0xbf]);
  const text = Buffer.from(bytes).toString("utf8");
  assert.match(text, /描述.*项目.*时长/);
});

test("backup -> restore round-trips", async () => {
  const backup = (await req("GET", "/api/data/backup")).body;
  assert.equal(backup.app, "LocalTrack");
  const restored = await req("POST", "/api/data/restore", backup);
  assert.equal(restored.body.ok, true);
});

test("POST /api/data/reset restores demo data", async () => {
  // mutate then reset
  await req("POST", "/api/entries", { day: 0, start: 0, end: 30, description: "tmp", project: "dev" });
  const reset = await req("POST", "/api/data/reset", {});
  assert.equal(reset.body.ok, true);
  assert.equal(reset.body.entries.length, 34);
});
