/* ============================================================
   LocalTrack — 纯领域计算（与前端 lt.js 保持一致）
   时长、范围匹配、聚合、目标进度、身份职责。
   ============================================================ */

export const entryMinutes = (e) => (e.end >= e.start ? e.end - e.start : (1440 - e.start) + e.end);
export const totalMinutes = (list) => list.reduce((s, e) => s + entryMinutes(e), 0);

export function entryMatchesScope(e, scope, identities = []) {
  if (!scope) return false;
  if (scope.type === "project") return e.project === scope.id;
  if (scope.type === "tag") return (e.tags || []).includes(scope.id);
  if (scope.type === "identity") {
    const idn = identities.find((i) => i.id === scope.id);
    return idn ? idn.responsibilities.some((r) => entryMatchesScope(e, r.ref, identities)) : false;
  }
  if (scope.type === "responsibility") {
    for (const idn of identities) {
      const r = idn.responsibilities.find((x) => x.id === scope.id);
      if (r) return entryMatchesScope(e, r.ref, identities);
    }
    return false;
  }
  if (scope.type === "combo") return scope.all.every((s) => entryMatchesScope(e, s, identities));
  return false;
}

// 按项目聚合 -> map { projectId: minutes }
export function byProjectMinutes(list) {
  const map = {};
  list.forEach((e) => { map[e.project] = (map[e.project] || 0) + entryMinutes(e); });
  return map;
}
// 按标签聚合 -> map { tagId: minutes }
export function byTagMinutes(list) {
  const map = {};
  list.forEach((e) => (e.tags || []).forEach((t) => { map[t] = (map[t] || 0) + entryMinutes(e); }));
  return map;
}

export function goalProgress(g, list, identities = []) {
  let actual = totalMinutes(list.filter((e) => entryMatchesScope(e, g.scope, identities)));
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
}

export function responsibilityActual(r, list, identities = []) {
  const total = totalMinutes(list) || 1;
  const minutes = totalMinutes(list.filter((e) => entryMatchesScope(e, r.ref, identities)));
  return { minutes, ratio: (minutes / total) * 100 };
}
