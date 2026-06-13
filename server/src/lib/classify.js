/* ============================================================
   LocalTrack — 自动分类引擎（关键词命中 → 项目 + 标签 + 原因 + 可信度）
   与前端保持一致；服务端用于 /classify、智能分类预览、日历导入归类。
   ============================================================ */

export function classify(text, projects, tags) {
  const s = (text || "").toLowerCase();
  let project = null, projectReason = null;
  for (const p of projects) {
    const hit = (p.keywords || []).find((k) => s.includes(String(k).toLowerCase()));
    if (hit) { project = p.id; projectReason = hit; break; }
  }
  const tagsHit = [], tagReasons = [];
  for (const t of tags) {
    const hit = (t.keywords || []).find((k) => s.includes(String(k).toLowerCase()));
    if (hit) { tagsHit.push(t.id); tagReasons.push(hit); }
  }
  let confidence = 0;
  if (project) confidence += 0.62;
  if (tagsHit.length) confidence += (project ? 0.18 : 0.45) + Math.min(tagsHit.length - 1, 1) * 0.1;
  confidence = Math.min(0.97, confidence || 0.3);
  return { project, projectReason, tags: tagsHit, tagReasons, confidence };
}

// 记录分类状态：auto（自动）| manual（手动）| confirmed（已确认/已修正）
// 任何非手动来源（企业微信 / Gmail / Outlook / .ics 导入）默认视为“自动分类”。
export function cStatus(e) {
  return e.cstatus || (e.source === "manual" ? "manual" : "auto");
}

// 针对一条记录给出“可应用”的分类建议（仅自动来源、未经人工确认的记录）
export function classifySuggestion(e, projects, tags) {
  if (cStatus(e) !== "auto") return null;
  const c = classify(e.description, projects, tags);
  const newProject = c.project && c.project !== e.project ? c.project : null;
  const newTags = c.tags.filter((t) => !(e.tags || []).includes(t));
  if (!newProject && newTags.length === 0) return null;
  return { newProject, newTags, reason: c.projectReason || c.tagReasons[0], confidence: c.confidence, raw: c };
}
