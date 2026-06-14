/* LocalTrack — 身份职责页（期望 vs 实际投入 + 角色失衡分析） */
import React from "react";
import { Icons } from "../icons.jsx";
import { LT } from "../lt.js";
import { Switch, ProjectDot } from "../ds.jsx";
import { useData } from "../DataContext.jsx";

const SCALE = 30; // 进度轨最大占比（%）

function refLabel(ref) {
  if (ref.type === "project") {
    const p = LT.projectById(ref.id);
    return React.createElement("span", { className: "lt-resp__ref" },
      React.createElement(ProjectDot, { color: p.color }), p.name);
  }
  const t = LT.tagById(ref.id);
  return React.createElement("span", { className: "lt-resp__ref" }, "#" + t.name);
}

function RespBar({ r, entries }) {
  const { ratio } = LT.responsibilityActual(r, entries);
  const delta = ratio - r.expected;
  let tone = "ok";
  if (delta < -r.expected * 0.35) tone = "low";
  else if (delta < -r.expected * 0.12) tone = "warn";
  else if (delta > r.expected * 0.3) tone = "high";
  const color = { ok: "var(--green-500)", warn: "var(--orange-500)", low: "var(--red-500)", high: "var(--blue-500)" }[tone];
  const tag = { ok: "匹配", warn: "略低", low: "不足", high: "偏多" }[tone];

  return (
    React.createElement("div", { className: "lt-resp" },
      React.createElement("div", { className: "lt-resp__head" },
        React.createElement("span", { className: "lt-resp__name" }, r.name),
        refLabel(r.ref),
        React.createElement("div", { style: { flex: 1 } }),
        React.createElement("span", { className: "lt-resp__vals" },
          React.createElement("strong", { style: { color } }, ratio.toFixed(0) + "%"),
          React.createElement("span", null, " / 期望 " + r.expected + "%")),
        React.createElement("span", { className: "lt-resp__tag lt-resp__tag--" + tone }, tag)),
      React.createElement("div", { className: "lt-resp__track" },
        React.createElement("div", { className: "lt-resp__fill", style: { width: Math.min(ratio / SCALE * 100, 100) + "%", background: color } }),
        React.createElement("div", { className: "lt-resp__marker", style: { left: Math.min(r.expected / SCALE * 100, 100) + "%" }, title: "期望 " + r.expected + "%" }))
    )
  );
}

function IdentityCard({ idn, entries, active, onToggle }) {
  const closeness = idn.responsibilities.map((r) => {
    const { ratio } = LT.responsibilityActual(r, entries);
    return Math.max(0, 1 - Math.abs(ratio - r.expected) / r.expected);
  });
  const score = Math.round(closeness.reduce((a, b) => a + b, 0) / closeness.length * 100);
  const scoreColor = score >= 75 ? "var(--green-500)" : score >= 55 ? "var(--orange-500)" : "var(--red-500)";

  return (
    React.createElement("div", { className: "lt-idcard" + (active ? "" : " is-off") },
      React.createElement("div", { className: "lt-idcard__head" },
        React.createElement("div", null,
          React.createElement("div", { className: "lt-idcard__name" }, idn.name,
            React.createElement("span", { className: "lt-idcard__score", style: { color: scoreColor } },
              "匹配度 " + score + "%")),
          React.createElement("div", { className: "lt-idcard__desc" }, idn.desc)),
        React.createElement(Switch, { checked: active, onChange: onToggle })
      ),
      React.createElement("div", { className: "lt-idcard__bars" },
        idn.responsibilities.map((r) => React.createElement(RespBar, { key: r.id, r, entries })))
    )
  );
}

function buildInsights(entries) {
  const total = LT.totalMinutes(entries) || 1;
  const pct = (min) => (min / total) * 100;
  const projMin = (id) => LT.totalMinutes(entries.filter((e) => e.project === id));
  const tagMin = (id) => LT.totalMinutes(entries.filter((e) => e.tags.includes(id)));
  const out = [];
  const learn = pct(projMin("learn"));
  const meet = pct(projMin("meet"));
  const deep = pct(tagMin("deep"));
  const team = pct(projMin("team"));
  if (learn < 12) out.push({ sev: "high", icon: Icons.Alert, t: "“学习者”投入不足", d: `学习仅占 ${learn.toFixed(0)}%，低于期望 12%。建议每周锁定两段固定学习时间。` });
  if (meet > 22) out.push({ sev: "warn", icon: Icons.Alert, t: "会议偏多", d: `会议占比 ${meet.toFixed(0)}%，挤压了规划与深度工作。可尝试合并例会、设无会时段。` });
  out.push({ sev: deep >= 28 ? "ok" : "warn", icon: deep >= 28 ? Icons.Check : Icons.Alert, t: "深度工作" + (deep >= 28 ? "充足" : "偏少"), d: `带“深度工作”标签的投入占 ${deep.toFixed(0)}%。架构师身份理想区间约 30–35%。` });
  out.push({ sev: "ok", icon: Icons.Check, t: "团队管理在合理区间", d: `团队管理占 ${team.toFixed(0)}%，与“研发负责人”期望基本一致。` });
  return out;
}

export function IdentityPage({ entries }) {
  const { identities, updateIdentity, createSample } = useData();
  const insights = buildInsights(entries);

  return (
    React.createElement("div", { className: "lt-page" },
      React.createElement("div", { className: "lt-id-insights" },
        React.createElement("div", { className: "lt-sechead", style: { marginBottom: 0 } },
          React.createElement("span", { className: "lt-sechead__t" },
            React.createElement(Icons.Compass, { width: 19, height: 19 }), "角色平衡分析"),
          React.createElement("span", { className: "lt-sechead__sub" }, "基于本周实际时间投入")),
        React.createElement("div", { className: "lt-insightgrid" },
          insights.map((ins, i) =>
            React.createElement("div", { key: i, className: "lt-insight lt-insight--" + ins.sev },
              React.createElement("div", { className: "lt-insight__ic" }, React.createElement(ins.icon, { width: 17, height: 17 })),
              React.createElement("div", null,
                React.createElement("div", { className: "lt-insight__t" }, ins.t),
                React.createElement("div", { className: "lt-insight__d" }, ins.d)))))
      ),
      identities.length === 0
        ? React.createElement("div", { className: "lt-emptybox" },
            React.createElement("div", { className: "lt-emptybox__t" }, "还没有身份职责"),
            React.createElement("div", { className: "lt-emptybox__d" }, "用身份与职责衡量“期望投入 vs 实际投入”的匹配度。"),
            React.createElement("div", { className: "lt-emptybox__actions" },
              React.createElement("button", { className: "lt-btn-ghost", onClick: createSample },
                React.createElement(Icons.Sparkle, { width: 15, height: 15 }), "创建样例数据")))
        : React.createElement("div", { className: "lt-idgrid" },
            identities.map((idn) =>
              React.createElement(IdentityCard, {
                key: idn.id, idn, entries,
                active: idn.active, onToggle: (e) => updateIdentity(idn.id, { active: e.target.checked }),
              })))
    )
  );
}

export default IdentityPage;
