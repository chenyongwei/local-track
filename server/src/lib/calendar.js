/* ============================================================
   LocalTrack — 日历同步引擎
   把“候选事件”（来自示例提供方或 .ics 导入）与本地记录做 diff，
   产出 新增/更新/无变化/冲突 四类，并支持 dry-run 与冲突策略。
   纯函数：DB 写入由路由层负责。
   ============================================================ */
import { classify, cStatus } from "./classify.js";

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, "").replace(/[·:：]/g, "");
const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const similar = (a, b) => {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
};

/**
 * 为本地记录寻找匹配的候选项目标（先按 uid，再按 同一天 + 时间重叠 + 标题相近）。
 */
function findMatch(cand, entries) {
  if (cand.uid) {
    const byUid = entries.find((e) => e.uid && e.uid === cand.uid);
    if (byUid) return byUid;
  }
  return entries.find((e) => e.day === cand.day && overlaps(e, cand) && similar(e.description, cand.title)) || null;
}

/**
 * diff：candidates -> [{ candidate, match, status, note }]
 * status ∈ new | update | matched | conflict
 * strategy ∈ keep（保留本地修改）| remote（以远端为准）| ask（每次询问）
 */
export function diffCandidates(candidates, entries, strategy = "keep") {
  return candidates.map((cand) => {
    const match = findMatch(cand, entries);
    if (!match) return { candidate: cand, match: null, status: "new", note: cand.note || null };
    const sameTime = match.start === cand.start && match.end === cand.end && match.day === cand.day;
    if (sameTime) return { candidate: cand, match, status: "matched", note: null };
    // 时间不一致：本地是否被人工修改过？
    const locallyEdited = cStatus(match) !== "auto";
    if (locallyEdited && strategy === "keep") {
      return { candidate: cand, match, status: "conflict", note: cand.note || "本地已手动修改，与远端冲突" };
    }
    return { candidate: cand, match, status: "update", note: cand.note || null };
  });
}

export function summarize(diff) {
  const count = (s) => diff.filter((d) => d.status === s).length;
  return { new: count("new"), update: count("update"), matched: count("matched"), conflict: count("conflict") };
}

/**
 * 把一个候选事件转换成新的本地记录对象（用于 apply 新增）。
 * autoClassify 时按关键词归类项目与标签。
 */
export function candidateToEntry(cand, { source, autoClassify, projects, tags }) {
  // 仅允许引用该账户实际存在的项目/标签，避免脏数据
  const validP = (id) => id && projects.some((p) => p.id === id);
  let project = validP(cand.project) ? cand.project : null;
  let tagIds = [];
  if (autoClassify) {
    const c = classify(cand.title, projects, tags);
    if (!project) project = validP(c.project) ? c.project : null;
    tagIds = c.tags.filter((t) => tags.some((x) => x.id === t));
  }
  if (!project) project = (projects[0] && projects[0].id) || null;
  return {
    id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    day: cand.day,
    start: cand.start,
    end: cand.end,
    description: cand.title,
    project,
    tags: tagIds,
    source: source || "import",
    cstatus: null,
    cross: cand.end < cand.start ? 1 : 0,
    uid: cand.uid || null,
  };
}
