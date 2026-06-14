/* ============================================================
   LocalTrack — 初始演示数据（一个研发负责人/架构师的真实一周）
   从设计稿 data.jsx / settings.jsx 1:1 迁移而来。
   所有统计由 entries 实时计算，保证各页一致。
   ============================================================ */

// 项目色取自设计系统 --project-N 调色板
const PJ = [
  null,
  "#0B83D9", "#9E5BD9", "#D94182", "#E36A00", "#BF7000", "#2DA608", "#06A893",
  "#C9806B", "#465BB3", "#990099", "#C7AF14", "#566614", "#D92B2B", "#525266",
];

export const projects = [
  { id: "dev",     name: "核心交易系统", color: PJ[1],  keywords: ["开发", "联调", "重构", "订单", "交易"], archived: 0, position: 0 },
  { id: "arch",    name: "平台架构",     color: PJ[9],  keywords: ["架构", "设计", "技术规划", "方案"],      archived: 0, position: 1 },
  { id: "meet",    name: "会议",         color: PJ[4],  keywords: ["会", "站会", "周会", "同步", "评审会"],   archived: 0, position: 2 },
  { id: "team",    name: "团队管理",     color: PJ[2],  keywords: ["1on1", "面试", "招聘", "绩效"],          archived: 0, position: 3 },
  { id: "learn",   name: "学习成长",     color: PJ[6],  keywords: ["学习", "课程", "阅读", "论文"],          archived: 0, position: 4 },
  { id: "product", name: "产品规划",     color: PJ[7],  keywords: ["需求", "路线图", "规划"],                archived: 0, position: 5 },
  { id: "misc",    name: "杂事",         color: PJ[14], keywords: ["杂事", "回复", "处理", "周报"],          archived: 0, position: 6 },
];

export const tags = [
  { id: "deep",    name: "深度工作", color: PJ[9],  keywords: ["重构", "设计", "开发"],   position: 0 },
  { id: "review",  name: "评审",     color: PJ[3],  keywords: ["review", "评审", "代码评审"], position: 1 },
  { id: "comm",    name: "沟通",     color: PJ[1],  keywords: ["沟通", "同步", "对齐"],   position: 2 },
  { id: "urgent",  name: "紧急",     color: PJ[13], keywords: ["线上", "故障", "紧急"],   position: 3 },
  { id: "oneone",  name: "1on1",     color: PJ[2],  keywords: ["1on1"],                 position: 4 },
  { id: "recruit", name: "招聘",     color: PJ[5],  keywords: ["面试", "招聘"],          position: 5 },
  { id: "trivial", name: "杂事",     color: PJ[14], keywords: ["杂事", "周报"],          position: 6 },
];

// day: 0=周一 … 6=周日；start/end 为当天分钟数；source: manual | wecom | import
let _id = 0;
const E = (day, start, end, description, project, tagIds, source) => ({
  id: "e" + (++_id),
  day, start, end, description,
  project,
  tags: tagIds || [],
  source: source || "manual",
  cstatus: null,
  cross: 0,
});

export const entries = [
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

export const goals = [
  { id: "g_learn",  name: "每周学习投入",     period: "weekly",  kind: "min",   hours: 4,  min: null, max: null, enabled: 1, scope: { type: "project", id: "learn" }, monthActual: null, trend: [3.0, 2.5, 3.5, 3.0], position: 0 },
  { id: "g_meet",   name: "每周会议上限",     period: "weekly",  kind: "max",   hours: 8,  min: null, max: null, enabled: 1, scope: { type: "project", id: "meet" },  monthActual: null, trend: [7.0, 9.5, 8.0, 8.5], position: 1 },
  { id: "g_deep",   name: "每周深度工作",     period: "weekly",  kind: "min",   hours: 10, min: null, max: null, enabled: 1, scope: { type: "tag", id: "deep" },     monthActual: null, trend: [9.5, 11.0, 10.5, 12.0], position: 2 },
  { id: "g_focus",  name: "技术规划深度区间", period: "weekly",  kind: "range", hours: null, min: 3, max: 8,    enabled: 1, scope: { type: "combo", all: [{ type: "project", id: "arch" }, { type: "tag", id: "deep" }] }, monthActual: null, trend: [2.5, 4.0, 3.0, 3.5], position: 3 },
  { id: "g_mentor", name: "导师角色投入",     period: "weekly",  kind: "min",   hours: 6,  min: null, max: null, enabled: 1, scope: { type: "identity", id: "mentor" }, monthActual: null, trend: [5.0, 6.5, 5.5, 7.0], position: 4 },
  { id: "g_misc",   name: "每周杂事上限",     period: "weekly",  kind: "max",   hours: 5,  min: null, max: null, enabled: 0, scope: { type: "project", id: "misc" },  monthActual: null, trend: [4.0, 3.0, 5.5, 3.5], position: 5 },
  { id: "g_arch",   name: "每月技术规划",     period: "monthly", kind: "min",   hours: 8,  min: null, max: null, enabled: 1, scope: { type: "project", id: "arch" },  monthActual: 6,   trend: [6.0, 7.5, 8.0, 9.5], position: 6 },
];

export const identities = [
  {
    id: "lead", name: "研发负责人", active: 1,
    desc: "对团队产出与方向负责，平衡管理、规划与交付。",
    responsibilities: [
      { id: "r_team", name: "团队管理", ref: { type: "project", id: "team" }, expected: 18 },
      { id: "r_plan", name: "技术规划", ref: { type: "project", id: "arch" }, expected: 18 },
      { id: "r_comm", name: "沟通协调", ref: { type: "tag", id: "comm" },     expected: 12 },
    ],
    position: 0,
  },
  {
    id: "architect", name: "架构师", active: 1,
    desc: "保证系统的技术质量与长期可演进性。",
    responsibilities: [
      { id: "r_plan2",  name: "技术规划", ref: { type: "project", id: "arch" }, expected: 22 },
      { id: "r_code",   name: "代码开发", ref: { type: "project", id: "dev" },  expected: 20 },
      { id: "r_review", name: "评审指导", ref: { type: "tag", id: "review" },   expected: 12 },
    ],
    position: 1,
  },
  {
    id: "mentor", name: "导师", active: 1,
    desc: "帮助团队成员成长，做好评审与一对一。",
    responsibilities: [
      { id: "r_1on1", name: "一对一",   ref: { type: "tag", id: "oneone" }, expected: 8 },
      { id: "r_rev2", name: "评审指导", ref: { type: "tag", id: "review" }, expected: 8 },
    ],
    position: 2,
  },
  {
    id: "learner", name: "学习者", active: 1,
    desc: "保持技术敏锐度，持续学习与输入。",
    responsibilities: [
      { id: "r_learn", name: "学习成长", ref: { type: "project", id: "learn" }, expected: 12 },
    ],
    position: 3,
  },
];

// 日历来源账号（多日历同步）
export const calendarAccounts = [
  { id: "wecom",   name: "企业微信",          kind: "CalDAV",          color: "#07C160", glyph: "企", account: "chen.yz@company.com", last: "今天 09:12", connected: 1, enabled: 1, position: 0 },
  { id: "gmail",   name: "Gmail 日历",        kind: "Google Calendar", color: "#EA4335", glyph: "G",  account: "chen.yz@gmail.com",   last: "今天 08:50", connected: 1, enabled: 1, position: 1 },
  { id: "outlook", name: "Outlook / Hotmail", kind: "Microsoft 365",   color: "#0F6CBD", glyph: "O",  account: "chen.yz@hotmail.com", last: null,         connected: 0, enabled: 0, position: 2 },
];

// 示例提供方事件流（模拟日历连接器返回的最近 14 天日程）
// 真实 .ics 导入走同一套 diff/apply 引擎；此处为已连接演示账号提供可重复的样本。
export const sampleFeed = [
  { uid: "smp-1", title: "每日站会",           source: "wecom",   day: 0, start: 540,  end: 570,  status: "matched",  project: "meet",  note: null },
  { uid: "smp-2", title: "架构评审 · 数据迁移", source: "wecom",   day: 4, start: 570,  end: 660,  status: "new",      project: "arch",  note: null },
  { uid: "smp-3", title: "跨团队沟通会",         source: "wecom",   day: 1, start: 990,  end: 1050, status: "update",   project: "meet",  note: "时间由 17:00 调整为 16:30" },
  { uid: "smp-4", title: "客户对齐会",           source: "wecom",   day: 2, start: 840,  end: 900,  status: "conflict", project: "meet",  note: "本地已手动修改，与远端冲突" },
  { uid: "smp-5", title: "系统设计读书会",       source: "gmail",   day: 3, start: 1200, end: 1290, status: "new",      project: "learn", note: null },
  { uid: "smp-6", title: "产品评审 Sync",        source: "gmail",   day: 1, start: 660,  end: 720,  status: "matched",  project: "meet",  note: null },
  { uid: "smp-7", title: "团队午餐",             source: "outlook", day: 4, start: 720,  end: 780,  status: "new",      project: "misc",  note: null },
  { uid: "smp-8", title: "1:1 · 直属上级",       source: "outlook", day: 2, start: 1020, end: 1050, status: "new",      project: "team",  note: null },
];

// 应用设置（镜像设计稿设置页 + Tweaks 外观）
export const settings = {
  workStart: 420,        // 07:00（分钟）
  workEnd: 1320,         // 22:00
  weekStart: "mon",
  defaultDuration: 60,
  defaultView: 5,
  sync: { rangeDays: 14, conflictStrategy: "keep", autoClassify: true, dryRun: true },
  ai: { enabled: true, model: "local", keepReports: true },
  appearance: { accent: "#E57CD8", sidebar: "深色", density: "舒适" },
  storagePath: "~/LocalTrack/track.db",
};

// 演示周的日期标签（与设计稿一致：6/8 周一 … 6/14 周日）
export const week = {
  dayNames: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  dayDates: ["6/8", "6/9", "6/10", "6/11", "6/12", "6/13", "6/14"],
  isoDates: ["2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12", "2026-06-13", "2026-06-14"],
  today: 2, // 周三
  trendWeeks: ["5/19", "5/26", "6/2", "本周"],
  trendSeed: { total: [34, 39, 33], meet: [7, 9.5, 8], learn: [4, 3.5, 2.5] },
};

// ============================================================
//  新账户的初始内容（通用空白工作区，非演示人设）
//  以及“创建样例数据”按钮使用的明显带【样例】标记的模板。
// ============================================================

// 新账户默认的通用项目（仅作分类脚手架，无任何时间记录）
export const starterProjects = [
  { id: "work",     name: "工作", color: PJ[1], keywords: ["工作", "项目", "开发", "需求", "联调"], archived: 0, position: 0 },
  { id: "meeting",  name: "会议", color: PJ[4], keywords: ["会", "会议", "同步", "评审", "周会"],   archived: 0, position: 1 },
  { id: "study",    name: "学习", color: PJ[6], keywords: ["学习", "阅读", "课程", "分享"],         archived: 0, position: 2 },
  { id: "personal", name: "个人", color: PJ[2], keywords: ["个人", "杂事", "复盘", "总结"],         archived: 0, position: 3 },
  { id: "health",   name: "健康", color: PJ[7], keywords: ["运动", "健身", "锻炼", "午休"],         archived: 0, position: 4 },
];

export const starterTags = [
  { id: "deep",   name: "深度工作", color: PJ[9],  keywords: ["开发", "设计", "深度"], position: 0 },
  { id: "comm",   name: "沟通",     color: PJ[1],  keywords: ["沟通", "同步", "对齐"], position: 1 },
  { id: "urgent", name: "紧急",     color: PJ[13], keywords: ["紧急", "故障", "线上"], position: 2 },
  { id: "review", name: "复盘",     color: PJ[3],  keywords: ["复盘", "总结", "评审"], position: 3 },
];

// 新账户默认的日历来源（均未连接，无人设邮箱）
export const starterAccounts = [
  { id: "wecom",   name: "企业微信",          kind: "CalDAV",          color: "#07C160", glyph: "企", account: null, last: null, connected: 0, enabled: 0, position: 0 },
  { id: "gmail",   name: "Gmail 日历",        kind: "Google Calendar", color: "#EA4335", glyph: "G",  account: null, last: null, connected: 0, enabled: 0, position: 1 },
  { id: "outlook", name: "Outlook / Hotmail", kind: "Microsoft 365",   color: "#0F6CBD", glyph: "O",  account: null, last: null, connected: 0, enabled: 0, position: 2 },
];

// “创建样例数据”模板 —— 描述统一以【样例】开头，让用户一眼识别为样例
export const sampleEntryTemplates = [
  { day: 0, start: 540, end: 570,   description: "【样例】晨会同步",       project: "meeting",  tags: ["comm"] },
  { day: 0, start: 600, end: 720,   description: "【样例】需求开发",       project: "work",     tags: ["deep"] },
  { day: 0, start: 840, end: 900,   description: "【样例】午后阅读",       project: "study",    tags: [] },
  { day: 1, start: 570, end: 690,   description: "【样例】功能联调",       project: "work",     tags: ["deep"] },
  { day: 1, start: 900, end: 960,   description: "【样例】周会",           project: "meeting",  tags: ["comm"] },
  { day: 2, start: 600, end: 690,   description: "【样例】方案设计",       project: "work",     tags: ["deep"] },
  { day: 2, start: 1230, end: 1290, description: "【样例】健身",           project: "health",   tags: [] },
  { day: 3, start: 810, end: 900,   description: "【样例】线上问题复盘",   project: "work",     tags: ["urgent", "review"] },
  { day: 4, start: 570, end: 660,   description: "【样例】技术分享",       project: "study",    tags: [] },
  { day: 4, start: 900, end: 960,   description: "【样例】周复盘",         project: "personal", tags: ["review"] },
];

export const sampleGoalTemplates = [
  { name: "【样例】每周学习投入", period: "weekly", kind: "min", hours: 3, min: null, max: null, scope: { type: "project", id: "study" },   trend: [0, 0, 0] },
  { name: "【样例】每周会议上限", period: "weekly", kind: "max", hours: 6, min: null, max: null, scope: { type: "project", id: "meeting" }, trend: [0, 0, 0] },
];

export const sampleIdentityTemplates = [
  {
    name: "【样例】学习者", active: 1, desc: "（样例身份）保持学习节奏，持续输入。",
    responsibilities: [{ id: "rs_learn", name: "学习投入", ref: { type: "project", id: "study" }, expected: 15 }],
  },
];

export default {
  projects, tags, entries, goals, identities, calendarAccounts, sampleFeed, settings, week,
  starterProjects, starterTags, starterAccounts, sampleEntryTemplates, sampleGoalTemplates, sampleIdentityTemplates,
};
