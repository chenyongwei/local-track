/* ============================================================
   LocalTrack — 后端服务（Express + SQLite）
   本地优先：所有数据存储在本机 SQLite，REST API 供前端调用。
   ============================================================ */
import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import {
  db, dbPath, ensureSeeded, reseed,
  allProjects, allTags, allEntries, allGoals, allIdentities, allAccounts,
  getSettings, saveSettings,
  mapEntry, mapProject, mapTag, mapGoal, mapIdentity, mapAccount,
} from "./db.js";
import { classify, classifySuggestion, cStatus } from "./lib/classify.js";
import { generateReport } from "./lib/aiReport.js";
import { parseICS } from "./lib/ics.js";
import { diffCandidates, summarize, candidateToEntry } from "./lib/calendar.js";
import { sampleFeed, week as seedWeek } from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4178;

ensureSeeded();

const app = express();
app.use(cors());
app.use(express.json({ limit: "8mb" }));
app.use(express.text({ type: ["text/calendar", "text/plain"], limit: "8mb" }));

// 小工具
const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const wrap = (fn) => (req, res) => { try { fn(req, res); } catch (e) { console.error(e); res.status(500).json({ error: String(e.message || e) }); } };
const bool = (v) => (v ? 1 : 0);

// 当前“演示周”范围与显示元信息
function weekMeta() {
  const s = getSettings();
  return {
    ...seedWeek,
    dayStartMin: s.workStart ?? 420,
    dayEndMin: s.workEnd ?? 1320,
  };
}

// ============================================================
//  Bootstrap —— 一次性拉取全部数据
// ============================================================
app.get("/api/bootstrap", wrap((req, res) => {
  res.json({
    projects: allProjects(),
    tags: allTags(),
    entries: allEntries(),
    goals: allGoals(),
    identities: allIdentities(),
    accounts: allAccounts(),
    settings: getSettings(),
    week: weekMeta(),
  });
}));

app.get("/api/health", (req, res) => res.json({ ok: true, db: dbPath }));

// ============================================================
//  Entries 时间记录
// ============================================================
const getEntryRow = db.prepare("SELECT * FROM entries WHERE id=?");
const insEntryStmt = db.prepare(`INSERT INTO entries(id,day,start,end,description,project,tags,source,cstatus,crossday,uid,created_at)
  VALUES(@id,@day,@start,@end,@description,@project,@tags,@source,@cstatus,@crossday,@uid,@created_at)`);

function buildEntry(body) {
  const e = {
    id: body.id && String(body.id).length ? String(body.id) : uid("e"),
    day: Number(body.day) || 0,
    start: Number(body.start) || 0,
    end: Number(body.end) || 0,
    description: body.description || "",
    project: body.project || null,
    tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
    source: body.source || "manual",
    cstatus: body.cstatus || null,
    crossday: body.cross ? 1 : 0,
    uid: body.uid || null,
    created_at: Date.now(),
  };
  return e;
}

app.get("/api/entries", wrap((req, res) => res.json(allEntries())));

app.post("/api/entries", wrap((req, res) => {
  const row = buildEntry(req.body || {});
  insEntryStmt.run(row);
  res.status(201).json(mapEntry(getEntryRow.get(row.id)));
}));

const ENTRY_FIELDS = { day: 1, start: 1, end: 1, description: 1, project: 1, source: 1, cstatus: 1 };
app.patch("/api/entries/:id", wrap((req, res) => {
  const existing = getEntryRow.get(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  const patch = req.body || {};
  const sets = [], vals = [];
  for (const k of Object.keys(patch)) {
    if (ENTRY_FIELDS[k]) { sets.push(`${k}=?`); vals.push(patch[k]); }
    else if (k === "tags") { sets.push("tags=?"); vals.push(JSON.stringify(Array.isArray(patch.tags) ? patch.tags : [])); }
    else if (k === "cross") { sets.push("crossday=?"); vals.push(bool(patch.cross)); }
  }
  if (sets.length) {
    db.prepare(`UPDATE entries SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  }
  res.json(mapEntry(getEntryRow.get(req.params.id)));
}));

app.delete("/api/entries/:id", wrap((req, res) => {
  db.prepare("DELETE FROM entries WHERE id=?").run(req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Projects 项目
// ============================================================
app.get("/api/projects", wrap((req, res) => res.json(allProjects())));

app.post("/api/projects", wrap((req, res) => {
  const b = req.body || {};
  const id = b.id || uid("p_");
  const pos = (db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM projects").get().n);
  db.prepare("INSERT INTO projects(id,name,color,keywords,archived,position) VALUES(?,?,?,?,?,?)")
    .run(id, b.name || "新项目", b.color || "#0B83D9", JSON.stringify(b.keywords || []), bool(b.archived), pos);
  res.status(201).json(mapProject(db.prepare("SELECT * FROM projects WHERE id=?").get(id)));
}));

app.patch("/api/projects/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM projects WHERE id=?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.color !== undefined) { sets.push("color=?"); vals.push(b.color); }
  if (b.keywords !== undefined) { sets.push("keywords=?"); vals.push(JSON.stringify(b.keywords || [])); }
  if (b.archived !== undefined) { sets.push("archived=?"); vals.push(bool(b.archived)); }
  if (sets.length) db.prepare(`UPDATE projects SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  res.json(mapProject(db.prepare("SELECT * FROM projects WHERE id=?").get(req.params.id)));
}));

app.delete("/api/projects/:id", wrap((req, res) => {
  db.prepare("DELETE FROM projects WHERE id=?").run(req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Tags 标签
// ============================================================
app.get("/api/tags", wrap((req, res) => res.json(allTags())));

app.post("/api/tags", wrap((req, res) => {
  const b = req.body || {};
  const id = b.id || uid("t_");
  const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM tags").get().n;
  db.prepare("INSERT INTO tags(id,name,color,keywords,position) VALUES(?,?,?,?,?)")
    .run(id, b.name || "新标签", b.color || "#525266", JSON.stringify(b.keywords || []), pos);
  res.status(201).json(mapTag(db.prepare("SELECT * FROM tags WHERE id=?").get(id)));
}));

app.patch("/api/tags/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM tags WHERE id=?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.color !== undefined) { sets.push("color=?"); vals.push(b.color); }
  if (b.keywords !== undefined) { sets.push("keywords=?"); vals.push(JSON.stringify(b.keywords || [])); }
  if (sets.length) db.prepare(`UPDATE tags SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  res.json(mapTag(db.prepare("SELECT * FROM tags WHERE id=?").get(req.params.id)));
}));

app.delete("/api/tags/:id", wrap((req, res) => {
  db.prepare("DELETE FROM tags WHERE id=?").run(req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Goals 目标
// ============================================================
app.get("/api/goals", wrap((req, res) => res.json(allGoals())));

app.post("/api/goals", wrap((req, res) => {
  const b = req.body || {};
  const id = b.id || uid("g_");
  const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM goals").get().n;
  db.prepare(`INSERT INTO goals(id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, b.name || "新目标", b.period || "weekly", b.kind || "min",
    b.hours ?? null, b.min ?? null, b.max ?? null, bool(b.enabled ?? true),
    JSON.stringify(b.scope || { type: "project", id: "dev" }), b.monthActual ?? null,
    JSON.stringify(b.trend || [0, 0, 0]), pos,
  );
  res.status(201).json(mapGoal(db.prepare("SELECT * FROM goals WHERE id=?").get(id)));
}));

app.patch("/api/goals/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM goals WHERE id=?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const sets = [], vals = [];
  for (const k of ["name", "period", "kind", "hours", "min", "max", "monthActual"]) {
    if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
  }
  if (b.enabled !== undefined) { sets.push("enabled=?"); vals.push(bool(b.enabled)); }
  if (b.scope !== undefined) { sets.push("scope=?"); vals.push(JSON.stringify(b.scope)); }
  if (b.trend !== undefined) { sets.push("trend=?"); vals.push(JSON.stringify(b.trend)); }
  if (sets.length) db.prepare(`UPDATE goals SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  res.json(mapGoal(db.prepare("SELECT * FROM goals WHERE id=?").get(req.params.id)));
}));

app.delete("/api/goals/:id", wrap((req, res) => {
  db.prepare("DELETE FROM goals WHERE id=?").run(req.params.id);
  res.json({ ok: true });
}));

// ============================================================
//  Identities 身份职责
// ============================================================
app.get("/api/identities", wrap((req, res) => res.json(allIdentities())));

app.patch("/api/identities/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM identities WHERE id=?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const sets = [], vals = [];
  if (b.name !== undefined) { sets.push("name=?"); vals.push(b.name); }
  if (b.desc !== undefined) { sets.push("descr=?"); vals.push(b.desc); }
  if (b.active !== undefined) { sets.push("active=?"); vals.push(bool(b.active)); }
  if (b.responsibilities !== undefined) { sets.push("responsibilities=?"); vals.push(JSON.stringify(b.responsibilities)); }
  if (sets.length) db.prepare(`UPDATE identities SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  res.json(mapIdentity(db.prepare("SELECT * FROM identities WHERE id=?").get(req.params.id)));
}));

// ============================================================
//  Settings 设置
// ============================================================
app.get("/api/settings", wrap((req, res) => res.json(getSettings())));

app.put("/api/settings", wrap((req, res) => {
  const merged = deepMerge(getSettings(), req.body || {});
  saveSettings(merged);
  res.json(merged);
}));

function deepMerge(base, patch) {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object") {
      out[k] = deepMerge(base[k], v);
    } else out[k] = v;
  }
  return out;
}

// ============================================================
//  Classification 自动分类
// ============================================================
app.post("/api/classify", wrap((req, res) => {
  const { text } = req.body || {};
  res.json(classify(text || "", allProjects(), allTags()));
}));

app.get("/api/reclassify/suggestions", wrap((req, res) => {
  const projects = allProjects(), tags = allTags();
  const out = [];
  for (const e of allEntries()) {
    const s = classifySuggestion(e, projects, tags);
    if (s) out.push({ entry: e, suggestion: s });
  }
  res.json(out);
}));

app.post("/api/reclassify/apply", wrap((req, res) => {
  const ids = (req.body && req.body.ids) || [];
  const projects = allProjects(), tags = allTags();
  const updated = [];
  const tx = db.transaction(() => {
    for (const id of ids) {
      const row = getEntryRow.get(id);
      if (!row) continue;
      const e = mapEntry(row);
      const s = classifySuggestion(e, projects, tags);
      if (!s) continue;
      const newTags = Array.from(new Set([...(e.tags || []), ...s.newTags]));
      db.prepare("UPDATE entries SET project=?, tags=?, cstatus=? WHERE id=?")
        .run(s.newProject || e.project, JSON.stringify(newTags), "auto", id);
      updated.push(mapEntry(getEntryRow.get(id)));
    }
  });
  tx();
  res.json({ updated });
}));

// ============================================================
//  AI 周报（本地启发式，数据不离开设备）
// ============================================================
app.post("/api/ai/report", wrap((req, res) => {
  const settings = getSettings();
  const report = generateReport({
    entries: allEntries(), projects: allProjects(), tags: allTags(),
    goals: allGoals(), identities: allIdentities(), week: weekMeta(),
  });
  if (settings.ai && settings.ai.keepReports) {
    db.prepare("INSERT INTO reports(id,created_at,range,payload) VALUES(?,?,?,?)")
      .run(uid("rep_"), report.generatedAt, report.range, JSON.stringify(report));
  }
  res.json(report);
}));

app.get("/api/ai/reports", wrap((req, res) => {
  const rows = db.prepare("SELECT * FROM reports ORDER BY created_at DESC LIMIT 50").all();
  res.json(rows.map((r) => ({ id: r.id, created_at: r.created_at, range: r.range, payload: JSON.parse(r.payload) })));
}));

// ============================================================
//  Calendar 日历同步
// ============================================================
app.get("/api/calendar/accounts", wrap((req, res) => res.json(allAccounts())));

app.patch("/api/calendar/accounts/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM calendar_accounts WHERE id=?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const b = req.body || {};
  const sets = [], vals = [];
  if (b.connected !== undefined) { sets.push("connected=?"); vals.push(bool(b.connected)); }
  if (b.enabled !== undefined) { sets.push("enabled=?"); vals.push(bool(b.enabled)); }
  if (sets.length) db.prepare(`UPDATE calendar_accounts SET ${sets.join(",")} WHERE id=?`).run(...vals, req.params.id);
  res.json(mapAccount(db.prepare("SELECT * FROM calendar_accounts WHERE id=?").get(req.params.id)));
}));

// 示例提供方同步：返回固定演示事件流的 diff（模拟连接器）
function sampleDiff() {
  const accounts = allAccounts();
  const activeIds = accounts.filter((a) => a.connected && a.enabled).map((a) => a.id);
  const feed = sampleFeed.filter((e) => activeIds.includes(e.source));
  // 示例事件携带其设计内的状态（模拟提供方连接器自带 diff）
  const diff = feed.map((e) => ({
    candidate: { uid: e.uid, title: e.title, day: e.day, start: e.start, end: e.end, project: e.project, source: e.source, note: e.note },
    match: null,
    status: e.status,
    note: e.note || null,
  }));
  return diff;
}

app.post("/api/calendar/sync/preview", wrap((req, res) => {
  const diff = sampleDiff();
  res.json({ source: "sample", summary: summarize(diff), events: diff.map(serializeDiff) });
}));

app.post("/api/calendar/sync/run", wrap((req, res) => {
  const settings = getSettings();
  const dryRun = (req.body && req.body.dryRun) ?? (settings.sync && settings.sync.dryRun) ?? false;
  const diff = sampleDiff();
  const result = applyDiff(diff, { dryRun, source: null, settings });
  res.json({ source: "sample", dryRun, ...result });
}));

// .ics 真实导入：解析 -> diff -> 预览
app.post("/api/calendar/ics/preview", wrap((req, res) => {
  const { candidates } = icsToCandidates(req);
  const settings = getSettings();
  const strategy = (settings.sync && settings.sync.conflictStrategy) || "keep";
  const diff = diffCandidates(candidates, allEntries(), strategy);
  res.json({ source: "ics", summary: summarize(diff), count: candidates.length, events: diff.map(serializeDiff) });
}));

// .ics 真实导入：解析 -> diff -> 应用
app.post("/api/calendar/ics/apply", wrap((req, res) => {
  const settings = getSettings();
  const dryRun = (req.body && req.body.dryRun) ?? false;
  const { candidates } = icsToCandidates(req);
  const strategy = (settings.sync && settings.sync.conflictStrategy) || "keep";
  const diff = diffCandidates(candidates, allEntries(), strategy);
  const result = applyDiff(diff, { dryRun, source: "import", settings });
  res.json({ source: "ics", dryRun, count: candidates.length, ...result });
}));

function icsToCandidates(req) {
  const text = typeof req.body === "string" ? req.body : (req.body && req.body.ics) || "";
  const source = (req.body && req.body.source) || "import";
  const parsed = parseICS(text);
  const candidates = parsed.map((ev) => ({
    uid: ev.uid, title: ev.title, day: ev.weekday, start: ev.start, end: ev.end, source, note: null,
  }));
  return { candidates };
}

function serializeDiff(d) {
  return {
    status: d.status,
    note: d.note,
    title: d.candidate.title,
    day: d.candidate.day,
    start: d.candidate.start,
    end: d.candidate.end,
    project: d.candidate.project || null,
    source: d.candidate.source || null,
    uid: d.candidate.uid || null,
  };
}

// 应用 diff：新增 new、更新 update（冲突/无变化跳过）。dryRun 时仅统计。
function applyDiff(diff, { dryRun, source, settings }) {
  const summary = summarize(diff);
  const autoClassify = settings.sync ? settings.sync.autoClassify !== false : true;
  const projects = allProjects(), tags = allTags();
  const changed = [];
  if (!dryRun) {
    const tx = db.transaction(() => {
      for (const d of diff) {
        if (d.status === "new") {
          const entry = candidateToEntry(d.candidate, { source: source || d.candidate.source || "import", autoClassify, projects, tags });
          insEntryStmt.run({
            id: entry.id, day: entry.day, start: entry.start, end: entry.end, description: entry.description,
            project: entry.project, tags: JSON.stringify(entry.tags), source: entry.source,
            cstatus: entry.cstatus, crossday: entry.cross, uid: entry.uid, created_at: Date.now(),
          });
          changed.push(mapEntry(getEntryRow.get(entry.id)));
        } else if (d.status === "update" && d.match) {
          db.prepare("UPDATE entries SET day=?, start=?, end=?, uid=COALESCE(uid,?) WHERE id=?")
            .run(d.candidate.day, d.candidate.start, d.candidate.end, d.candidate.uid || null, d.match.id);
          changed.push(mapEntry(getEntryRow.get(d.match.id)));
        }
      }
      const now = new Date();
      const stamp = `今天 ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      db.prepare("UPDATE calendar_accounts SET last=? WHERE connected=1 AND enabled=1").run(stamp);
    });
    tx();
  }
  return { summary, applied: dryRun ? 0 : summary.new + summary.update, changed };
}

// ============================================================
//  Export / Backup / Restore / Reset 数据与安全
// ============================================================
const SRC_LABEL = { manual: "手动录入", wecom: "企业微信", gmail: "Gmail", outlook: "Outlook", import: "导入" };
const clock = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

app.get("/api/export", wrap((req, res) => {
  const projects = allProjects(), tags = allTags();
  const pName = (id) => (projects.find((p) => p.id === id) || {}).name || id || "";
  const tName = (id) => (tags.find((t) => t.id === id) || {}).name || id;
  const dates = weekMeta().dayDates;
  const fields = (req.query.fields ? String(req.query.fields).split(",") : ["description", "project", "tags", "start", "end", "duration", "source"]);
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
  const rows = [fields.map((f) => LABELS[f] || f)].concat(allEntries().map((e) => fields.map((f) => cell(e, f))));
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv;charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="localtrack_6.8-6.14.csv"');
  res.send("﻿" + csv);
}));

app.get("/api/data/backup", wrap((req, res) => {
  const backup = {
    app: "LocalTrack", version: 1, exportedAt: Date.now(),
    projects: allProjects(), tags: allTags(), entries: allEntries(),
    goals: allGoals(), identities: allIdentities(), accounts: allAccounts(),
    settings: getSettings(),
  };
  res.setHeader("Content-Disposition", 'attachment; filename="localtrack-backup.json"');
  res.json(backup);
}));

app.post("/api/data/restore", wrap((req, res) => {
  const b = req.body || {};
  if (!b || b.app !== "LocalTrack") return res.status(400).json({ error: "无效的备份文件" });
  const tx = db.transaction(() => {
    for (const t of ["projects", "tags", "entries", "goals", "identities", "calendar_accounts"]) db.prepare(`DELETE FROM ${t}`).run();
    (b.projects || []).forEach((p, i) => db.prepare("INSERT INTO projects(id,name,color,keywords,archived,position) VALUES(?,?,?,?,?,?)")
      .run(p.id, p.name, p.color, JSON.stringify(p.keywords || []), bool(p.archived), i));
    (b.tags || []).forEach((t, i) => db.prepare("INSERT INTO tags(id,name,color,keywords,position) VALUES(?,?,?,?,?)")
      .run(t.id, t.name, t.color, JSON.stringify(t.keywords || []), i));
    (b.entries || []).forEach((e) => insEntryStmt.run({
      id: e.id, day: e.day, start: e.start, end: e.end, description: e.description, project: e.project,
      tags: JSON.stringify(e.tags || []), source: e.source, cstatus: e.cstatus || null,
      crossday: e.cross ? 1 : 0, uid: e.uid || null, created_at: Date.now(),
    }));
    (b.goals || []).forEach((g, i) => db.prepare(`INSERT INTO goals(id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(g.id, g.name, g.period, g.kind, g.hours ?? null, g.min ?? null, g.max ?? null, bool(g.enabled), JSON.stringify(g.scope), g.monthActual ?? null, JSON.stringify(g.trend || []), i));
    (b.identities || []).forEach((idn, i) => db.prepare("INSERT INTO identities(id,name,active,descr,responsibilities,position) VALUES(?,?,?,?,?,?)")
      .run(idn.id, idn.name, bool(idn.active), idn.desc || "", JSON.stringify(idn.responsibilities || []), i));
    (b.accounts || []).forEach((a, i) => db.prepare("INSERT INTO calendar_accounts(id,name,kind,color,glyph,account,last,connected,enabled,position) VALUES(?,?,?,?,?,?,?,?,?,?)")
      .run(a.id, a.name, a.kind, a.color, a.glyph, a.account, a.last, bool(a.connected), bool(a.enabled), i));
    if (b.settings) saveSettings(b.settings);
  });
  tx();
  res.json({ ok: true });
}));

app.post("/api/data/reset", wrap((req, res) => {
  reseed();
  res.json({ ok: true, ...bootstrapPayload() });
}));

function bootstrapPayload() {
  return {
    projects: allProjects(), tags: allTags(), entries: allEntries(),
    goals: allGoals(), identities: allIdentities(), accounts: allAccounts(),
    settings: getSettings(), week: weekMeta(),
  };
}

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
  });
}

// 仅在被直接运行时监听端口（被测试 import 时不自动起服务）
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) start();

export { app };
