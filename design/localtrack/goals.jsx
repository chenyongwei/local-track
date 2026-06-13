/* LocalTrack — 目标页（最低/最高/区间投入 + 进度 + 偏差） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { ProjectDot } = window.TogglTrackDesignSystem_348856;

  const STATUS = {
    met:    { label: "达成",   cls: "met",    icon: Icons.Check },
    warn:   { label: "临近",   cls: "warn",   icon: Icons.Alert },
    behind: { label: "未达成", cls: "behind", icon: Icons.Alert },
    over:   { label: "超出",   cls: "over",   icon: Icons.Alert },
  };

  function scopeChip(scope) {
    if (scope.type === "project") {
      const p = LT.projectById(scope.id);
      return React.createElement("span", { className: "lt-goal__scope" },
        React.createElement(ProjectDot, { color: p.color }), p.name);
    }
    const t = LT.tagById(scope.id);
    return React.createElement("span", { className: "lt-goal__scope" }, "#" + t.name);
  }

  function GoalCard({ g, entries }) {
    const list = entries.filter((e) => g.period !== "monthly" ? true : true);
    const { actual, target, ratio, status } = LT.goalProgress(g, entries);
    const st = STATUS[status];
    const pct = Math.min(ratio, 1) * 100;
    const over = ratio > 1;
    const isMax = g.kind === "max";

    const fillColor = isMax
      ? (status === "over" ? "var(--red-500)" : status === "met" ? "var(--green-500)" : "var(--orange-500)")
      : (status === "met" ? "var(--green-500)" : "var(--pink-500)");

    const diffMin = Math.abs(actual - target);
    let note;
    if (isMax) note = over ? `超出预算 ${LT.fmtDur(diffMin)}` : `还剩 ${LT.fmtDur(diffMin)} 额度`;
    else note = actual >= target ? `超额完成 ${LT.fmtDur(diffMin)}` : `还差 ${LT.fmtDur(diffMin)}`;

    return (
      React.createElement("div", { className: "lt-goal" },
        React.createElement("div", { className: "lt-goal__top" },
          React.createElement("div", null,
            React.createElement("div", { className: "lt-goal__name" }, g.name),
            React.createElement("div", { className: "lt-goal__cond" },
              scopeChip(g.scope),
              React.createElement("span", { className: "lt-goal__rule" },
                (g.period === "weekly" ? "每周" : "每月") + " · " + (isMax ? "≤ " : "≥ ") + g.hours + "h"))),
          React.createElement("span", { className: "lt-badge lt-badge--" + st.cls },
            React.createElement(st.icon, { width: 13, height: 13 }), st.label)
        ),
        React.createElement("div", { className: "lt-goal__nums" },
          React.createElement("span", { className: "lt-goal__actual" }, LT.fmtHrs(actual)),
          React.createElement("span", { className: "lt-goal__target" }, "/ " + g.hours + "h " + (isMax ? "上限" : "目标"))),
        React.createElement("div", { className: "lt-goal__track" },
          isMax && React.createElement("div", { className: "lt-goal__limit" }),
          React.createElement("div", { className: "lt-goal__fill", style: { width: pct + "%", background: fillColor } }),
          over && React.createElement("div", { className: "lt-goal__over", style: { background: fillColor } })),
        React.createElement("div", { className: "lt-goal__note" },
          React.createElement("span", { className: "lt-goal__pct", style: { color: fillColor } }, Math.round(ratio * 100) + "%"),
          React.createElement("span", null, note))
      )
    );
  }

  function GoalsPage({ entries }) {
    const evals = LT.goals.map((g) => ({ g, ...LT.goalProgress(g, entries) }));
    const met = evals.filter((e) => e.status === "met").length;
    const issues = evals.filter((e) => e.status === "over" || e.status === "behind").length;

    return (
      React.createElement("div", { className: "lt-page" },
        React.createElement("div", { className: "lt-goalsum" },
          React.createElement("div", { className: "lt-goalsum__item" },
            React.createElement("span", { className: "lt-goalsum__n", style: { color: "var(--green-500)" } }, met),
            React.createElement("span", { className: "lt-goalsum__l" }, "已达成")),
          React.createElement("div", { className: "lt-goalsum__div" }),
          React.createElement("div", { className: "lt-goalsum__item" },
            React.createElement("span", { className: "lt-goalsum__n", style: { color: "var(--red-500)" } }, issues),
            React.createElement("span", { className: "lt-goalsum__l" }, "需关注")),
          React.createElement("div", { className: "lt-goalsum__div" }),
          React.createElement("div", { className: "lt-goalsum__item" },
            React.createElement("span", { className: "lt-goalsum__n" }, LT.goals.length),
            React.createElement("span", { className: "lt-goalsum__l" }, "目标总数")),
          React.createElement("div", { style: { flex: 1 } }),
          React.createElement("button", { className: "lt-btn-primary" },
            React.createElement(Icons.Plus, { width: 17, height: 17 }), "新增目标")
        ),
        React.createElement("div", { className: "lt-goalgrid" },
          LT.goals.map((g) => React.createElement(GoalCard, { key: g.id, g, entries })))
      )
    );
  }

  window.LTGoalsPage = GoalsPage;
})();
