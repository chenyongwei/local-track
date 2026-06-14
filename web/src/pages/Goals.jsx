/* LocalTrack — 目标页（最低/最高/区间 + 启用停用 + 完成趋势 + 多维 scope） */
import React, { useState } from "react";
import { Icons } from "../icons.jsx";
import { LT } from "../lt.js";
import { ProjectDot, Switch } from "../ds.jsx";
import { useData } from "../DataContext.jsx";
import { GoalEditor } from "../components/GoalEditor.jsx";

const STATUS = {
  met:    { label: "达成",   cls: "met",    icon: Icons.Check },
  warn:   { label: "临近",   cls: "warn",   icon: Icons.Alert },
  behind: { label: "未达成", cls: "behind", icon: Icons.Alert },
  over:   { label: "超出",   cls: "over",   icon: Icons.Alert },
};

function ScopeChip({ scope }) {
  if (scope.type === "project") {
    const p = LT.projectById(scope.id);
    return React.createElement("span", { className: "lt-goal__scope" }, React.createElement(ProjectDot, { color: p.color }), p.name);
  }
  if (scope.type === "tag") {
    const t = LT.tagById(scope.id);
    return React.createElement("span", { className: "lt-goal__scope" }, "#" + t.name);
  }
  if (scope.type === "identity")
    return React.createElement("span", { className: "lt-goal__scope" }, React.createElement(Icons.Compass, { width: 13, height: 13 }), LT.scopeText(scope));
  return React.createElement("span", { className: "lt-goal__scope" }, React.createElement(Icons.Grid, { width: 12, height: 12 }), LT.scopeText(scope));
}

function Spark({ values, color }) {
  const W = 96, H = 30, max = Math.max(...values) * 1.15 || 1;
  const pts = values.map((v, i) => [i / (values.length - 1) * W, H - (v / max) * H]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  return React.createElement("svg", { className: "lt-spark", width: W, height: H, viewBox: `0 0 ${W} ${H}` },
    React.createElement("path", { d: path, fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }),
    pts.map((p, i) => React.createElement("circle", { key: i, cx: p[0], cy: p[1], r: i === pts.length - 1 ? 2.8 : 1.6, fill: color })));
}

function GoalCard({ g, entries, enabled, onToggle }) {
  const pr = LT.goalProgress(g, entries);
  const st = STATUS[pr.status];
  const isRange = g.kind === "range";
  const isMax = g.kind === "max";
  const pct = Math.min(pr.ratio, 1) * 100;
  const over = pr.ratio > 1;

  const fillColor = (isMax || isRange)
    ? (pr.status === "over" ? "var(--red-500)" : pr.status === "behind" ? "var(--orange-500)" : "var(--green-500)")
    : (pr.status === "met" ? "var(--green-500)" : "var(--pink-500)");

  let ruleText, targetText, note;
  if (isRange) {
    ruleText = (g.period === "weekly" ? "每周" : "每月") + " · " + g.min + "–" + g.max + "h";
    targetText = "/ " + g.min + "–" + g.max + "h 区间";
    note = pr.status === "behind" ? "还差 " + LT.fmtDur(pr.min - pr.actual) + " 到下限"
      : pr.status === "over" ? "超出上限 " + LT.fmtDur(pr.actual - pr.max) : "在目标区间内";
  } else {
    ruleText = (g.period === "weekly" ? "每周" : "每月") + " · " + (isMax ? "≤ " : "≥ ") + g.hours + "h";
    targetText = "/ " + g.hours + "h " + (isMax ? "上限" : "目标");
    const diff = Math.abs(pr.actual - pr.target);
    note = isMax ? (over ? "超出预算 " + LT.fmtDur(diff) : "还剩 " + LT.fmtDur(diff) + " 额度")
      : (pr.actual >= pr.target ? "超额完成 " + LT.fmtDur(diff) : "还差 " + LT.fmtDur(diff));
  }

  const liveTrend = [...g.trend.slice(0, 3), +(pr.actual / 60).toFixed(1)];

  return (
    React.createElement("div", { className: "lt-goal" + (enabled ? "" : " is-off") },
      React.createElement("div", { className: "lt-goal__top" },
        React.createElement("div", null,
          React.createElement("div", { className: "lt-goal__name" }, g.name),
          React.createElement("div", { className: "lt-goal__cond" },
            React.createElement(ScopeChip, { scope: g.scope }),
            React.createElement("span", { className: "lt-goal__rule" }, ruleText))),
        React.createElement("div", { className: "lt-goal__topr" },
          enabled
            ? React.createElement("span", { className: "lt-badge lt-badge--" + st.cls }, React.createElement(st.icon, { width: 13, height: 13 }), st.label)
            : React.createElement("span", { className: "lt-badge lt-badge--off" }, "已停用"),
          React.createElement(Switch, { checked: enabled, onChange: onToggle }))
      ),
      React.createElement("div", { className: "lt-goal__mid" },
        React.createElement("div", null,
          React.createElement("div", { className: "lt-goal__nums" },
            React.createElement("span", { className: "lt-goal__actual" }, LT.fmtHrs(pr.actual)),
            React.createElement("span", { className: "lt-goal__target" }, targetText)),
          React.createElement("div", { className: "lt-goal__track" },
            (isMax || isRange) && React.createElement("div", { className: "lt-goal__limit" }),
            isRange && React.createElement("div", { className: "lt-goal__minmark", style: { left: (g.min / g.max * 100) + "%" } }),
            React.createElement("div", { className: "lt-goal__fill", style: { width: pct + "%", background: fillColor } }),
            over && React.createElement("div", { className: "lt-goal__over", style: { background: fillColor } })),
          React.createElement("div", { className: "lt-goal__note" },
            React.createElement("span", { className: "lt-goal__pct", style: { color: fillColor } }, Math.round(pr.ratio * 100) + "%"),
            React.createElement("span", null, note))),
        React.createElement("div", { className: "lt-goal__trend" },
          React.createElement(Spark, { values: liveTrend, color: fillColor }),
          React.createElement("span", { className: "lt-goal__trendl" }, "近 4 周"))
      )
    )
  );
}

export function GoalsPage({ entries }) {
  const { goals, updateGoal, createGoal, createSample } = useData();
  const [adding, setAdding] = useState(false);
  const active = goals.filter((g) => g.enabled);
  const evals = active.map((g) => ({ g, ...LT.goalProgress(g, entries) }));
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
          React.createElement("span", { className: "lt-goalsum__n" }, active.length),
          React.createElement("span", { className: "lt-goalsum__l" }, "启用中")),
        React.createElement("div", { style: { flex: 1 } }),
        React.createElement("button", { className: "lt-btn-primary", onClick: () => setAdding(true) },
          React.createElement(Icons.Plus, { width: 17, height: 17 }), "新增目标")
      ),
      goals.length === 0
        ? React.createElement("div", { className: "lt-emptybox" },
            React.createElement("div", { className: "lt-emptybox__t" }, "还没有目标"),
            React.createElement("div", { className: "lt-emptybox__d" }, "为时间投入设定每周 / 每月的最低、最高或区间约束。"),
            React.createElement("div", { className: "lt-emptybox__actions" },
              React.createElement("button", { className: "lt-btn-primary", onClick: () => setAdding(true) },
                React.createElement(Icons.Plus, { width: 16, height: 16 }), "新增目标"),
              React.createElement("button", { className: "lt-btn-ghost", onClick: createSample },
                React.createElement(Icons.Sparkle, { width: 15, height: 15 }), "创建样例数据")))
        : React.createElement("div", { className: "lt-goalgrid" },
            goals.map((g) => React.createElement(GoalCard, {
              key: g.id, g, entries, enabled: g.enabled,
              onToggle: (e) => updateGoal(g.id, { enabled: e.target.checked }),
            }))),
      adding && React.createElement(GoalEditor, {
        onClose: () => setAdding(false),
        onSave: async (g) => { await createGoal(g); setAdding(false); },
      })
    )
  );
}

export default GoalsPage;
