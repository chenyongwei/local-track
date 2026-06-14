/* ============================================================
   LocalTrack — SQLite 数据层（better-sqlite3）· 多账户
   建表、行<->对象映射、用户/会话、按用户播种演示数据。
   每个账户拥有独立的项目/标签/记录/目标/身份/设置。
   ============================================================ */
import Database from "better-sqlite3";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as seed from "./seedData.js";
import { hashPassword } from "./lib/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.LT_DATA_DIR || path.join(__dirname, "..", "data");
const DB_PATH = process.env.LT_DB_PATH || path.join(DATA_DIR, "track.db");

if (DB_PATH !== ":memory:") fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  pass TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, color TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]', archived INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS tags (
  user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, color TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]', position INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS entries (
  user_id TEXT NOT NULL, id TEXT NOT NULL, day INTEGER NOT NULL, start INTEGER NOT NULL, end INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '', project TEXT, tags TEXT NOT NULL DEFAULT '[]',
  source TEXT NOT NULL DEFAULT 'manual', cstatus TEXT, crossday INTEGER NOT NULL DEFAULT 0,
  uid TEXT, created_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS goals (
  user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, period TEXT NOT NULL, kind TEXT NOT NULL,
  hours REAL, min REAL, max REAL, enabled INTEGER NOT NULL DEFAULT 1,
  scope TEXT NOT NULL, monthActual REAL, trend TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS identities (
  user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
  descr TEXT NOT NULL DEFAULT '', responsibilities TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS calendar_accounts (
  user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, color TEXT NOT NULL,
  glyph TEXT NOT NULL, account TEXT, last TEXT,
  connected INTEGER NOT NULL DEFAULT 0, enabled INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS reports (
  user_id TEXT NOT NULL, id TEXT NOT NULL, created_at INTEGER NOT NULL, range TEXT, payload TEXT NOT NULL,
  PRIMARY KEY (user_id, id)
);
CREATE TABLE IF NOT EXISTS settings (
  user_id TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS meta ( key TEXT PRIMARY KEY, value TEXT NOT NULL );
CREATE INDEX IF NOT EXISTS idx_entries_user_day ON entries(user_id, day);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`;
db.exec(SCHEMA);

// ---- 服务端密钥（HMAC 验证码 / 会话）持久化于 meta ----
export function serverSecret() {
  let row = db.prepare("SELECT value FROM meta WHERE key='secret'").get();
  if (!row) {
    const secret = crypto.randomBytes(32).toString("hex");
    db.prepare("INSERT INTO meta(key,value) VALUES('secret',?)").run(secret);
    row = { value: secret };
  }
  return row.value;
}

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
export const mapIdentity = (r) => r && ({ id: r.id, name: r.name, active: !!r.active, desc: r.descr, responsibilities: J(r.responsibilities, []) });
export const mapAccount = (r) => r && ({ id: r.id, name: r.name, kind: r.kind, color: r.color, glyph: r.glyph, account: r.account, last: r.last, connected: !!r.connected, enabled: !!r.enabled });
export const mapUser = (r) => r && ({ id: r.id, email: r.email, name: r.name, createdAt: r.created_at });

// ---- 读取（按用户）----
export const allProjects = (u) => db.prepare("SELECT * FROM projects WHERE user_id=? ORDER BY position, rowid").all(u).map(mapProject);
export const allTags = (u) => db.prepare("SELECT * FROM tags WHERE user_id=? ORDER BY position, rowid").all(u).map(mapTag);
export const allEntries = (u) => db.prepare("SELECT * FROM entries WHERE user_id=? ORDER BY day, start, rowid").all(u).map(mapEntry);
export const allGoals = (u) => db.prepare("SELECT * FROM goals WHERE user_id=? ORDER BY position, rowid").all(u).map(mapGoal);
export const allIdentities = (u) => db.prepare("SELECT * FROM identities WHERE user_id=? ORDER BY position, rowid").all(u).map(mapIdentity);
export const allAccounts = (u) => db.prepare("SELECT * FROM calendar_accounts WHERE user_id=? ORDER BY position, rowid").all(u).map(mapAccount);

export const getSettings = (u) => {
  const row = db.prepare("SELECT value FROM settings WHERE user_id=?").get(u);
  return row ? J(row.value, {}) : { ...seed.settings };
};
export const saveSettings = (u, obj) =>
  db.prepare("INSERT INTO settings(user_id,value) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET value=excluded.value").run(u, JSON.stringify(obj));

// ---- 用户 / 会话 ----
export const getUserByEmail = (email) => db.prepare("SELECT * FROM users WHERE email=?").get(String(email).toLowerCase());
export const getUserById = (id) => db.prepare("SELECT * FROM users WHERE id=?").get(id);
export function createUser({ email, name, pass }) {
  const id = "u_" + crypto.randomBytes(8).toString("hex");
  db.prepare("INSERT INTO users(id,email,name,pass,created_at) VALUES(?,?,?,?,?)")
    .run(id, String(email).toLowerCase(), name, pass, Date.now());
  return getUserById(id);
}
export function createSession(userId, days = 30) {
  const token = crypto.randomBytes(24).toString("hex");
  const now = Date.now();
  db.prepare("INSERT INTO sessions(token,user_id,created_at,expires) VALUES(?,?,?,?)").run(token, userId, now, now + days * 864e5);
  return token;
}
export function getSession(token) {
  if (!token) return null;
  const s = db.prepare("SELECT * FROM sessions WHERE token=?").get(token);
  if (!s) return null;
  if (s.expires < Date.now()) { db.prepare("DELETE FROM sessions WHERE token=?").run(token); return null; }
  return s;
}
export const deleteSession = (token) => db.prepare("DELETE FROM sessions WHERE token=?").run(token);

// ---- 按用户播种演示数据 ----
const insProject = db.prepare("INSERT INTO projects(user_id,id,name,color,keywords,archived,position) VALUES(@user_id,@id,@name,@color,@keywords,@archived,@position)");
const insTag = db.prepare("INSERT INTO tags(user_id,id,name,color,keywords,position) VALUES(@user_id,@id,@name,@color,@keywords,@position)");
const insEntry = db.prepare("INSERT INTO entries(user_id,id,day,start,end,description,project,tags,source,cstatus,crossday,uid,created_at) VALUES(@user_id,@id,@day,@start,@end,@description,@project,@tags,@source,@cstatus,@crossday,@uid,@created_at)");
const insGoal = db.prepare("INSERT INTO goals(user_id,id,name,period,kind,hours,min,max,enabled,scope,monthActual,trend,position) VALUES(@user_id,@id,@name,@period,@kind,@hours,@min,@max,@enabled,@scope,@monthActual,@trend,@position)");
const insIdentity = db.prepare("INSERT INTO identities(user_id,id,name,active,descr,responsibilities,position) VALUES(@user_id,@id,@name,@active,@descr,@responsibilities,@position)");
const insAccount = db.prepare("INSERT INTO calendar_accounts(user_id,id,name,kind,color,glyph,account,last,connected,enabled,position) VALUES(@user_id,@id,@name,@kind,@color,@glyph,@account,@last,@connected,@enabled,@position)");

// ---- 演示账户：完整人设演示周 ----
export const seedDemo = db.transaction((userId) => {
  for (const t of ["projects", "tags", "entries", "goals", "identities", "calendar_accounts", "reports"]) {
    db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(userId);
  }
  seed.projects.forEach((p) => insProject.run({ user_id: userId, ...p, keywords: JSON.stringify(p.keywords), archived: p.archived ? 1 : 0 }));
  seed.tags.forEach((t) => insTag.run({ user_id: userId, ...t, keywords: JSON.stringify(t.keywords) }));
  seed.entries.forEach((e) => insEntry.run({
    user_id: userId, id: e.id, day: e.day, start: e.start, end: e.end, description: e.description,
    project: e.project, tags: JSON.stringify(e.tags), source: e.source,
    cstatus: e.cstatus, crossday: e.cross ? 1 : 0, uid: null, created_at: Date.now(),
  }));
  seed.goals.forEach((g) => insGoal.run({
    user_id: userId, id: g.id, name: g.name, period: g.period, kind: g.kind, hours: g.hours,
    min: g.min, max: g.max, enabled: g.enabled ? 1 : 0, scope: JSON.stringify(g.scope),
    monthActual: g.monthActual, trend: JSON.stringify(g.trend), position: g.position,
  }));
  seed.identities.forEach((i) => insIdentity.run({
    user_id: userId, id: i.id, name: i.name, active: i.active ? 1 : 0, descr: i.desc,
    responsibilities: JSON.stringify(i.responsibilities), position: i.position,
  }));
  seed.calendarAccounts.forEach((a) => insAccount.run({ user_id: userId, ...a, connected: a.connected ? 1 : 0, enabled: a.enabled ? 1 : 0 }));
  saveSettings(userId, seed.settings);
});

const clearUser = (userId) => {
  for (const t of ["projects", "tags", "entries", "goals", "identities", "calendar_accounts", "reports"]) {
    db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(userId);
  }
};

// ---- 新账户：通用空白工作区（仅通用项目/标签/未连接日历，无任何记录/目标/身份）----
export const seedStarter = db.transaction((userId) => {
  clearUser(userId);
  seed.starterProjects.forEach((p) => insProject.run({ user_id: userId, ...p, keywords: JSON.stringify(p.keywords), archived: p.archived ? 1 : 0 }));
  seed.starterTags.forEach((t) => insTag.run({ user_id: userId, ...t, keywords: JSON.stringify(t.keywords) }));
  seed.starterAccounts.forEach((a) => insAccount.run({ user_id: userId, ...a, connected: a.connected ? 1 : 0, enabled: a.enabled ? 1 : 0 }));
  saveSettings(userId, seed.settings);
});

const newId = (p = "e") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---- 按需批量创建“样例数据”（描述以【样例】标记，明显可识别）----
export const seedSample = db.transaction((userId) => {
  // 确保样例所需的通用项目/标签存在（不覆盖既有）
  seed.starterProjects.forEach((p) => db.prepare("INSERT OR IGNORE INTO projects(user_id,id,name,color,keywords,archived,position) VALUES(?,?,?,?,?,?,?)").run(userId, p.id, p.name, p.color, JSON.stringify(p.keywords), 0, p.position));
  seed.starterTags.forEach((t) => db.prepare("INSERT OR IGNORE INTO tags(user_id,id,name,color,keywords,position) VALUES(?,?,?,?,?,?)").run(userId, t.id, t.name, t.color, JSON.stringify(t.keywords), t.position));
  // 样例记录：每次调用追加一批（id 唯一）
  seed.sampleEntryTemplates.forEach((e) => insEntry.run({ user_id: userId, id: newId("e"), day: e.day, start: e.start, end: e.end, description: e.description, project: e.project, tags: JSON.stringify(e.tags), source: "manual", cstatus: null, crossday: 0, uid: null, created_at: Date.now() }));
  // 样例目标 / 身份：按名称去重，避免重复点击堆叠
  seed.sampleGoalTemplates.forEach((g) => {
    if (db.prepare("SELECT 1 FROM goals WHERE user_id=? AND name=?").get(userId, g.name)) return;
    const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM goals WHERE user_id=?").get(userId).n;
    insGoal.run({ user_id: userId, id: newId("g_"), name: g.name, period: g.period, kind: g.kind, hours: g.hours, min: g.min, max: g.max, enabled: 1, scope: JSON.stringify(g.scope), monthActual: null, trend: JSON.stringify(g.trend), position: pos });
  });
  seed.sampleIdentityTemplates.forEach((idn) => {
    if (db.prepare("SELECT 1 FROM identities WHERE user_id=? AND name=?").get(userId, idn.name)) return;
    const pos = db.prepare("SELECT COALESCE(MAX(position),-1)+1 n FROM identities WHERE user_id=?").get(userId).n;
    insIdentity.run({ user_id: userId, id: newId("id_"), name: idn.name, active: idn.active ? 1 : 0, descr: idn.desc, responsibilities: JSON.stringify(idn.responsibilities), position: pos });
  });
});

export const DEMO_EMAIL = "demo@test.com";
export const DEMO_PASSWORD = "demo1234";

// 初始化：确保密钥与演示账户存在
export function ensureSeeded() {
  serverSecret();
  let demo = getUserByEmail(DEMO_EMAIL);
  if (!demo) {
    demo = createUser({ email: DEMO_EMAIL, name: "演示账户", pass: hashPassword(DEMO_PASSWORD) });
    seedDemo(demo.id);
  } else if (db.prepare("SELECT COUNT(*) n FROM projects WHERE user_id=?").get(demo.id).n === 0) {
    seedDemo(demo.id);
  }
}

export const dbPath = DB_PATH;
