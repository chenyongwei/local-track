/* ============================================================
   LocalTrack — 本地 AI 周报生成器（确定性启发式分析）
   数据不离开设备：完全基于本地时间记录、项目、标签、目标、身份职责
   计算关键发现与行动建议。无需任何外部模型或网络。
   ============================================================ */
import {
  entryMinutes, totalMinutes, byProjectMinutes, byTagMinutes,
  goalProgress, entryMatchesScope,
} from "./domain.js";

const fmtDur = (minutes) => {
  const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
};
const hrs = (minutes) => +(minutes / 60).toFixed(1);

// 求占比最高的项目/标签
const topOf = (map, items) => {
  let best = null, bestMin = 0;
  for (const it of items) {
    const m = map[it.id] || 0;
    if (m > bestMin) { best = it; bestMin = m; }
  }
  return best ? { item: best, minutes: bestMin } : null;
};

export function generateReport({ entries, projects, tags, goals, identities, week }) {
  const total = totalMinutes(entries) || 0;
  const pMap = byProjectMinutes(entries);
  const tMap = byTagMinutes(entries);
  const pct = (min) => (total ? Math.round((min / total) * 100) : 0);

  const topProject = topOf(pMap, projects);
  const meetMin = projects.some((p) => p.id === "meet") ? (pMap.meet || 0) : 0;
  const learnMin = projects.some((p) => p.id === "learn") ? (pMap.learn || 0) : 0;
  const deepMin = tags.some((t) => t.id === "deep") ? (tMap.deep || 0) : 0;
  const meetPct = pct(meetMin), learnPct = pct(learnMin), deepPct = pct(deepMin);

  // ---- 目标评估 ----
  const activeGoals = (goals || []).filter((g) => g.enabled);
  const goalEvals = activeGoals.map((g) => ({ g, ...goalProgress(g, entries, identities) }));

  // ---- 关键发现 ----
  const findings = [];
  const SEV_RANK = { high: 0, warn: 1, ok: 2 };

  if (topProject && topProject.minutes > 0) {
    const share = pct(topProject.minutes);
    findings.push({
      sev: share > 35 ? "warn" : "ok",
      t: `${topProject.item.name}占比 ${share}%`,
      d: share > 35
        ? "是本周最大的时间去向，注意是否挤压了其它关键投入。"
        : "是本周主要的时间去向，分布相对均衡。",
    });
  }

  // 由目标推导发现（落后 / 超出 / 临近）
  for (const ev of goalEvals) {
    if (ev.status === "met") continue;
    const isMax = ev.g.kind === "max";
    const diff = ev.g.kind === "range"
      ? (ev.actual < ev.min ? ev.min - ev.actual : ev.actual - ev.max)
      : Math.abs(ev.actual - ev.target);
    let sev = "warn", d = "";
    if (ev.status === "behind") {
      sev = ev.ratio < 0.6 ? "high" : "warn";
      d = `仅完成 ${Math.round(ev.ratio * 100)}%，距目标还差 ${fmtDur(diff)}。`;
    } else if (ev.status === "over") {
      sev = "high";
      d = `已超出${isMax ? "上限" : "区间"} ${fmtDur(diff)}，建议主动收敛。`;
    } else if (ev.status === "warn") {
      sev = "warn";
      d = `临近目标（${Math.round(ev.ratio * 100)}%），再补 ${fmtDur(diff)} 即可达成。`;
    }
    findings.push({ sev, t: `“${ev.g.name}”${ev.status === "over" ? "超出" : "未达成"}`, d });
  }

  // 深度工作（若存在该标签）
  if (tags.some((t) => t.id === "deep")) {
    findings.push({
      sev: deepPct >= 28 ? "ok" : "warn",
      t: `深度工作${deepPct >= 28 ? "充足" : "偏少"}`,
      d: `带“深度工作”标签的投入占 ${deepPct}%，理想区间约 30–35%。`,
    });
  }

  findings.sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev]);
  const topFindings = findings.slice(0, 4);

  // ---- 行动建议 ----
  const actions = [];
  for (const ev of goalEvals) {
    if (ev.status === "behind") {
      const shortH = Math.max(0.5, +((ev.target - ev.actual) / 60).toFixed(1));
      actions.push(`为“${ev.g.name}”每周预留固定时段，补足约 ${shortH}h 的缺口。`);
    } else if (ev.status === "over" && ev.g.kind === "max") {
      const overH = +((ev.actual - ev.target) / 60).toFixed(1);
      actions.push(`收敛“${ev.g.name}”：合并或异步化部分事项，目标释放约 ${overH}h。`);
    }
  }
  if (deepPct < 28 && tags.some((t) => t.id === "deep")) {
    actions.push("每周锁定两段“无会深度工作”时段，保护整块专注时间。");
  }
  if (meetPct > 22 && projects.some((p) => p.id === "meet")) {
    actions.push("把状态同步类会议改为异步周报，给规划与交付让出空间。");
  }
  if (actions.length === 0) {
    actions.push("当前投入与目标基本匹配，保持节奏并持续观察趋势即可。");
  }
  const topActions = actions.slice(0, 4);

  // ---- 摘要（分段，便于前端按关键词加粗）----
  const S = [];
  S.push({ t: "本周共投入 " });
  S.push({ t: fmtDur(total), b: true });
  S.push({ t: "，时间主要流向" });
  S.push({ t: topProject ? topProject.item.name : "各项工作", b: true });
  const behindCount = goalEvals.filter((e) => e.status === "behind").length;
  const overCount = goalEvals.filter((e) => e.status === "over").length;
  if (behindCount || overCount) {
    S.push({ t: "。其中 " });
    if (behindCount) S.push({ t: `${behindCount} 项目标未达成`, b: true });
    if (behindCount && overCount) S.push({ t: "、" });
    if (overCount) S.push({ t: `${overCount} 项超出预算`, b: true });
    S.push({ t: "，建议优先保护被挤压的关键投入。" });
  } else {
    S.push({ t: "，各项目标均在合理区间，整体节奏平稳。" });
  }

  return {
    range: "6月8日 – 14日",
    entriesCount: entries.length,
    totalMinutes: total,
    totalHours: hrs(total),
    distribution: {
      meetPct, learnPct, deepPct,
      topProject: topProject ? { id: topProject.item.id, name: topProject.item.name, pct: pct(topProject.minutes) } : null,
    },
    summary: S,
    findings: topFindings,
    actions: topActions,
    generatedAt: Date.now(),
    engine: "local-heuristic",
  };
}

export { fmtDur };
