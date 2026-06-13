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
  ];

  // ---- 目标 ----（actual 由 entries 实时计算）
  const goals = [
    { id: "g_learn",  name: "每周学习投入",   period: "weekly",  kind: "min", hours: 4,  scope: { type: "project", id: "learn" } },
    { id: "g_meet",   name: "每周会议上限",   period: "weekly",  kind: "max", hours: 8,  scope: { type: "project", id: "meet" } },
    { id: "g_deep",   name: "每周深度工作",   period: "weekly",  kind: "min", hours: 10, scope: { type: "tag", id: "deep" } },
    { id: "g_misc",   name: "每周杂事上限",   period: "weekly",  kind: "max", hours: 5,  scope: { type: "project", id: "misc" } },
    { id: "g_arch",   name: "每月技术规划",   period: "monthly", kind: "min", hours: 8,  scope: { type: "project", id: "arch" }, monthActual: 6 },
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

  const entryMinutes = (e) => e.end - e.start;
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

  // 某条记录是否匹配 scope（project / tag）
  const entryMatchesScope = (e, scope) => {
    if (scope.type === "project") return e.project === scope.id;
    if (scope.type === "tag") return e.tags.includes(scope.id);
    return false;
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
    let actual;
    if (g.period === "monthly") {
      actual = (g.monthActual || 0) * 60 + totalMinutes(list.filter((e) => entryMatchesScope(e, g.scope)));
    } else {
      actual = totalMinutes(list.filter((e) => entryMatchesScope(e, g.scope)));
    }
    const target = g.hours * 60;
    const ratio = target ? actual / target : 0;
    let status; // met | warn | over
    if (g.kind === "min") status = actual >= target ? "met" : (ratio >= 0.8 ? "warn" : "warn");
    else status = actual <= target ? "met" : "over";
    if (g.kind === "min" && actual >= target) status = "met";
    if (g.kind === "min" && actual < target) status = ratio >= 0.85 ? "warn" : "behind";
    return { actual, target, ratio, status };
  };

  // 身份职责匹配
  const responsibilityActual = (r, list) => {
    const total = totalMinutes(list) || 1;
    const minutes = totalMinutes(list.filter((e) => entryMatchesScope(e, r.ref)));
    return { minutes, ratio: (minutes / total) * 100 };
  };

  window.LT = {
    projects, tags, entries, goals, identities,
    dayNames, dayDates,
    projectById, tagById,
    entryMinutes, fmtClock, fmtDur, fmtHrs, fmtTimer,
    entryMatchesScope, totalMinutes, byProject, byTag, byDay, bySource,
    goalProgress, responsibilityActual,
    // 展示区间（日历）
    dayStartMin: 7 * 60, dayEndMin: 22 * 60,
  };
})();
