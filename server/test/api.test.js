import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

let server, base, cookie;
const dbPath = path.join(os.tmpdir(), `lt-api-test-${process.pid}-${Date.now()}.db`);

const login = async (email, password) => {
  const r = await fetch(base + "/api/auth/login", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, captchaToken: "x", captchaText: "TESTOK" }),
  });
  return r;
};

before(async () => {
  process.env.LT_DB_PATH = dbPath;
  process.env.LT_TEST_MODE = "1";
  const mod = await import("../src/index.js");
  server = mod.start(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
  const r = await login("demo@test.com", "demo1234");
  assert.equal(r.status, 200);
  cookie = r.headers.getSetCookie()[0].split(";")[0];
});

after(() => {
  if (server) server.close();
  for (const f of [dbPath, dbPath + "-wal", dbPath + "-shm"]) { try { fs.unlinkSync(f); } catch { /* ignore */ } }
});

const req = async (method, url, body, ck = cookie) => {
  const opts = { method, headers: ck ? { cookie: ck } : {} };
  if (body !== undefined) { opts.headers["content-type"] = "application/json"; opts.body = JSON.stringify(body); }
  const r = await fetch(base + url, opts);
  const ct = r.headers.get("content-type") || "";
  return { status: r.status, body: ct.includes("json") ? await r.json() : await r.text() };
};

// ---------------- auth ----------------
test("data routes require auth (401 without cookie)", async () => {
  const r = await req("GET", "/api/bootstrap", undefined, null);
  assert.equal(r.status, 401);
});

test("login wrong password rejected", async () => {
  const r = await login("demo@test.com", "nope");
  assert.equal(r.status, 401);
});

test("login/register rejected without valid captcha", async () => {
  const r = await fetch(base + "/api/auth/login", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "demo@test.com", password: "demo1234", captchaToken: "bad", captchaText: "nope" }),
  });
  assert.equal(r.status, 400);
});

test("register rejects non-@test.com domain", async () => {
  const r = await req("POST", "/api/auth/register", { email: "x@gmail.com", password: "secret1", captchaText: "TESTOK", captchaToken: "x" }, null);
  assert.equal(r.status, 403);
});

test("auth/me returns the demo user", async () => {
  const r = await req("GET", "/api/auth/me");
  assert.equal(r.body.user.email, "demo@test.com");
});

test("captcha endpoint returns token + svg", async () => {
  const r = await req("GET", "/api/auth/captcha", undefined, null);
  assert.ok(r.body.token && String(r.body.svg).startsWith("<svg"));
});

// ---------------- demo data ----------------
test("GET /api/bootstrap returns the demo user's seeded data", async () => {
  const { status, body } = await req("GET", "/api/bootstrap");
  assert.equal(status, 200);
  assert.equal(body.user.email, "demo@test.com");
  assert.equal(body.projects.length, 7);
  assert.equal(body.entries.length, 34);
  assert.equal(body.goals.length, 7);
});

test("entries: create -> patch -> delete (scoped to user)", async () => {
  const created = await req("POST", "/api/entries", { day: 2, start: 900, end: 960, description: "测试", project: "dev", tags: ["deep"] });
  assert.equal(created.status, 201);
  const id = created.body.id;
  const patched = await req("PATCH", `/api/entries/${id}`, { description: "改了" });
  assert.equal(patched.body.description, "改了");
  await req("DELETE", `/api/entries/${id}`);
  const after = await req("GET", "/api/entries");
  assert.equal(after.body.find((e) => e.id === id), undefined);
});

test("goals: create persists a new goal (regression: 13-col insert)", async () => {
  const before = (await req("GET", "/api/goals")).body.length;
  const created = await req("POST", "/api/goals", { name: "测试目标", period: "weekly", kind: "min", hours: 3, scope: { type: "project", id: "dev" }, enabled: true, trend: [0, 0, 0] });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "测试目标");
  assert.equal(created.body.scope.id, "dev");
  assert.equal((await req("GET", "/api/goals")).body.length, before + 1);
  await req("DELETE", `/api/goals/${created.body.id}`);
  assert.equal((await req("GET", "/api/goals")).body.length, before);
});

test("reclassify suggestions = 2, apply clears them", async () => {
  const sug = await req("GET", "/api/reclassify/suggestions");
  assert.equal(sug.body.length, 2);
  const applied = await req("POST", "/api/reclassify/apply", { ids: sug.body.map((s) => s.entry.id) });
  assert.equal(applied.body.updated.length, 2);
  assert.equal((await req("GET", "/api/reclassify/suggestions")).body.length, 0);
});

test("AI report (local) + sample sync preview", async () => {
  assert.equal((await req("POST", "/api/ai/report", {})).body.engine, "local-heuristic");
  assert.ok((await req("POST", "/api/calendar/sync/preview", {})).body.events.length > 0);
});

test("ics import preview matches existing 站会", async () => {
  const ics = "BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:t1\nSUMMARY:每日站会\nDTSTART:20260608T090000Z\nDTEND:20260608T093000Z\nEND:VEVENT\nEND:VCALENDAR";
  const { body } = await req("POST", "/api/calendar/ics/preview", { ics, source: "import" });
  assert.equal(body.events[0].status, "matched");
});

test("GET /api/export returns CSV with UTF-8 BOM", async () => {
  const r = await fetch(base + "/api/export?fields=description,project,duration", { headers: { cookie } });
  assert.equal(r.status, 200);
  const bytes = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([bytes[0], bytes[1], bytes[2]], [0xef, 0xbb, 0xbf]);
});

// ---------------- new account starts blank ----------------
const register = async (email) => {
  const r = await fetch(base + "/api/auth/register", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "secret1", captchaToken: "x", captchaText: "TESTOK" }),
  });
  return { status: r.status, cookie: r.ok ? r.headers.getSetCookie()[0].split(";")[0] : null };
};

test("new @test.com account is a blank starter workspace (no demo data)", async () => {
  const { status, cookie: ck } = await register(`alice-${Date.now()}@test.com`);
  assert.equal(status, 201);
  const boot = (await req("GET", "/api/bootstrap", undefined, ck)).body;
  assert.equal(boot.entries.length, 0);        // 无任何记录
  assert.equal(boot.goals.length, 0);          // 无目标
  assert.equal(boot.identities.length, 0);     // 无身份
  assert.ok(boot.projects.length >= 4);        // 通用起步项目（脚手架）
  assert.equal(boot.accounts.every((a) => !a.connected), true); // 无已连接日历
});

test("sample data is labeled 【样例】 and isolated per user", async () => {
  const { cookie: ck } = await register(`bob-${Date.now()}@test.com`);
  const res = await req("POST", "/api/data/sample", {}, ck);
  assert.equal(res.status, 200);
  assert.equal(res.body.entries.length, 10);
  assert.ok(res.body.entries.every((e) => e.description.startsWith("【样例】")));
  assert.ok(res.body.goals.length >= 1);
  // 每条样例记录都引用账户内真实存在的项目（无脏数据）
  const pids = new Set(res.body.projects.map((p) => p.id));
  assert.ok(res.body.entries.every((e) => pids.has(e.project)));
  // 隔离：demo 不受影响
  assert.equal((await req("GET", "/api/entries")).body.length, 34);
});

test("logout invalidates the session", async () => {
  const r = await login("demo@test.com", "demo1234");
  const ck = r.headers.getSetCookie()[0].split(";")[0];
  assert.equal((await req("GET", "/api/auth/me", undefined, ck)).status, 200);
  await req("POST", "/api/auth/logout", {}, ck);
  assert.equal((await req("GET", "/api/auth/me", undefined, ck)).status, 401);
});
