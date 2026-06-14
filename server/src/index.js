/* ============================================================
   LocalTrack — 后端服务（Express + SQLite）· 多账户
   本地优先：数据存本机 SQLite，每个账户独立。@test.com 邮箱 + 验证码登录。
   ============================================================ */
import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import {
  db, dbPath, ensureSeeded, seedDemo, seedStarter, seedSample, serverSecret, DEMO_EMAIL,
  allProjects, allTags, allEntries, allGoals, allIdentities, allAccounts,
  getSettings, saveSettings,
  mapEntry, mapProject, mapTag, mapGoal, mapIdentity, mapAccount, mapUser,
  getUserByEmail, getUserById, createUser, createSession, getSession, deleteSession,
} from "./db.js";
import {
  hashPassword, verifyPassword, emailAllowed, emailValid,
  issueCaptcha, verifyCaptcha, parseCookies,
} from "./lib/auth.js";
import { classify, classifySuggestion, cStatus } from "./lib/classify.js";
import { generateReport } from "./lib/aiReport.js";
import { parseICS } from "./lib/ics.js";
import { diffCandidates, summarize, candidateToEntry } from "./lib/calendar.js";
import { sampleFeed, week as seedWeek } from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4178;
const TEST_MODE = process.env.LT_TEST_MODE === "1";

ensureSeeded();
const SECRET = serverSecret();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "8mb" }));
app.use(express.text({ type: ["text/calendar"], limit: "8mb" }));

const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const wrap = (fn) => (req, res) => { try { fn(req, res); } catch (e) { console.error(e); res.status(500).json({ error: String(e.message || e) }); } };
const bool = (v) => (v ? 1 : 0);

function weekMeta(u) {
  const s = getSettings(u);
  return { ...seedWeek, dayStartMin: s.workStart ?? 420, dayEndMin: s.workEnd ?? 1320 };
}
const SESSION_COOKIE = "lt_session";
function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", maxAge: 30 * 864e5, path: "/" });
}

// ============================================================
//  认证（公开路由）
// ============================================================
app.get("/api/health", (req, res) => res.json({ ok: true, db: dbPath }));

app.get("/api/auth/captcha", wrap((req, res) => {
  const c = issueCaptcha(SECRET);
  const payload = { token: c.token, svg: c.svg };
  if (TEST_MODE) payload.answer = c.answer; // 仅测试模式暴露，便于自动化
  res.json(payload);
}));

app.post("/api/auth/register", wrap((req, res) => {
  const { email, password, name, captchaToken, captchaText } = req.body || {};
  if (!verifyCaptcha(SECRET, captchaToken, captchaText, { testMode: TEST_MODE })) return res.status(400).json({ error: "验证码错误，请重试" });
  if (!emailValid(email)) return res.status(400).json({ error: "邮箱格式不正确" });
  if (!emailAllowed(email)) return res.status(403).json({ error: "仅支持 @test.com 邮箱注册" });
  if (!password || String(password).length < 6) return res.status(400).json({ error: "密码至少 6 位" });
  if (getUserByEmail(email)) return res.status(409).json({ error: "该邮箱已注册，请直接登录" });
  const user = createUser({ email, name: (name || String(email).split("@")[0]).trim(), pass: hashPassword(password) });
  seedStarter(user.id); // 新账户为通用空白工作区（无演示人设数据）
  const token = createSession(user.id);
  setSessionCookie(res, token);
  res.status(201).json({ user: mapUser(user), token });
}));

app.post("/api/auth/login", wrap((req, res) => {
  const { email, password, captchaToken, captchaText } = req.body || {};
  if (!verifyCaptcha(SECRET, captchaToken, captchaText, { testMode: TEST_MODE })) return res.status(400).json({ error: "验证码错误，请重试" });
  if (!emailAllowed(email)) return res.status(403).json({ error: "仅支持 @test.com 邮箱登录" });
  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.pass)) return res.status(401).json({ error: "邮箱或密码错误" });
  const token = createSession(user.id);
  setSessionCookie(res, token);
  res.json({ user: mapUser(user), token });
}));

// ============================================================
//  会话守卫（其后所有 /api 路由需登录）
// ============================================================
function requireAuth(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE] || String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const s = getSession(token);
  if (!s) return res.status(401).json({ error: "未登录" });
  req.userId = s.user_id;
  req.sessionToken = token;
  next();
}
app.use("/api", requireAuth);

app.get("/api/auth/me", wrap((req, res) => res.json({ user: mapUser(getUserById(req.userId)) })));
app.post("/api/auth/logout", wrap((req, res) => {
  deleteSession(req.sessionToken);
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
}));

// ============================================================
//  Bootstrap
// ============================================================
function bootstrapPayload(u) {
  return {
    user: mapUser(getUserById(u)),
    projects: allProjects(u), tags: allTags(u), entries: allEntries(u),
    goals: allGoals(u), identities: allIdentities(u), accounts: allAccounts(u),
    settings: getSettings(u), week: weekMeta(u),
  };
}
app.get("/api/bootstrap", wrap((req, res) => res.json(bootstrapPayload(req.userId))));

// ============================================================
//  Entries
// ============================================================
const getEntryRow = db.prepare("SELECT * FROM entries WHERE user_id=? AND id=?");
const insEntryStmt = db.prepare(`INSERT INTO entries(user_id,id,day,start,end,description,project,tags,source,cstatus,crossday,uid,created_at)
  VALUES(@user_id,@id,@day,@start,@end,@description,@project,@tags,@source,@cstatus,@crossday,@uid,@created_at)`);

function buildEntry(userId, body) {
  return {
    user_id: userId,
    id: body.id && String(body.id).length ? String(body.id) : uid("e"),
    day: Number(body.day) || 0, start: Number(body.start) || 0, end: Number(body.end) || 0,
    description: body.description || "", project: body.project || null,
    tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
    source: body.source || "manual", cstatus: body.cstatus || null,
    crossday: body.cross ? 1 : 0, uid: body.uid || null, created_at: Date.now(),
  };
}

app.get("/api/entries", wrap((req, res) => res.json(allEntries(req.userId))));
app.post("/api/entries", wrap((req, res) => {
  const row = buildEntry(req.userId, req.body || {});
  insEntryStmt.run(row);
  res.status(201).json(mapEntry(getEntryRow.get(req.userId, row.id)));
}));

const ENTRY_FIELDS = { day: 1, start: 1, end: 1, description: 1, project: 1, source: 1, cstatus: 1 };
app.patch("/api/entries/:id", wrap((req, res) => {
  if (!getEntryRow.get(req.userId, req.params.id)) return res.status(404).json({ error: "not found" });
  const patch = req.body || {};
  const sets = [], vals = [];
  for (const k of Object.keys(patch)) {
    if (ENTRY_FIELDS[k]) { sets.push(`${k}=?`); vals.push(patch[k]); }
    else if (k === "tags") { sets.push("tags=?"); vals.push(JSON.stringify(Array.isArray(patch.tags) ? patch.tags : [])); }
    else if (k === "cross") { sets.push("crossday=?"); vals.push(bool(patch.cross)); }
  }
  if (sets.length) db.prepare(`UPDATE entries SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapEntry(getEntryRow.get(req.userId, req.params.id)));
}));
app.delete("/api/entries/:id", wrap((req, res) => {
  db.prepare("DELETE FROM entries WHERE user_id=? AND id=?").run(req.userId, req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Projects
// ============================================================
const getProject = (u, id) => db.prepare("SELECT * FROM projects WHERE user_id=? AND id=?").get(u, id);
app.get("/api/projects", wrap((req, res) => res.json(allProjects(req.userId))));
app.post("/api/projects", wrap((req, res) => {
  const b = req.body || {}, id = b.id || uid("p_");
  const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM projects WHERE user_id=?").get(req.userId).n;
  db.prepare("INSERT INTO projects(user_id,id,name,color,keywords,archived,position) VALUES(?,?,?,?,?,?,?)")
    .run(req.userId, id, b.name || "新项目", b.color || "#0B83D9", JSON.stringify(b.keywords || []), bool(b.archived), pos);
  res.status(201).json(mapProject(getProject(req.userId, id)));
}));
app.patch("/api/projects/:id", wrap((req, res) => {
  if (!getProject(req.userId, req.params.id)) return res.status(404).json({ error: "not found" });
  const b = req.body || {}, sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.color !== undefined) { sets.push("color=?"); vals.push(b.color); }
  if (b.keywords !== undefined) { sets.push("keywords=?"); vals.push(JSON.stringify(b.keywords || [])); }
  if (b.archived !== undefined) { sets.push("archived=?"); vals.push(bool(b.archived)); }
  if (sets.length) db.prepare(`UPDATE projects SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapProject(getProject(req.userId, req.params.id)));
}));
app.delete("/api/projects/:id", wrap((req, res) => {
  db.prepare("DELETE FROM projects WHERE user_id=? AND id=?").run(req.userId, req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Tags
// ============================================================
const getTag = (u, id) => db.prepare("SELECT * FROM tags WHERE user_id=? AND id=?").get(u, id);
app.get("/api/tags", wrap((req, res) => res.json(allTags(req.userId))));
app.post("/api/tags", wrap((req, res) => {
  const b = req.body || {}, id = b.id || uid("t_");
  const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM tags WHERE user_id=?").get(req.userId).n;
  db.prepare("INSERT INTO tags(user_id,id,name,color,keywords,position) VALUES(?,?,?,?,?,?)")
    .run(req.userId, id, b.name || "新标签", b.color || "#525266", JSON.stringify(b.keywords || []), pos);
  res.status(201).json(mapTag(getTag(req.userId, id)));
}));
app.patch("/api/tags/:id", wrap((req, res) => {
  if (!getTag(req.userId, req.params.id)) return res.status(404).json({ error: "not found" });
  const b = req.body || {}, sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.color !== undefined) { sets.push("color=?"); vals.push(b.color); }
  if (b.keywords !== undefined) { sets.push("keywords=?"); vals.push(JSON.stringify(b.keywords || [])); }
  if (sets.length) db.prepare(`UPDATE tags SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapTag(getTag(req.userId, req.params.id)));
}));
app.delete("/api/tags/:id", wrap((req, res) => {
  db.prepare("DELETE FROM tags WHERE user_id=? AND id=?").run(req.userId, req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Goals
// ============================================================
const getGoal = (u, id) => db.prepare("SELECT * FROM goals WHERE user_id=? AND id=?").get(u, id);
app.get("/api/goals", wrap((req, res) => res.json(allGoals(req.userId))));
app.post("/api/goals", wrap((req, res) => {
  const b = req.body || {}, id = b.id || uid("g_");
  const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM goals WHERE user_id=?").get(req.userId).n;
  db.prepare(`INSERT INTO goals(user_id,id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(req.userId, id, b.name || "新目标", b.period || "weekly", b.kind || "min",
      b.hours ?? null, b.min ?? null, b.max ?? null, bool(b.enabled ?? true),
      JSON.stringify(b.scope || { type: "project", id: "dev" }), b.monthActual ?? null, JSON.stringify(b.trend || [0, 0, 0]), pos);
  res.status(201).json(mapGoal(getGoal(req.userId, id)));
}));
app.patch("/api/goals/:id", wrap((req, res) => {
  if (!getGoal(req.userId, req.params.id)) return res.status(404).json({ error: "not found" });
  const b = req.body || {}, sets = [], vals = [];
  for (const k of ["name", "period", "kind", "hours", "min", "max", "monthActual"]) if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
  if (b.enabled !== undefined) { sets.push("enabled=?"); vals.push(bool(b.enabled)); }
  if (b.scope !== undefined) { sets.push("scope=?"); vals.push(JSON.stringify(b.scope)); }
  if (b.trend !== undefined) { sets.push("trend=?"); vals.push(JSON.stringify(b.trend)); }
  if (sets.length) db.prepare(`UPDATE goals SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapGoal(getGoal(req.userId, req.params.id)));
}));
app.delete("/api/goals/:id", wrap((req, res) => {
  db.prepare("DELETE FROM goals WHERE user_id=? AND id=?").run(req.userId, req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Identities
// ============================================================
app.get("/api/identities", wrap((req, res) => res.json(allIdentities(req.userId))));
app.patch("/api/identities/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM identities WHERE user_id=? AND id=?").get(req.userId, req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {}, sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.desc !== undefined) { sets.push("descr=?"); vals.push(b.desc); }
  if (b.active !== undefined) { sets.push("active=?"); vals.push(bool(b.active)); }
  if (b.responsibilities !== undefined) { sets.push("responsibilities=?"); vals.push(JSON.stringify(b.responsibilities)); }
  if (sets.length) db.prepare(`UPDATE identities SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapIdentity(db.prepare("SELECT * FROM identities WHERE user_id=? AND id=?").get(req.userId, req.params.id)));
}));

// ============================================================
//  Settings
// ============================================================
function deepMerge(base, patch) {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object") out[k] = deepMerge(base[k], v);
    else out[k] = v;
  }
  return out;
}
app.get("/api/settings", wrap((req, res) => res.json(getSettings(req.userId))));
app.put("/api/settings", wrap((req, res) => {
  const merged = deepMerge(getSettings(req.userId), req.body || {});
  saveSettings(req.userId, merged);
  res.json(merged);
}));

// ============================================================
//  Classification
// ============================================================
app.post("/api/classify", wrap((req, res) => res.json(classify((req.body && req.body.text) || "", allProjects(req.userId), allTags(req.userId)))));
app.get("/api/reclassify/suggestions", wrap((req, res) => {
  const projects = allProjects(req.userId), tags = allTags(req.userId), out = [];
  for (const e of allEntries(req.userId)) { const s = classifySuggestion(e, projects, tags); if (s) out.push({ entry: e, suggestion: s }); }
  res.json(out);
}));
app.post("/api/reclassify/apply", wrap((req, res) => {
  const ids = (req.body && req.body.ids) || [];
  const projects = allProjects(req.userId), tags = allTags(req.userId), updated = [];
  const tx = db.transaction(() => {
    for (const id of ids) {
      const row = getEntryRow.get(req.userId, id); if (!row) continue;
      const e = mapEntry(row), s = classifySuggestion(e, projects, tags); if (!s) continue;
      const newTags = Array.from(new Set([...(e.tags || []), ...s.newTags]));
      db.prepare("UPDATE entries SET project=?, tags=?, cstatus=? WHERE user_id=? AND id=?")
        .run(s.newProject || e.project, JSON.stringify(newTags), "auto", req.userId, id);
      updated.push(mapEntry(getEntryRow.get(req.userId, id)));
    }
  });
  tx();
  res.json({ updated });
}));

// ============================================================
//  AI 周报
// ============================================================
app.post("/api/ai/report", wrap((req, res) => {
  const u = req.userId, settings = getSettings(u);
  const report = generateReport({ entries: allEntries(u), projects: allProjects(u), tags: allTags(u), goals: allGoals(u), identities: allIdentities(u), week: weekMeta(u) });
  if (settings.ai && settings.ai.keepReports) {
    db.prepare("INSERT INTO reports(user_id,id,created_at,range,payload) VALUES(?,?,?,?,?)").run(u, uid("rep_"), report.generatedAt, report.range, JSON.stringify(report));
  }
  res.json(report);
}));
app.get("/api/ai/reports", wrap((req, res) => {
  const rows = db.prepare("SELECT * FROM reports WHERE user_id=? ORDER BY created_at DESC LIMIT 50").all(req.userId);
  res.json(rows.map((r) => ({ id: r.id, created_at: r.created_at, range: r.range, payload: JSON.parse(r.payload) })));
}));

// ============================================================
//  Calendar
// ============================================================
const getAccount = (u, id) => db.prepare("SELECT * FROM calendar_accounts WHERE user_id=? AND id=?").get(u, id);
app.get("/api/calendar/accounts", wrap((req, res) => res.json(allAccounts(req.userId))));
app.patch("/api/calendar/accounts/:id", wrap((req, res) => {
  if (!getAccount(req.userId, req.params.id)) return res.status(404).json({ error: "not found" });
  const b = req.body || {}, sets = [], vals = [];
  if (b.connected !== undefined) { sets.push("connected=?"); vals.push(bool(b.connected)); }
  if (b.enabled !== undefined) { sets.push("enabled=?"); vals.push(bool(b.enabled)); }
  if (sets.length) db.prepare(`UPDATE calendar_accounts SET ${sets.join(",")} WHERE user_id=? AND id=?`).run(...vals, req.userId, req.params.id);
  res.json(mapAccount(getAccount(req.userId, req.params.id)));
}));

function sampleDiff(u) {
  const activeIds = allAccounts(u).filter((a) => a.connected && a.enabled).map((a) => a.id);
  return sampleFeed.filter((e) => activeIds.includes(e.source)).map((e) => ({
    candidate: { uid: e.uid, title: e.title, day: e.day, start: e.start, end: e.end, project: e.project, source: e.source, note: e.note },
    match: null, status: e.status, note: e.note || null,
  }));
}
app.post("/api/calendar/sync/preview", wrap((req, res) => {
  const diff = sampleDiff(req.userId);
  res.json({ source: "sample", summary: summarize(diff), events: diff.map(serializeDiff) });
}));
app.post("/api/calendar/sync/run", wrap((req, res) => {
  const u = req.userId, settings = getSettings(u);
  const dryRun = (req.body && req.body.dryRun) ?? (settings.sync && settings.sync.dryRun) ?? false;
  res.json({ source: "sample", dryRun, ...applyDiff(u, sampleDiff(u), { dryRun, source: null, settings }) });
}));
app.post("/api/calendar/ics/preview", wrap((req, res) => {
  const u = req.userId, settings = getSettings(u);
  const { candidates } = icsToCandidates(req);
  const strategy = (settings.sync && settings.sync.conflictStrategy) || "keep";
  const diff = diffCandidates(candidates, allEntries(u), strategy);
  res.json({ source: "ics", summary: summarize(diff), count: candidates.length, events: diff.map(serializeDiff) });
}));
app.post("/api/calendar/ics/apply", wrap((req, res) => {
  const u = req.userId, settings = getSettings(u);
  const dryRun = (req.body && req.body.dryRun) ?? false;
  const { candidates } = icsToCandidates(req);
  const strategy = (settings.sync && settings.sync.conflictStrategy) || "keep";
  const diff = diffCandidates(candidates, allEntries(u), strategy);
  res.json({ source: "ics", dryRun, count: candidates.length, ...applyDiff(u, diff, { dryRun, source: "import", settings }) });
}));

function icsToCandidates(req) {
  const text = typeof req.body === "string" ? req.body : (req.body && req.body.ics) || "";
  const source = (req.body && req.body.source) || "import";
  const candidates = parseICS(text).map((ev) => ({ uid: ev.uid, title: ev.title, day: ev.weekday, start: ev.start, end: ev.end, source, note: null }));
  return { candidates };
}
function serializeDiff(d) {
  return { status: d.status, note: d.note, title: d.candidate.title, day: d.candidate.day, start: d.candidate.start, end: d.candidate.end, project: d.candidate.project || null, source: d.candidate.source || null, uid: d.candidate.uid || null };
}
function applyDiff(u, diff, { dryRun, source, settings }) {
  const summary = summarize(diff);
  const autoClassify = settings.sync ? settings.sync.autoClassify !== false : true;
  const projects = allProjects(u), tags = allTags(u), changed = [];
  if (!dryRun) {
    const tx = db.transaction(() => {
      for (const d of diff) {
        if (d.status === "new") {
          const entry = candidateToEntry(d.candidate, { source: source || d.candidate.source || "import", autoClassify, projects, tags });
          insEntryStmt.run({ user_id: u, id: entry.id, day: entry.day, start: entry.start, end: entry.end, description: entry.description, project: entry.project, tags: JSON.stringify(entry.tags), source: entry.source, cstatus: entry.cstatus, crossday: entry.cross, uid: entry.uid, created_at: Date.now() });
          changed.push(mapEntry(getEntryRow.get(u, entry.id)));
        } else if (d.status === "update" && d.match) {
          db.prepare("UPDATE entries SET day=?, start=?, end=?, uid=COALESCE(uid,?) WHERE user_id=? AND id=?").run(d.candidate.day, d.candidate.start, d.candidate.end, d.candidate.uid || null, u, d.match.id);
          changed.push(mapEntry(getEntryRow.get(u, d.match.id)));
        }
      }
      const now = new Date(), stamp = `今天 ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      db.prepare("UPDATE calendar_accounts SET last=? WHERE user_id=? AND connected=1 AND enabled=1").run(stamp, u);
    });
    tx();
  }
  return { summary, applied: dryRun ? 0 : summary.new + summary.update, changed };
}

// ============================================================
//  Export / Backup / Restore / Reset
// ============================================================
const SRC_LABEL = { manual: "手动录入", wecom: "企业微信", gmail: "Gmail", outlook: "Outlook", import: "导入" };
const clock = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
app.get("/api/export", wrap((req, res) => {
  const u = req.userId, projects = allProjects(u), tags = allTags(u);
  const pName = (id) => (projects.find((p) => p.id === id) || {}).name || id || "";
  const tName = (id) => (tags.find((t) => t.id === id) || {}).name || id;
  const dates = weekMeta(u).dayDates;
  const fields = req.query.fields ? String(req.query.fields).split(",") : ["description", "project", "tags", "start", "end", "duration", "source"];
  const LABELS = { description: "描述", project: "项目", tags: "标签", start: "开始", end: "结束", duration: "时长", source: "来源" };
  const cell = (e, k) => {
    if (k === "project") return pName(e.project);
    if (k === "tags") return (e.tags || []).map(tName).join("|");
    if (k === "start") return `${dates[e.day]} ${clock(e.start)}`;
    if (k === "end") return `${dates[e.day]} ${clock(e.end)}`;
    if (k === "duration") return ((e.end >= e.start ? e.end - e.start : 1440 - e.start + e.end) / 60).toFixed(2) + "h";
    if (k === "source") return SRC_LABEL[e.source] || e.source;
    return e[k];
  };
  const rows = [fields.map((f) => LABELS[f] || f)].concat(allEntries(u).map((e) => fields.map((f) => cell(e, f))));
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv;charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="localtrack_6.8-6.14.csv"');
  res.send("﻿" + csv);
}));

app.get("/api/data/backup", wrap((req, res) => {
  const u = req.userId;
  res.setHeader("Content-Disposition", 'attachment; filename="localtrack-backup.json"');
  res.json({ app: "LocalTrack", version: 1, exportedAt: Date.now(), email: (getUserById(u) || {}).email, projects: allProjects(u), tags: allTags(u), entries: allEntries(u), goals: allGoals(u), identities: allIdentities(u), accounts: allAccounts(u), settings: getSettings(u) });
}));

app.post("/api/data/restore", wrap((req, res) => {
  const u = req.userId, b = req.body || {};
  if (!b || b.app !== "LocalTrack") return res.status(400).json({ error: "无效的备份文件" });
  const tx = db.transaction(() => {
    for (const t of ["projects", "tags", "entries", "goals", "identities", "calendar_accounts"]) db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(u);
    (b.projects || []).forEach((p, i) => db.prepare("INSERT INTO projects(user_id,id,name,color,keywords,archived,position) VALUES(?,?,?,?,?,?,?)").run(u, p.id, p.name, p.color, JSON.stringify(p.keywords || []), bool(p.archived), i));
    (b.tags || []).forEach((t, i) => db.prepare("INSERT INTO tags(user_id,id,name,color,keywords,position) VALUES(?,?,?,?,?,?)").run(u, t.id, t.name, t.color, JSON.stringify(t.keywords || []), i));
    (b.entries || []).forEach((e) => insEntryStmt.run({ user_id: u, id: e.id, day: e.day, start: e.start, end: e.end, description: e.description, project: e.project, tags: JSON.stringify(e.tags || []), source: e.source, cstatus: e.cstatus || null, crossday: e.cross ? 1 : 0, uid: e.uid || null, created_at: Date.now() }));
    (b.goals || []).forEach((g, i) => db.prepare(`INSERT INTO goals(user_id,id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(u, g.id, g.name, g.period, g.kind, g.hours ?? null, g.min ?? null, g.max ?? null, bool(g.enabled), JSON.stringify(g.scope), g.monthActual ?? null, JSON.stringify(g.trend || []), i));
    (b.identities || []).forEach((idn, i) => db.prepare("INSERT INTO identities(user_id,id,name,active,descr,responsibilities,position) VALUES(?,?,?,?,?,?,?)").run(u, idn.id, idn.name, bool(idn.active), idn.desc || "", JSON.stringify(idn.responsibilities || []), i));
    (b.accounts || []).forEach((a, i) => db.prepare("INSERT INTO calendar_accounts(user_id,id,name,kind,color,glyph,account,last,connected,enabled,position) VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(u, a.id, a.name, a.kind, a.color, a.glyph, a.account, a.last, bool(a.connected), bool(a.enabled), i));
    if (b.settings) saveSettings(u, b.settings);
  });
  tx();
  res.json({ ok: true });
}));

app.post("/api/data/reset", wrap((req, res) => {
  const u = getUserById(req.userId);
  if (u && u.email === DEMO_EMAIL) seedDemo(req.userId); // 演示账户恢复人设演示周
  else seedStarter(req.userId);                          // 普通账户恢复为空白工作区
  res.json({ ok: true, ...bootstrapPayload(req.userId) });
}));

// 批量创建“样例数据”（描述带【样例】标记，可重复点击追加一批）
app.post("/api/data/sample", wrap((req, res) => {
  seedSample(req.userId);
  res.json({ ok: true, ...bootstrapPayload(req.userId) });
}));

// ============================================================
//  生产环境：静态托管已构建的前端
// ============================================================
const webDist = path.join(__dirname, "..", "..", "web", "dist");
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(webDist, "index.html")));
}

export function start(port = PORT) {
  return app.listen(port, () => {
    console.log(`LocalTrack server  →  http://localhost:${port}`);
    console.log(`SQLite database     →  ${dbPath}`);
    console.log(`演示账户            →  demo@test.com / demo1234`);
  });
}
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) start();
export { app };
