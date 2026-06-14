/* LocalTrack — 前端 API 客户端（与后端 REST 对接）*/
const BASE = "/api";

async function req(method, url, body) {
  const opts = { method, headers: {}, credentials: "include" };
  if (body !== undefined) {
    opts.headers["content-type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const r = await fetch(BASE + url, opts);
  if (!r.ok) {
    let msg = r.statusText;
    try { const j = await r.json(); msg = j.error || msg; } catch { /* ignore */ }
    const err = new Error(msg);
    err.status = r.status;
    throw err;
  }
  const ct = r.headers.get("content-type") || "";
  return ct.includes("application/json") ? r.json() : r.text();
}

export const api = {
  // auth
  me: () => req("GET", "/auth/me"),
  captcha: () => req("GET", "/auth/captcha"),
  login: (creds) => req("POST", "/auth/login", creds),
  register: (creds) => req("POST", "/auth/register", creds),
  logout: () => req("POST", "/auth/logout", {}),

  bootstrap: () => req("GET", "/bootstrap"),

  // entries
  createEntry: (e) => req("POST", "/entries", e),
  updateEntry: (id, patch) => req("PATCH", `/entries/${id}`, patch),
  deleteEntry: (id) => req("DELETE", `/entries/${id}`),

  // projects / tags
  createProject: (p) => req("POST", "/projects", p),
  updateProject: (id, patch) => req("PATCH", `/projects/${id}`, patch),
  deleteProject: (id) => req("DELETE", `/projects/${id}`),
  createTag: (t) => req("POST", "/tags", t),
  updateTag: (id, patch) => req("PATCH", `/tags/${id}`, patch),
  deleteTag: (id) => req("DELETE", `/tags/${id}`),

  // goals / identities / settings
  createGoal: (g) => req("POST", "/goals", g),
  updateGoal: (id, patch) => req("PATCH", `/goals/${id}`, patch),
  deleteGoal: (id) => req("DELETE", `/goals/${id}`),
  updateIdentity: (id, patch) => req("PATCH", `/identities/${id}`, patch),
  putSettings: (patch) => req("PUT", "/settings", patch),

  // classification
  classify: (text) => req("POST", "/classify", { text }),
  reclassifySuggestions: () => req("GET", "/reclassify/suggestions"),
  reclassifyApply: (ids) => req("POST", "/reclassify/apply", { ids }),

  // AI
  aiReport: () => req("POST", "/ai/report", {}),

  // calendar
  accounts: () => req("GET", "/calendar/accounts"),
  updateAccount: (id, patch) => req("PATCH", `/calendar/accounts/${id}`, patch),
  syncPreview: () => req("POST", "/calendar/sync/preview", {}),
  syncRun: (dryRun) => req("POST", "/calendar/sync/run", { dryRun }),
  icsPreview: (ics, source) => req("POST", "/calendar/ics/preview", { ics, source }),
  icsApply: (ics, source, dryRun) => req("POST", "/calendar/ics/apply", { ics, source, dryRun }),

  // data
  reset: () => req("POST", "/data/reset", {}),
  sample: () => req("POST", "/data/sample", {}),
  restore: (backup) => req("POST", "/data/restore", backup),
  exportUrl: (fields) => `${BASE}/export${fields ? `?fields=${fields.join(",")}` : ""}`,
  backupUrl: () => `${BASE}/data/backup`,
};

export default api;
