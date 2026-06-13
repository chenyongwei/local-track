/* LocalTrack — 统计分析页（项目/标签分布 + 每日趋势 + AI 周报） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { ProjectDot, Dialog, Button } = window.TogglTrackDesignSystem_348856;

  // ---- 甜甜圈 ----
  function Donut({ data, total }) {
    const R = 62, C = 2 * Math.PI * R;
    let acc = 0;
    return (
      React.createElement("div", { className: "lt-donut" },
        React.createElement("svg", { width: 160, height: 160, viewBox: "0 0 160 160" },
          React.createElement("circle", { cx: 80, cy: 80, r: R, fill: "none", stroke: "var(--surface-subtle)", strokeWidth: 20 }),
          data.map((d, i) => {
            const frac = d.minutes / total;
            const dash = frac * C;
            const el = React.createElement("circle", {
              key: i, cx: 80, cy: 80, r: R, fill: "none", stroke: d.project.color, strokeWidth: 20,
              strokeDasharray: `${dash} ${C - dash}`, strokeDashoffset: -acc,
              transform: "rotate(-90 80 80)", strokeLinecap: "butt",
            });
            acc += dash;
            return el;
          })
        ),
        React.createElement("div", { className: "lt-donut__center" },
          React.createElement("span", { className: "lt-donut__v" }, LT.fmtHrs(total)),
          React.createElement("span", { className: "lt-donut__l" }, "本周投入"))
      )
    );
  }

  // ---- 每日堆叠柱 ----
  function DailyBars({ entries }) {
    const dayTotals = LT.byDay(entries);
    const max = Math.max(...dayTotals, 60);
    return (
      React.createElement("div", { className: "lt-bars" },
        LT.dayNames.map((name, d) => {
          const dayEntries = entries.filter((e) => e.day === d);
          const segs = LT.byProject(dayEntries);
          const tot = LT.totalMinutes(dayEntries);
          return React.createElement("div", { key: d, className: "lt-bars__col" },
            React.createElement("div", { className: "lt-bars__stack", style: { height: "150px" } },
              React.createElement("div", { className: "lt-bars__track", style: { height: (tot / max * 100) + "%" } },
                segs.map((s, i) =>
                  React.createElement("div", {
                    key: i, className: "lt-bars__seg",
                    style: { height: (s.minutes / tot * 100) + "%", background: s.project.color },
                    title: s.project.name + " " + LT.fmtDur(s.minutes),
                  })))),
            React.createElement("div", { className: "lt-bars__val" }, tot ? (tot / 60).toFixed(1) : "—"),
            React.createElement("div", { className: "lt-bars__lbl" }, name.replace("周", "")));
        })
      )
    );
  }

  function AIReport({ entries }) {
    const [local, setLocal] = useState(true);
    const total = LT.totalMinutes(entries);
    const pct = (id, type) => {
      const m = LT.totalMinutes(entries.filter((e) => type === "p" ? e.project === id : e.tags.includes(id)));
      return Math.round(m / total * 100);
    };
    const meet = pct("meet", "p"), learn = pct("learn", "p"), deep = pct("deep", "t");

    const findings = [
      { sev: "warn", t: `会议占比 ${meet}%`, d: "是本周最大的时间去向，其中多为例会与同步。" },
      { sev: "high", t: `学习仅 ${learn}%`, d: "未达成“每周 4 小时”目标，连续两周走低。" },
      { sev: "ok", t: `深度工作 ${deep}%`, d: "集中在周一、周四上午，节奏稳定。" },
    ];
    const actions = [
      "下周一、周四 09:30–11:30 预留为“无会深度工作”时段。",
      "把两场状态同步会合并为一场异步周报，预计释放约 1.5 小时。",
      "周二、周五各锁定 1 小时学习，凑满 4 小时学习目标。",
    ];

    return (
      React.createElement("div", { className: "lt-ai" },
        React.createElement("div", { className: "lt-ai__head" },
          React.createElement("div", { className: "lt-ai__title" },
            React.createElement("div", { className: "lt-ai__spark" }, React.createElement(Icons.Sparkle, { width: 18, height: 18 })),
            React.createElement("div", null,
              React.createElement("div", { className: "lt-ai__h" }, "AI 周报"),
              React.createElement("div", { className: "lt-ai__sub" }, "6月8日 – 14日 · 基于 " + entries.length + " 条记录"))),
          React.createElement("button", { className: "lt-btn-ghost" },
            React.createElement(Icons.Sparkle, { width: 15, height: 15 }), "重新生成")),

        React.createElement("p", { className: "lt-ai__summary" },
          "本周共投入 ", React.createElement("strong", null, LT.fmtDur(total)),
          "，时间主要流向", React.createElement("strong", null, "会议与沟通"),
          "。规划与交付节奏整体平稳，但", React.createElement("strong", null, "学习投入持续不足"),
          "，且会议对整段深度工作的切割较明显。作为研发负责人与架构师，建议把“技术规划 + 学习”的固定时段保护起来。"),

        React.createElement("div", { className: "lt-ai__cols" },
          React.createElement("div", { className: "lt-ai__block" },
            React.createElement("div", { className: "lt-ai__blockt" }, "关键发现"),
            findings.map((f, i) =>
              React.createElement("div", { key: i, className: "lt-ai__find" },
                React.createElement("span", { className: "lt-dotmark lt-dotmark--" + f.sev }),
                React.createElement("div", null,
                  React.createElement("span", { className: "lt-ai__findt" }, f.t),
                  React.createElement("span", { className: "lt-ai__findd" }, " — " + f.d))))),
          React.createElement("div", { className: "lt-ai__block" },
            React.createElement("div", { className: "lt-ai__blockt" }, "行动建议"),
            actions.map((a, i) =>
              React.createElement("div", { key: i, className: "lt-ai__action" },
                React.createElement("span", { className: "lt-ai__num" }, i + 1), a)))),

        React.createElement("div", { className: "lt-ai__foot" },
          React.createElement("button", { className: "lt-ai__toggle" + (local ? " is-local" : ""), onClick: () => setLocal((v) => !v) },
            React.createElement(Icons.Brain, { width: 14, height: 14 }),
            local ? "本地模型 · 数据未离开设备" : "外部服务 · 数据将上传分析"),
          React.createElement("span", { className: "lt-ai__scope" }, "分析范围：时间记录 · 项目 · 标签 · 目标 · 身份职责"))
      )
    );
  }

  // ---- 多周趋势 ----
  function Trend({ entries }) {
    const liveTotal = +(LT.totalMinutes(entries) / 60).toFixed(1);
    const liveMeet = +(LT.totalMinutes(entries.filter((e) => e.project === "meet")) / 60).toFixed(1);
    const liveLearn = +(LT.totalMinutes(entries.filter((e) => e.project === "learn")) / 60).toFixed(1);
    const series = [
      { name: "总投入", color: "var(--plum-600)", data: [...LT.trendSeed.total, liveTotal] },
      { name: "会议",   color: "var(--project-4)", data: [...LT.trendSeed.meet, liveMeet] },
      { name: "学习",   color: "var(--project-6)", data: [...LT.trendSeed.learn, liveLearn] },
    ];
    const W = 560, H = 180, PAD = 28;
    const max = Math.max(...series.flatMap((s) => s.data)) * 1.15 || 1;
    const x = (i) => PAD + i / (LT.trendWeeks.length - 1) * (W - PAD * 2);
    const y = (v) => H - PAD - (v / max) * (H - PAD * 2);
    return (
      React.createElement("div", { className: "lt-card lt-pad", style: { marginBottom: 20 } },
        React.createElement("div", { className: "lt-sechead" },
          React.createElement("span", { className: "lt-sechead__t" }, "投入趋势"),
          React.createElement("div", { className: "lt-trend__leg" },
            series.map((s) => React.createElement("span", { key: s.name, className: "lt-trend__legi" },
              React.createElement("span", { className: "lt-trend__dot", style: { background: s.color } }), s.name)))),
        React.createElement("svg", { className: "lt-trend", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" },
          [0.25, 0.5, 0.75, 1].map((f, i) =>
            React.createElement("line", { key: i, x1: PAD, x2: W - PAD, y1: y(max * f), y2: y(max * f), stroke: "var(--border-subtle)", strokeWidth: 1 })),
          series.map((s) =>
            React.createElement("g", { key: s.name },
              React.createElement("path", { d: s.data.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(" "), fill: "none", stroke: s.color, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }),
              s.data.map((v, i) => React.createElement("circle", { key: i, cx: x(i), cy: y(v), r: 3.5, fill: "var(--surface-card)", stroke: s.color, strokeWidth: 2 })))),
          LT.trendWeeks.map((w, i) =>
            React.createElement("text", { key: w, x: x(i), y: H - 6, textAnchor: "middle", className: "lt-trend__x" }, w))
        )
      )
    );
  }

  // ---- 导出弹窗 ----
  const EXPORT_FIELDS = [
    { k: "description", l: "描述" }, { k: "project", l: "项目" }, { k: "tags", l: "标签" },
    { k: "start", l: "开始" }, { k: "end", l: "结束" }, { k: "duration", l: "时长" },
    { k: "source", l: "来源" },
  ];
  function ExportDialog({ entries, onClose }) {
    const [fmt, setFmt] = useState("csv");
    const [fields, setFields] = useState(() => Object.fromEntries(EXPORT_FIELDS.map((f) => [f.k, true])));
    const [withGoals, setWithGoals] = useState(true);
    const sel = EXPORT_FIELDS.filter((f) => fields[f.k]);
    const SRC = { manual: "手动录入", wecom: "企业微信", import: "导入" };
    const cell = (e, k) => {
      if (k === "project") return LT.projectById(e.project).name;
      if (k === "tags") return e.tags.map((t) => { const x = LT.tagById(t); return x ? x.name : t; }).join("|");
      if (k === "start") return LT.dayDates[e.day] + " " + LT.fmtClock(e.start);
      if (k === "end") return LT.dayDates[e.day] + " " + LT.fmtClock(e.end);
      if (k === "duration") return (LT.entryMinutes(e) / 60).toFixed(2) + "h";
      if (k === "source") return SRC[e.source];
      return e[k];
    };
    const doExport = () => {
      const rows = [sel.map((f) => f.l)].concat(entries.map((e) => sel.map((f) => cell(e, f.k))));
      const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "localtrack_6.8-6.14." + (fmt === "xlsx" ? "csv" : "csv");
      a.click();
      onClose();
    };
    const footer = React.createElement(React.Fragment, null,
      React.createElement("div", { style: { flex: 1, fontSize: ".78rem", color: "var(--text-tertiary)" } }, entries.length + " 条 · " + sel.length + " 列"),
      React.createElement(Button, { variant: "ghost", onClick: onClose }, "取消"),
      React.createElement(Button, { variant: "primary", disabled: sel.length === 0, onClick: doExport }, "导出"));
    return React.createElement(Dialog, { open: true, onClose, title: "导出数据", footer, className: "lt-export" },
      React.createElement("div", { className: "lt-exp__row" },
        React.createElement("span", { className: "lt-exp__lbl" }, "日期范围"),
        React.createElement("input", { className: "lt-input lt-input--sm", type: "date", defaultValue: "2026-06-08" }),
        React.createElement("span", { className: "lt-dash" }, "至"),
        React.createElement("input", { className: "lt-input lt-input--sm", type: "date", defaultValue: "2026-06-14" })),
      React.createElement("div", { className: "lt-exp__row" },
        React.createElement("span", { className: "lt-exp__lbl" }, "格式"),
        React.createElement("div", { className: "lt-radio" },
          React.createElement("button", { className: "lt-radio__b" + (fmt === "csv" ? " is-on" : ""), onClick: () => setFmt("csv") }, "CSV"),
          React.createElement("button", { className: "lt-radio__b" + (fmt === "xlsx" ? " is-on" : ""), onClick: () => setFmt("xlsx") }, "XLSX"))),
      React.createElement("div", { className: "lt-exp__fields" },
        React.createElement("span", { className: "lt-exp__lbl" }, "导出列"),
        React.createElement("div", { className: "lt-chipgrid" },
          EXPORT_FIELDS.map((f) =>
            React.createElement("button", { key: f.k, className: "lt-chip lt-chip--sm" + (fields[f.k] ? " is-on" : ""),
              style: fields[f.k] ? { borderColor: "var(--pink-500)", background: "var(--pink-100)", color: "var(--text-primary)" } : null,
              onClick: () => setFields((m) => ({ ...m, [f.k]: !m[f.k] })) }, f.l)))),
      React.createElement("label", { className: "lt-crosstoggle", style: { margin: "4px 0 0" } },
        React.createElement("input", { type: "checkbox", checked: withGoals, onChange: (e) => setWithGoals(e.target.checked) }),
        "附带目标完成情况与身份职责统计")
    );
  }

  function AnalyticsPage({ entries }) {
    const total = LT.totalMinutes(entries);
    const [exportOpen, setExport] = useState(false);
    const proj = LT.byProject(entries);
    const tagData = LT.byTag(entries);
    const maxTag = Math.max(...tagData.map((t) => t.minutes), 1);
    const sources = LT.bySource(entries);
    const srcTotal = Object.values(sources).reduce((a, b) => a + b, 0) || 1;

    return (
      React.createElement("div", { className: "lt-page" },
        React.createElement("div", { className: "lt-an__bar" },
          React.createElement("span", { className: "lt-an__range" },
            React.createElement(Icons.Calendar, { width: 15, height: 15 }), "6月 8日 – 14日"),
          React.createElement("div", { style: { flex: 1 } }),
          React.createElement("button", { className: "lt-btn-ghost", onClick: () => setExport(true) },
            React.createElement(Icons.Download, { width: 15, height: 15 }), "导出")),
        React.createElement("div", { className: "lt-kpis" },
          React.createElement("div", { className: "lt-kpi" },
            React.createElement("div", { className: "lt-kpi__v" }, LT.fmtDur(total)),
            React.createElement("div", { className: "lt-kpi__l" }, "本周总投入")),
          React.createElement("div", { className: "lt-kpi" },
            React.createElement("div", { className: "lt-kpi__v" }, (total / 5 / 60).toFixed(1) + "h"),
            React.createElement("div", { className: "lt-kpi__l" }, "工作日均")),
          React.createElement("div", { className: "lt-kpi" },
            React.createElement("div", { className: "lt-kpi__v" }, proj.length),
            React.createElement("div", { className: "lt-kpi__l" }, "活跃项目")),
          React.createElement("div", { className: "lt-kpi" },
            React.createElement("div", { className: "lt-kpi__v" }, Math.round((sources.wecom || 0) / srcTotal * 100) + "%"),
            React.createElement("div", { className: "lt-kpi__l" }, "企微同步占比"))
        ),

        React.createElement("div", { className: "lt-anrow" },
          React.createElement("div", { className: "lt-card lt-pad" },
            React.createElement("div", { className: "lt-sechead" },
              React.createElement("span", { className: "lt-sechead__t" }, "项目分布")),
            React.createElement("div", { className: "lt-distrib" },
              React.createElement(Donut, { data: proj, total }),
              React.createElement("div", { className: "lt-legend" },
                proj.map((d) =>
                  React.createElement("div", { key: d.project.id, className: "lt-legend__row" },
                    React.createElement(ProjectDot, { color: d.project.color }),
                    React.createElement("span", { className: "lt-legend__n" }, d.project.name),
                    React.createElement("span", { className: "lt-legend__v" },
                      LT.fmtDur(d.minutes),
                      React.createElement("span", { className: "lt-legend__p" }, Math.round(d.minutes / total * 100) + "%"))))))),
          React.createElement("div", { className: "lt-card lt-pad" },
            React.createElement("div", { className: "lt-sechead" },
              React.createElement("span", { className: "lt-sechead__t" }, "每日投入"),
              React.createElement("span", { className: "lt-sechead__sub" }, "按项目堆叠 · 小时")),
            React.createElement(DailyBars, { entries }))
        ),

        React.createElement("div", { className: "lt-card lt-pad", style: { marginBottom: 20 } },
          React.createElement("div", { className: "lt-sechead" },
            React.createElement("span", { className: "lt-sechead__t" }, "标签分布")),
          React.createElement("div", { className: "lt-tagbars" },
            tagData.map((t) =>
              React.createElement("div", { key: t.tag.id, className: "lt-tagbar" },
                React.createElement("span", { className: "lt-tagbar__n" }, "#" + t.tag.name),
                React.createElement("span", { className: "lt-tagbar__track" },
                  React.createElement("span", { className: "lt-tagbar__fill", style: { width: (t.minutes / maxTag * 100) + "%", background: t.tag.color } })),
                React.createElement("span", { className: "lt-tagbar__v" }, LT.fmtDur(t.minutes)))))),

        React.createElement(Trend, { entries }),

        React.createElement(AIReport, { entries }),
        exportOpen && React.createElement(ExportDialog, { entries, onClose: () => setExport(false) })
      )
    );
  }

  window.LTAnalyticsPage = AnalyticsPage;
})();
