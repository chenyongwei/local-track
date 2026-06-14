/* LocalTrack — 时间记录页（分组列表 + 筛选 + 编辑 + 智能分类） */
import React, { useState } from "react";
import { Icons } from "../icons.jsx";
import { LT } from "../lt.js";
import { EntryEditor } from "../components/EntryEditor.jsx";
import { ProjectDot, Dialog, Button } from "../ds.jsx";
import { useData } from "../DataContext.jsx";

const SOURCE = { manual: "手动", wecom: "企业微信", gmail: "Gmail", outlook: "Outlook", import: "导入" };

function ClsChip({ e }) {
  const st = LT.cStatus(e);
  if (st === "manual") return null;
  if (st === "confirmed")
    return React.createElement("span", { className: "lt-cls lt-cls--confirmed", title: "已人工确认" },
      React.createElement(Icons.Check, { width: 11, height: 11 }), "已确认");
  const c = LT.classify(e.description);
  const reason = c.project === e.project && c.projectReason ? "命中 “" + c.projectReason + "”" : "日历来源";
  return React.createElement("span", { className: "lt-cls lt-cls--auto", title: "可信度 " + Math.round(c.confidence * 100) + "%" },
    React.createElement(Icons.Sparkle, { width: 11, height: 11 }), "自动 · " + reason);
}

function Row({ e, onClick }) {
  const proj = LT.projectById(e.project) || { color: "var(--project-14)", name: "未分类" };
  const cross = e.end < e.start;
  return (
    React.createElement("div", { className: "lt-row", onClick },
      React.createElement("div", { className: "lt-row__time" },
        LT.fmtClock(e.start), React.createElement("span", null, LT.fmtClock(e.end) + (cross ? " +1" : ""))),
      React.createElement("div", { className: "lt-row__bar", style: { background: proj.color } }),
      React.createElement("div", { className: "lt-row__main" },
        React.createElement("div", { className: "lt-row__desc" }, e.description || "(无描述)"),
        React.createElement("div", { className: "lt-row__meta" },
          React.createElement("span", { className: "lt-row__proj", style: { color: proj.color } },
            React.createElement(ProjectDot, { color: proj.color }), proj.name),
          e.tags.map((t) => {
            const tag = LT.tagById(t);
            return React.createElement("span", { key: t, className: "lt-row__tag" }, "#" + (tag ? tag.name : t));
          }),
          React.createElement(ClsChip, { e }))
      ),
      e.source !== "manual" && React.createElement("span", { className: "lt-row__src lt-src--" + e.source },
        e.source === "wecom" && React.createElement(Icons.Sync, { width: 12, height: 12 }), SOURCE[e.source] || e.source),
      React.createElement("span", { className: "lt-row__dur" }, LT.fmtDur(LT.entryMinutes(e))),
      React.createElement("button", { className: "lt-row__edit", "aria-label": "编辑" },
        React.createElement(Icons.Edit, { width: 16, height: 16 }))
    )
  );
}

function ReclassifyDialog({ entries, onApply, onClose }) {
  const suggestions = entries.map((e) => ({ e, s: LT.classifySuggestion(e) })).filter((x) => x.s);
  const [sel, setSel] = useState(() => Object.fromEntries(suggestions.map((x) => [x.e.id, true])));
  const count = Object.values(sel).filter(Boolean).length;

  const footer = React.createElement(React.Fragment, null,
    React.createElement("div", { style: { flex: 1, fontSize: ".8rem", color: "var(--text-tertiary)" } },
      "规则优先，可手动取消"),
    React.createElement(Button, { variant: "ghost", onClick: onClose }, "取消"),
    React.createElement(Button, { variant: "primary", disabled: count === 0, onClick: () => onApply(suggestions.filter((x) => sel[x.e.id])) }, "应用 " + count + " 项"));

  return React.createElement(Dialog, { open: true, onClose, title: "智能分类 · 预览", footer, className: "lt-reclass" },
    suggestions.length === 0
      ? React.createElement("div", { style: { padding: "8px 0", color: "var(--text-secondary)" } }, "没有可优化的分类，全部记录均已合理归类。")
      : suggestions.map(({ e, s }) => {
          const cur = LT.projectById(e.project) || { color: "var(--project-14)", name: "未分类" };
          const np = s.newProject ? LT.projectById(s.newProject) : null;
          return React.createElement("label", { key: e.id, className: "lt-sg" },
            React.createElement("input", { type: "checkbox", checked: !!sel[e.id], onChange: (ev) => setSel((m) => ({ ...m, [e.id]: ev.target.checked })) }),
            React.createElement("div", { className: "lt-sg__body" },
              React.createElement("div", { className: "lt-sg__desc" }, e.description),
              React.createElement("div", { className: "lt-sg__change" },
                np && React.createElement(React.Fragment, null,
                  React.createElement("span", { className: "lt-sg__from" },
                    React.createElement(ProjectDot, { color: cur.color }), cur.name),
                  React.createElement(Icons.ChevR, { width: 13, height: 13 }),
                  React.createElement("span", { className: "lt-sg__to" },
                    React.createElement(ProjectDot, { color: np.color }), np.name)),
                s.newTags.map((t) => {
                  const tag = LT.tagById(t);
                  return React.createElement("span", { key: t, className: "lt-sg__addtag" }, "+#" + (tag ? tag.name : t));
                }))),
            React.createElement("span", { className: "lt-sg__conf" }, Math.round(s.confidence * 100) + "%"));
        })
  );
}

export function RecordsPage({ entries, onUpdate, onCreate, onDelete }) {
  const { createSample } = useData();
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [reclass, setReclass] = useState(false);
  const [q, setQ] = useState("");
  const [proj, setProj] = useState("all");
  const [src, setSrc] = useState("all");

  const suggestionCount = entries.filter((e) => LT.classifySuggestion(e)).length;

  const filtered = entries.filter((e) =>
    (proj === "all" || e.project === proj) &&
    (src === "all" || e.source === src) &&
    (!q || e.description.toLowerCase().includes(q.toLowerCase())));

  const total = LT.totalMinutes(filtered);
  const days = LT.dayNames.map((_, d) => d)
    .map((d) => ({ d, list: filtered.filter((e) => e.day === d).sort((a, b) => a.start - b.start) }))
    .filter((g) => g.list.length);

  const openNew = () => {
    setIsNew(true);
    setEditing({ id: "e" + Date.now(), day: 2, start: 1000, end: 1060, description: "", project: (LT.projects[0] && LT.projects[0].id) || null, tags: [], source: "manual" });
  };
  const save = (data) => { if (isNew) onCreate(data); else onUpdate(data.id, data); setEditing(null); };
  const del = (id) => { onDelete(id); setEditing(null); };
  const applyReclass = (items) => {
    items.forEach(({ e, s }) => onUpdate(e.id, {
      project: s.newProject || e.project,
      tags: Array.from(new Set([...e.tags, ...s.newTags])),
      cstatus: "auto",
    }));
    setReclass(false);
  };

  return (
    React.createElement("div", { className: "lt-page" },
      React.createElement("div", { className: "lt-rec__toolbar" },
        React.createElement("div", { className: "lt-search" },
          React.createElement(Icons.Search, { width: 16, height: 16 }),
          React.createElement("input", { placeholder: "搜索描述…", value: q, onChange: (e) => setQ(e.target.value) })),
        React.createElement("select", { className: "lt-minisel", value: proj, onChange: (e) => setProj(e.target.value) },
          React.createElement("option", { value: "all" }, "全部项目"),
          LT.projects.map((p) => React.createElement("option", { key: p.id, value: p.id }, p.name))),
        React.createElement("select", { className: "lt-minisel", value: src, onChange: (e) => setSrc(e.target.value) },
          React.createElement("option", { value: "all" }, "全部来源"),
          React.createElement("option", { value: "manual" }, "手动录入"),
          React.createElement("option", { value: "wecom" }, "企业微信"),
          React.createElement("option", { value: "import" }, "导入")),
        React.createElement("div", { style: { flex: 1 } }),
        React.createElement("div", { className: "lt-rec__total" },
          React.createElement("span", null, filtered.length + " 条 · "),
          React.createElement("strong", null, LT.fmtDur(total))),
        React.createElement("button", { className: "lt-btn-ghost", onClick: () => setReclass(true) },
          React.createElement(Icons.Sparkle, { width: 15, height: 15 }), "智能分类",
          suggestionCount > 0 && React.createElement("span", { className: "lt-pillcount" }, suggestionCount)),
        React.createElement("button", { className: "lt-btn-primary", onClick: openNew },
          React.createElement(Icons.Plus, { width: 17, height: 17 }), "新增记录")
      ),

      entries.length === 0
        ? React.createElement("div", { className: "lt-emptybox" },
            React.createElement("div", { className: "lt-emptybox__t" }, "还没有时间记录"),
            React.createElement("div", { className: "lt-emptybox__d" }, "拖动日历空白处、用顶部计时器，或一键载入带【样例】标记的示例数据。"),
            React.createElement("div", { className: "lt-emptybox__actions" },
              React.createElement("button", { className: "lt-btn-primary", onClick: openNew },
                React.createElement(Icons.Plus, { width: 16, height: 16 }), "新增记录"),
              React.createElement("button", { className: "lt-btn-ghost", onClick: createSample },
                React.createElement(Icons.Sparkle, { width: 15, height: 15 }), "创建样例数据")))
        : (days.length === 0 && React.createElement("div", { className: "lt-empty" }, "没有匹配的记录")),
      days.map(({ d, list }) =>
        React.createElement("div", { key: d, className: "lt-daygroup" },
          React.createElement("div", { className: "lt-daygroup__head" },
            React.createElement("span", { className: "lt-daygroup__name" }, LT.dayNames[d],
              React.createElement("span", { className: "lt-daygroup__date" }, LT.dayDates[d])),
            React.createElement("span", { className: "lt-daygroup__tot" }, LT.fmtDur(LT.totalMinutes(list)))),
          React.createElement("div", { className: "lt-daygroup__rows" },
            list.map((e) =>
              React.createElement(Row, { key: e.id, e, onClick: () => { setIsNew(false); setEditing(e); } })))
        )
      ),

      editing && React.createElement(EntryEditor, { entry: editing, isNew, onSave: save, onDelete: del, onClose: () => setEditing(null) }),
      reclass && React.createElement(ReclassifyDialog, { entries, onApply: applyReclass, onClose: () => setReclass(false) })
    )
  );
}

export default RecordsPage;
