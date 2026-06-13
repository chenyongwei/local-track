/* ============================================================
   LocalTrack — SQLite 数据层（better-sqlite3）
   建表、行<->对象映射、首次启动播种。
   ============================================================ */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as seed from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.LT_DATA_DIR || path.join(__dirname, "..", "data");
const DB_PATH = process.env.LT_DB_PATH || path.join(DATA_DIR, "track.db");

if (DB_PATH !== ":memory:") fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, color TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]', archived INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tags (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, color TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]', position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS entries (
  id TEXT PRIMARY KEY, day INTEGER NOT NULL, start INTEGER NOT NULL, end INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '', project TEXT, tags TEXT NOT NULL DEFAULT '[]',
  source TEXT NOT NULL DEFAULT 'manual', cstatus TEXT, crossday INTEGER NOT NULL DEFAULT 0,
  uid TEXT, created_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, period TEXT NOT NULL, kind TEXT NOT NULL,
  hours REAL, min REAL, max REAL, enabled INTEGER NOT NULL DEFAULT 1,
  scope TEXT NOT NULL, monthActual REAL, trend TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS identities (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
  descr TEXT NOT NULL DEFAULT '', responsibilities TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS calendar_accounts (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, color TEXT NOT NULL,
  glyph TEXT NOT NULL, account TEXT, last TEXT,
  connected INTEGER NOT NULL DEFAULT 0, enabled INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, range TEXT, payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_entries_day ON entries(day);
CREATE INDEX IF NOT EXISTS idx_entries_project ON entries(project);
`;

db.exec(SCHEMA);

// ---- 行 <-> 对象映射 ----
const J = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };

export const mapProject = (r) => r && ({ id: r.id, name: r.name, color: r.color, keywords: J(r.keywords, []), archived: !!r.archived });
export const mapTag = (r) => r && ({ id: r.id, name: r.name, color: r.color, keywords: J(r.keywords, []) });
export const mapEntry = (r) => r && ({
  id: r.id, day: r.day, start: r.start, end: r.end, description: r.description,
  project: r.project, tags: J(r.tags, []), source: r.source,
  cstatus: r.cstatus || null, cross: !!r.crossday, uid: r.uid || undefined,
});
export const mapGoal = (r) => r && ({
  id: r.id, name: r.name, period: r.period, kind: r.kind,
  hours: r.hours, min: r.min, max: r.max, enabled: !!r.enabled,
  scope: J(r.scope, {}), monthActual: r.monthActual, trend: J(r.trend, []),
});
export const mapIdentity = (r) => r && ({
  id: r.id, name: r.name, active: !!r.active, desc: r.descr,
  responsibilities: J(r.responsibilities, []),
});
export const mapAccount = (r) => r && ({
  id: r.id, name: r.name, kind: r.kind, color: r.color, glyph: r.glyph,
  account: r.account, last: r.last, connected: !!r.connected, enabled: !!r.enabled,
});

// ---- 读取辅助 ----
export const allProjects = () => db.prepare("SELECT * FROM projects ORDER BY position, rowid").all().map(mapProject);
export const allTags = () => db.prepare("SELECT * FROM tags ORDER BY position, rowid").all().map(mapTag);
export const allEntries = () => db.prepare("SELECT * FROM entries ORDER BY day, start, rowid").all().map(mapEntry);
export const allGoals = () => db.prepare("SELECT * FROM goals ORDER BY position, rowid").all().map(mapGoal);
export const allIdentities = () => db.prepare("SELECT * FROM identities ORDER BY position, rowid").all().map(mapIdentity);
export const allAccounts = () => db.prepare("SELECT * FROM calendar_accounts ORDER BY position, rowid").all().map(mapAccount);

export const getSettings = () => {
  const row = db.prepare("SELECT value FROM settings WHERE key='app'").get();
  return row ? J(row.value, {}) : {};
};
export const saveSettings = (obj) =>
  db.prepare("INSERT INTO settings(key,value) VALUES('app',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
    .run(JSON.stringify(obj));

// ---- 播种 ----
const insProject = db.prepare("INSERT INTO projects(id,name,color,keywords,archived,position) VALUES(@id,@name,@color,@keywords,@archived,@position)");
const insTag = db.prepare("INSERT INTO tags(id,name,color,keywords,position) VALUES(@id,@name,@color,@keywords,@position)");
const insEntry = db.prepare("INSERT INTO entries(id,day,start,end,description,project,tags,source,cstatus,crossday,uid,created_at) VALUES(@id,@day,@start,@end,@description,@project,@tags,@source,@cstatus,@crossday,@uid,@created_at)");
const insGoal = db.prepare("INSERT INTO goals(id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position) VALUES(@id,@name,@period,@kind,@hours,@min,@max,@enabled,@scope,@monthActual,@trend,@position)");
const insIdentity = db.prepare("INSERT INTO identities(id,name,active,descr,responsibilities,position) VALUES(@id,@name,@active,@descr,@responsibilities,@position)");
const insAccount = db.prepare("INSERT INTO calendar_accounts(id,name,kind,color,glyph,account,last,connected,enabled,position) VALUES(@id,@name,@kind,@color,@glyph,@account,@last,@connected,@enabled,@position)");

const seedAll = db.transaction(() => {
  for (const t of ["projects", "tags", "entries", "goals", "identities", "calendar_accounts", "reports"]) {
    db.prepare(`DELETE FROM ${t}`).run();
  }
  seed.projects.forEach((p) => insProject.run({ ...p, keywords: JSON.stringify(p.keywords), archived: p.archived ? 1 : 0 }));
  seed.tags.forEach((t) => insTag.run({ ...t, keywords: JSON.stringify(t.keywords) }));
  seed.entries.forEach((e) => insEntry.run({
    id: e.id, day: e.day, start: e.start, end: e.end, description: e.description,
    project: e.project, tags: JSON.stringify(e.tags), source: e.source,
    cstatus: e.cstatus, crossday: e.cross ? 1 : 0, uid: null, created_at: Date.now(),
  }));
  seed.goals.forEach((g) => insGoal.run({
    id: g.id, name: g.name, period: g.period, kind: g.kind, hours: g.hours,
    min: g.min, max: g.max, enabled: g.enabled ? 1 : 0, scope: JSON.stringify(g.scope),
    monthActual: g.monthActual, trend: JSON.stringify(g.trend), position: g.position,
  }));
  seed.identities.forEach((i) => insIdentity.run({
    id: i.id, name: i.name, active: i.active ? 1 : 0, descr: i.desc,
    responsibilities: JSON.stringify(i.responsibilities), position: i.position,
  }));
  seed.calendarAccounts.forEach((a) => insAccount.run({
    ...a, connected: a.connected ? 1 : 0, enabled: a.enabled ? 1 : 0,
  }));
  saveSettings(seed.settings);
  db.prepare("INSERT INTO meta(key,value) VALUES('seeded',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(Date.now()));
});

export function reseed() { seedAll(); }

export function ensureSeeded() {
  const seeded = db.prepare("SELECT value FROM meta WHERE key='seeded'").get();
  const hasProjects = db.prepare("SELECT COUNT(*) n FROM projects").get().n > 0;
  if (!seeded || !hasProjects) reseed();
}

export const dbPath = DB_PATH;
