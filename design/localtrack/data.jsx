/* ============================================================
   LocalTrack — 数据层
   一个研发负责人/架构师的真实一周。所有统计从 entries 实时计算，
   保证日历、目标、身份分析、统计页彼此一致。
   挂载到 window.LT
   ============================================================ */
(function () {
  const v = (n) => `var(--project-${n})`;

  // ---- 项目 ----
  const projects = [
    { id: "dev",     name: "核心交易系统", color: v(1),  keywords: ["开发", "联调", "重构", "订单", "交易"] },
    { id: "arch",    name: "平台架构",     color: v(9),  keywords: ["架构", "设计", "技术规划", "方案"] },
    { id: "meet",    name: "会议",         color: v(4),  keywords: ["会", "站会", "周会", "同步", "评审会"] },
    { id: "team",    name: "团队管理",     color: v(2),  keywords: ["1on1", "面试", "招聘", "绩效"] },
    { id: "learn",   name: "学习成长",     color: v(6),  keywords: ["学习", "课程", "阅读", "论文"] },
    { id: "product", name: "产品规划",     color: v(7),  keywords: ["需求", "路线图", "规划"] },
    { id: "misc",    name: "杂事",         color: v(14), keywords: ["杂事", "回复", "处理", "周报"] },
  ];

  // ---- 标签 ----
  const tags = [
    { id: "deep",    name: "深度工作", color: v(9),  keywords: ["重构", "设计", "开发"] },
    { id: "review",  name: "评审",     color: v(3),  keywords: ["review", "评审", "代码评审"] },
    { id: "comm",    name: "沟通",     color: v(1),  keywords: ["沟通", "同步", "对齐"] },
    { id: "urgent",  name: "紧急",     color: v(13), keywords: ["线上", "故障", "紧急"] },
    { id: "oneone",  name: "1on1",     color: v(2),  keywords: ["1on1"] },
    { id: "recruit", name: "招聘",     color: v(5),  keywords: ["面试", "招聘"] },
    { id: "trivial", name: "杂事",     color: v(14), keywords: ["杂事", "周报"] },
  ];

  // ---- 时间记录 ----
  // day: 0=周一 … 6=周日。start/end 为当天分钟数。source: manual | wecom | import
  let _id = 0;
  const E = (day, start, end, description, project, tagIds, source) =>
    ({ id: "e" + (++_id), day, start, end, description, project, tags: tagIds || [], source: source || "manual" });

  const entries = [
    // 周一
    E(0, 540, 570,  "每日站会",                "meet", ["comm"], "wecom"),
    E(0, 570, 690,  "核心交易系统 · 重构订单服务", "dev",  ["deep"]),
    E(0, 690, 720,  "处理消息与杂事",            "misc", ["trivial"]),
    E(0, 810, 900,  "架构评审 · 支付网关方案",    "arch", ["review", "deep"], "wecom"),
    E(0, 900, 960,  "1on1 · 张磊",              "team", ["oneone"]),
    E(0, 960, 1050, "核心交易系统 · 联调",        "dev",  ["deep"]),
    E(0, 1230, 1290,"学习 · 分布式事务课程",      "learn", []),
    // 周二
    E(1, 540, 570,  "每日站会",                "meet", ["comm"], "wecom"),
    E(1, 570, 660,  "平台架构 · 设计文档",        "arch", ["deep"]),
    E(1, 660, 720,  "需求评审会",               "meet", ["review"], "wecom"),
    E(1, 810, 870,  "招聘面试 · 高级后端",        "team", ["recruit"]),
    E(1, 870, 990,  "核心交易系统 · 开发",        "dev",  ["deep"]),
    E(1, 990, 1080, "跨团队沟通会",             "meet", ["comm"], "wecom"),
    // 周三
    E(2, 540, 570,  "每日站会",                "meet", ["comm"], "wecom"),
    E(2, 570, 630,  "代码评审",                "arch", ["review"]),
    E(2, 630, 720,  "核心交易系统 · 开发",        "dev",  ["deep"]),
    E(2, 810, 930,  "部门周会 · 项目同步",        "meet", ["comm"], "wecom"),
    E(2, 930, 990,  "处理线上问题",             "dev",  ["urgent"]),
    E(2, 990, 1020, "回复邮件与杂事",            "misc", ["trivial"]),
    // 周四
    E(3, 540, 570,  "每日站会",                "meet", ["comm"], "wecom"),
    E(3, 570, 690,  "平台架构 · 技术规划",        "arch", ["deep"]),
    E(3, 690, 720,  "沟通协调",                "misc", ["comm"]),
    E(3, 810, 900,  "面试 + 评估复盘",           "team", ["recruit"]),
    E(3, 900, 960,  "产品路线图会",             "meet", ["comm"], "wecom"),
    E(3, 960, 1050, "核心交易系统 · 开发",        "dev",  ["deep"]),
    // 周五
    E(4, 540, 570,  "每日站会",                "meet", ["comm"], "wecom"),
    E(4, 570, 660,  "架构评审 · 数据迁移",        "arch", ["review", "deep"], "wecom"),
    E(4, 660, 720,  "1on1 · 李雷",              "team", ["oneone"]),
    E(4, 810, 900,  "周报与杂事整理",            "misc", ["trivial"]),
    E(4, 900, 960,  "全员周会",                "meet", ["comm"], "wecom"),
    E(4, 960, 1020, "学习 · 系统设计阅读",        "learn", []),
    // 周六
    E(5, 600, 660,  "学习 · 论文阅读",           "learn", []),
    // 企业微信同步进来、尚未精确分类的事项（演示自动分类）
    E(3, 1050, 1110, "Sprint Review",            "meet", [], "wecom"),
    E(1, 1080, 1140, "重构支付清算模块",          "misc", [], "wecom"),
  ];

  // ---- 目标 ----（actual 由 entries 实时计算）
  const goals = [
    { id: "g_learn",  name: "每周学习投入",   period: "weekly",  kind: "min",   hours: 4,  enabled: true,  scope: { type: "project", id: "learn" }, trend: [3.0, 2.5, 3.5, 3.0] },
    { id: "g_meet",   name: "每周会议上限",   period: "weekly",  kind: "max",   hours: 8,  enabled: true,  scope: { type: "project", id: "meet" }, trend: [7.0, 9.5, 8.0, 8.5] },
    { id: "g_deep",   name: "每周深度工作",   period: "weekly",  kind: "min",   hours: 10, enabled: true,  scope: { type: "tag", id: "deep" }, trend: [9.5, 11.0, 10.5, 12.0] },
    { id: "g_focus",  name: "技术规划深度区间", period: "weekly", kind: "range", min: 3, max: 8, enabled: true,  scope: { type: "combo", all: [{ type: "project", id: "arch" }, { type: "tag", id: "deep" }] }, trend: [2.5, 4.0, 3.0, 3.5] },
    { id: "g_mentor", name: "导师角色投入",   period: "weekly",  kind: "min",   hours: 6,  enabled: true,  scope: { type: "identity", id: "mentor" }, trend: [5.0, 6.5, 5.5, 7.0] },
    { id: "g_misc",   name: "每周杂事上限",   period: "weekly",  kind: "max",   hours: 5,  enabled: false, scope: { type: "project", id: "misc" }, trend: [4.0, 3.0, 5.5, 3.5] },
    { id: "g_arch",   name: "每月技术规划",   period: "monthly", kind: "min",   hours: 8,  enabled: true,  scope: { type: "project", id: "arch" }, monthActual: 6, trend: [6.0, 7.5, 8.0, 9.5] },
  ];

  // ---- 身份与职责 ----
  // 职责映射到项目或标签，expected 为期望时间占比（%）
  const identities = [
    {
      id: "lead", name: "研发负责人", active: true,
      desc: "对团队产出与方向负责，平衡管理、规划与交付。",
      responsibilities: [
        { id: "r_team",  name: "团队管理", ref: { type: "project", id: "team" },   expected: 18 },
        { id: "r_plan",  name: "技术规划", ref: { type: "project", id: "arch" },   expected: 18 },
        { id: "r_comm",  name: "沟通协调", ref: { type: "tag", id: "comm" },       expected: 12 },
      ],
    },
    {
      id: "architect", name: "架构师", active: true,
      desc: "保证系统的技术质量与长期可演进性。",
      responsibilities: [
        { id: "r_plan2", name: "技术规划", ref: { type: "project", id: "arch" },   expected: 22 },
        { id: "r_code",  name: "代码开发", ref: { type: "project", id: "dev" },    expected: 20 },
        { id: "r_review",name: "评审指导", ref: { type: "tag", id: "review" },     expected: 12 },
      ],
    },
    {
      id: "mentor", name: "导师", active: true,
      desc: "帮助团队成员成长，做好评审与一对一。",
      responsibilities: [
        { id: "r_1on1",  name: "一对一",   ref: { type: "tag", id: "oneone" },     expected: 8 },
        { id: "r_rev2",  name: "评审指导", ref: { type: "tag", id: "review" },     expected: 8 },
      ],
    },
    {
      id: "learner", name: "学习者", active: true,
      desc: "保持技术敏锐度，持续学习与输入。",
      responsibilities: [
        { id: "r_learn", name: "学习成长", ref: { type: "project", id: "learn" },  expected: 12 },
      ],
    },
  ];

  // ============================================================
  //  辅助函数
  // ============================================================
  const dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const dayDates = ["6/8", "6/9", "6/10", "6/11", "6/12", "6/13", "6/14"];
  const projectById = (id) => projects.find((p) => p.id === id);
  const tagById = (id) => tags.find((t) => t.id === id);

  const entryMinutes = (e) => (e.end >= e.start ? e.end - e.start : (1440 - e.start) + e.end);
  const fmtClock = (min) => {
    const h = Math.floor(min / 60), m = min % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  };
  // 总时长展示： "Xh YYm" / "Ym"
  const fmtDur = (minutes) => {
    const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
    if (h && m) return h + "h " + m + "m";
    if (h) return h + "h";
    return m + "m";
  };
  const fmtHrs = (minutes) => (minutes / 60).toFixed(1) + "h";
  // 时钟样式 H:MM:SS（计时器/合计用）
  const fmtTimer = (minutes) => {
    const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
    return h + ":" + String(m).padStart(2, "0") + ":00";
  };

  // 某条记录是否匹配 scope（project / tag / identity / responsibility / combo）
  const entryMatchesScope = (e, scope) => {
    if (scope.type === "project") return e.project === scope.id;
    if (scope.type === "tag") return e.tags.includes(scope.id);
    if (scope.type === "identity") {
      const idn = identities.find((i) => i.id === scope.id);
      return idn ? idn.responsibilities.some((r) => entryMatchesScope(e, r.ref)) : false;
    }
    if (scope.type === "responsibility") {
      for (const idn of identities) {
        const r = idn.responsibilities.find((x) => x.id === scope.id);
        if (r) return entryMatchesScope(e, r.ref);
      }
      return false;
    }
    if (scope.type === "combo") return scope.all.every((s) => entryMatchesScope(e, s));
    return false;
  };

  // scope 的可读标签
  const scopeText = (scope) => {
    if (scope.type === "project") { const p = projectById(scope.id); return p ? p.name : scope.id; }
    if (scope.type === "tag") { const t = tagById(scope.id); return t ? "#" + t.name : scope.id; }
    if (scope.type === "identity") { const i = identities.find((x) => x.id === scope.id); return i ? "身份 · " + i.name : scope.id; }
    if (scope.type === "combo") return scope.all.map(scopeText).join(" ∩ ");
    return scope.id;
  };

  const totalMinutes = (list) => list.reduce((s, e) => s + entryMinutes(e), 0);

  // 按项目聚合（返回 [{project, minutes}] 降序）
  const byProject = (list) => {
    const map = {};
    list.forEach((e) => { map[e.project] = (map[e.project] || 0) + entryMinutes(e); });
    return projects
      .map((p) => ({ project: p, minutes: map[p.id] || 0 }))
      .filter((x) => x.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
  };
  // 按标签聚合
  const byTag = (list) => {
    const map = {};
    list.forEach((e) => e.tags.forEach((t) => { map[t] = (map[t] || 0) + entryMinutes(e); }));
    return tags
      .map((t) => ({ tag: t, minutes: map[t.id] || 0 }))
      .filter((x) => x.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
  };
  const byDay = (list) => dayNames.map((_, d) => totalMinutes(list.filter((e) => e.day === d)));
  const bySource = (list) => {
    const map = {};
    list.forEach((e) => { map[e.source] = (map[e.source] || 0) + entryMinutes(e); });
    return map;
  };

  // 目标进度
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

  // 身份职责匹配
  const responsibilityActual = (r, list) => {
    const total = totalMinutes(list) || 1;
    const minutes = totalMinutes(list.filter((e) => entryMatchesScope(e, r.ref)));
    return { minutes, ratio: (minutes / total) * 100 };
  };

  // ============================================================
  //  自动分类引擎（关键词命中 → 项目 + 标签 + 原因 + 可信度）
  // ============================================================
  const classify = (text) => {
    const s = (text || "").toLowerCase();
    let project = null, projectReason = null;
    for (const p of projects) {
      const hit = p.keywords.find((k) => s.includes(k.toLowerCase()));
      if (hit) { project = p.id; projectReason = hit; break; }
    }
    const tagsHit = [], tagReasons = [];
    for (const t of tags) {
      const hit = t.keywords.find((k) => s.includes(k.toLowerCase()));
      if (hit) { tagsHit.push(t.id); tagReasons.push(hit); }
    }
    let confidence = 0;
    if (project) confidence += 0.62;
    if (tagsHit.length) confidence += (project ? 0.18 : 0.45) + Math.min(tagsHit.length - 1, 1) * 0.1;
    confidence = Math.min(0.97, confidence || 0.3);
    return { project, projectReason, tags: tagsHit, tagReasons, confidence };
  };

  // 记录分类状态： auto（自动）| manual（手动）| confirmed（已确认/已修正）
  const cStatus = (e) => e.cstatus || (e.source === "wecom" ? "auto" : "manual");

  // 针对一条记录给出“可应用”的分类建议（仅自动来源、未经人工确认的记录）
  const classifySuggestion = (e) => {
    if (cStatus(e) !== "auto") return null;
    const c = classify(e.description);
    const newProject = c.project && c.project !== e.project ? c.project : null;
    const newTags = c.tags.filter((t) => !e.tags.includes(t));
    if (!newProject && newTags.length === 0) return null;
    return { newProject, newTags, reason: c.projectReason || c.tagReasons[0], confidence: c.confidence, raw: c };
  };

  // 多周趋势（最近 4 周，本周由实时数据填充）
  const trendWeeks = ["5/19", "5/26", "6/2", "本周"];
  const trendSeed = { total: [34, 39, 33], meet: [7, 9.5, 8], learn: [4, 3.5, 2.5] };

  window.LT = {
    projects, tags, entries, goals, identities,
    dayNames, dayDates,
    projectById, tagById,
    entryMinutes, fmtClock, fmtDur, fmtHrs, fmtTimer,
    entryMatchesScope, scopeText, totalMinutes, byProject, byTag, byDay, bySource,
    goalProgress, responsibilityActual,
    classify, cStatus, classifySuggestion,
    trendWeeks, trendSeed,
    // 展示区间（日历）
    dayStartMin: 7 * 60, dayEndMin: 22 * 60,
  };
})();
