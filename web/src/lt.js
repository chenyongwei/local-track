/* ============================================================
   LocalTrack — 客户端领域层（镜像设计稿 window.LT 的 API）
   数据（projects / tags / identities / goals / week）由后端 bootstrap
   注入，setLTData 更新；所有统计为纯函数，随 entries 实时计算。
   ============================================================ */

// 模块级数据容器；由 DataProvider 注入
const D = {
  projects: [],
  tags: [],
  identities: [],
  goals: [],
  dayNames: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  dayDates: ["6/8", "6/9", "6/10", "6/11", "6/12", "6/13", "6/14"],
  trendWeeks: ["5/19", "5/26", "6/2", "本周"],
  trendSeed: { total: [34, 39, 33], meet: [7, 9.5, 8], learn: [4, 3.5, 2.5] },
  dayStartMin: 7 * 60,
  dayEndMin: 22 * 60,
};

export function setLTData(partial) {
  if (!partial) return;
  if (partial.projects) D.projects = partial.projects;
  if (partial.tags) D.tags = partial.tags;
  if (partial.identities) D.identities = partial.identities;
  if (partial.goals) D.goals = partial.goals;
  if (partial.week) {
    const w = partial.week;
    if (w.dayNames) D.dayNames = w.dayNames;
    if (w.dayDates) D.dayDates = w.dayDates;
    if (w.trendWeeks) D.trendWeeks = w.trendWeeks;
    if (w.trendSeed) D.trendSeed = w.trendSeed;
    if (w.dayStartMin != null) D.dayStartMin = w.dayStartMin;
    if (w.dayEndMin != null) D.dayEndMin = w.dayEndMin;
  }
}

// ---- 纯格式化 ----
const entryMinutes = (e) => (e.end >= e.start ? e.end - e.start : (1440 - e.start) + e.end);
const fmtClock = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
};
const fmtDur = (minutes) => {
  const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
  if (h && m) return h + "h " + m + "m";
  if (h) return h + "h";
  return m + "m";
};
const fmtHrs = (minutes) => (minutes / 60).toFixed(1) + "h";
const fmtTimer = (minutes) => {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return h + ":" + String(m).padStart(2, "0") + ":00";
};

const projectById = (id) => D.projects.find((p) => p.id === id);
const tagById = (id) => D.tags.find((t) => t.id === id);

const entryMatchesScope = (e, scope) => {
  if (!scope) return false;
  if (scope.type === "project") return e.project === scope.id;
  if (scope.type === "tag") return (e.tags || []).includes(scope.id);
  if (scope.type === "identity") {
    const idn = D.identities.find((i) => i.id === scope.id);
    return idn ? idn.responsibilities.some((r) => entryMatchesScope(e, r.ref)) : false;
  }
  if (scope.type === "responsibility") {
    for (const idn of D.identities) {
      const r = idn.responsibilities.find((x) => x.id === scope.id);
      if (r) return entryMatchesScope(e, r.ref);
    }
    return false;
  }
  if (scope.type === "combo") return scope.all.every((s) => entryMatchesScope(e, s));
  return false;
};

const scopeText = (scope) => {
  if (scope.type === "project") { const p = projectById(scope.id); return p ? p.name : scope.id; }
  if (scope.type === "tag") { const t = tagById(scope.id); return t ? "#" + t.name : scope.id; }
  if (scope.type === "identity") { const i = D.identities.find((x) => x.id === scope.id); return i ? "身份 · " + i.name : scope.id; }
  if (scope.type === "combo") return scope.all.map(scopeText).join(" ∩ ");
  return scope.id;
};

const totalMinutes = (list) => list.reduce((s, e) => s + entryMinutes(e), 0);

const byProject = (list) => {
  const map = {};
  list.forEach((e) => { map[e.project] = (map[e.project] || 0) + entryMinutes(e); });
  return D.projects
    .map((p) => ({ project: p, minutes: map[p.id] || 0 }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
};
const byTag = (list) => {
  const map = {};
  list.forEach((e) => (e.tags || []).forEach((t) => { map[t] = (map[t] || 0) + entryMinutes(e); }));
  return D.tags
    .map((t) => ({ tag: t, minutes: map[t.id] || 0 }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
};
const byDay = (list) => D.dayNames.map((_, d) => totalMinutes(list.filter((e) => e.day === d)));
const bySource = (list) => {
  const map = {};
  list.forEach((e) => { map[e.source] = (map[e.source] || 0) + entryMinutes(e); });
  return map;
};

const goalProgress = (g, list) => {
  let actual = totalMinutes(list.filter((e) => entryMatchesScope(e, g.scope)));
  if (g.period === "monthly") actual += (g.monthActual || 0) * 60;
  if (g.kind === "range") {
    const min = g.min * 60, max = g.max * 60;
    const ratio = max ? actual / max : 0;
    let status = "met";
    if (actual < min) status = "behind";
    else if (actual > max) status = "over";
    return { actual, target: max, min, max, ratio, status };
  }
  const target = g.hours * 60;
  const ratio = target ? actual / target : 0;
  let status;
  if (g.kind === "min") status = actual >= target ? "met" : (ratio >= 0.85 ? "warn" : "behind");
  else status = actual <= target ? "met" : "over";
  return { actual, target, ratio, status };
};

const responsibilityActual = (r, list) => {
  const total = totalMinutes(list) || 1;
  const minutes = totalMinutes(list.filter((e) => entryMatchesScope(e, r.ref)));
  return { minutes, ratio: (minutes / total) * 100 };
};

// ---- 自动分类（与后端一致，用于编辑器即时提示 / 预览）----
const classify = (text) => {
  const s = (text || "").toLowerCase();
  let project = null, projectReason = null;
  for (const p of D.projects) {
    const hit = (p.keywords || []).find((k) => s.includes(String(k).toLowerCase()));
    if (hit) { project = p.id; projectReason = hit; break; }
  }
  const tagsHit = [], tagReasons = [];
  for (const t of D.tags) {
    const hit = (t.keywords || []).find((k) => s.includes(String(k).toLowerCase()));
    if (hit) { tagsHit.push(t.id); tagReasons.push(hit); }
  }
  let confidence = 0;
  if (project) confidence += 0.62;
  if (tagsHit.length) confidence += (project ? 0.18 : 0.45) + Math.min(tagsHit.length - 1, 1) * 0.1;
  confidence = Math.min(0.97, confidence || 0.3);
  return { project, projectReason, tags: tagsHit, tagReasons, confidence };
};
const cStatus = (e) => e.cstatus || (e.source === "manual" ? "manual" : "auto");
const classifySuggestion = (e) => {
  if (cStatus(e) !== "auto") return null;
  const c = classify(e.description);
  const newProject = c.project && c.project !== e.project ? c.project : null;
  const newTags = c.tags.filter((t) => !(e.tags || []).includes(t));
  if (!newProject && newTags.length === 0) return null;
  return { newProject, newTags, reason: c.projectReason || c.tagReasons[0], confidence: c.confidence, raw: c };
};

// 与设计稿 window.LT 同形的对象（getter 暴露动态数据）
export const LT = {
  get projects() { return D.projects; },
  get tags() { return D.tags; },
  get identities() { return D.identities; },
  get goals() { return D.goals; },
  get dayNames() { return D.dayNames; },
  get dayDates() { return D.dayDates; },
  get trendWeeks() { return D.trendWeeks; },
  get trendSeed() { return D.trendSeed; },
  get dayStartMin() { return D.dayStartMin; },
  get dayEndMin() { return D.dayEndMin; },
  projectById, tagById,
  entryMinutes, fmtClock, fmtDur, fmtHrs, fmtTimer,
  entryMatchesScope, scopeText, totalMinutes, byProject, byTag, byDay, bySource,
  goalProgress, responsibilityActual,
  classify, cStatus, classifySuggestion,
};

export default LT;
