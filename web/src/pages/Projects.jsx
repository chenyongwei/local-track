/* LocalTrack — 项目与标签管理（颜色、关键词规则、使用统计；改动即持久化） */
import React, { useState } from "react";
import { Icons } from "../icons.jsx";
import { LT } from "../lt.js";
import { ProjectDot } from "../ds.jsx";
import { useData } from "../DataContext.jsx";

const PALETTE = Array.from({ length: 14 }, (_, i) => `var(--project-${i + 1})`);

function Swatch({ color, onPick }) {
  const [open, setOpen] = useState(false);
  return (
    React.createElement("div", { className: "lt-swatch" },
      React.createElement("button", { className: "lt-swatch__dot", style: { background: color }, onClick: () => setOpen((o) => !o), "aria-label": "改颜色" }),
      open && React.createElement("div", { className: "lt-swatch__pop" },
        PALETTE.map((c) =>
          React.createElement("button", {
            key: c, className: "lt-swatch__opt" + (c === color ? " is-on" : ""),
            style: { background: c }, onClick: () => { onPick(c); setOpen(false); },
          })))
    )
  );
}

function Keywords({ items, onChange }) {
  const [val, setVal] = useState("");
  const add = () => { if (val.trim()) { onChange([...items, val.trim()]); setVal(""); } };
  return (
    React.createElement("div", { className: "lt-kw" },
      items.map((k, i) =>
        React.createElement("span", { key: i, className: "lt-kw__chip" }, k,
          React.createElement("button", { onClick: () => onChange(items.filter((_, j) => j !== i)), "aria-label": "删除" },
            React.createElement(Icons.X, { width: 11, height: 11 })))),
      React.createElement("span", { className: "lt-kw__add" },
        React.createElement("input", {
          value: val, placeholder: "+ 关键词", onChange: (e) => setVal(e.target.value),
          onKeyDown: (e) => { if (e.key === "Enter") add(); },
          onBlur: add,
        }))
    )
  );
}

export function ProjectsPage({ entries }) {
  const data = useData();
  const [tab, setTab] = useState("projects");
  const projects = data.projects, tags = data.tags;
  const total = LT.totalMinutes(entries) || 1;

  const isProj = tab === "projects";
  const list = isProj ? projects : tags;
  const update = isProj ? data.updateProject : data.updateTag;
  const remove = isProj ? data.deleteProject : data.deleteTag;
  const create = isProj ? data.createProject : data.createTag;

  const usage = (item) => isProj
    ? LT.totalMinutes(entries.filter((e) => e.project === item.id))
    : LT.totalMinutes(entries.filter((e) => e.tags.includes(item.id)));
  const maxUsage = Math.max(...list.map(usage), 1);

  const addNew = () => create({ name: isProj ? "新项目" : "新标签", color: PALETTE[list.length % 14], keywords: [] });

  return (
    React.createElement("div", { className: "lt-page" },
      React.createElement("div", { className: "lt-rec__toolbar" },
        React.createElement("div", { className: "lt-seg" },
          React.createElement("button", { className: "lt-seg__b" + (isProj ? " is-on" : ""), onClick: () => setTab("projects") }, "项目 " + projects.length),
          React.createElement("button", { className: "lt-seg__b" + (!isProj ? " is-on" : ""), onClick: () => setTab("tags") }, "标签 " + tags.length)),
        React.createElement("div", { style: { flex: 1 } }),
        React.createElement("button", { className: "lt-btn-primary", onClick: addNew },
          React.createElement(Icons.Plus, { width: 17, height: 17 }), isProj ? "新增项目" : "新增标签")
      ),

      React.createElement("div", { className: "lt-mgr" },
        React.createElement("div", { className: "lt-mgr__head" },
          React.createElement("span", null, isProj ? "项目" : "标签"),
          React.createElement("span", null, "关键词自动分类规则"),
          React.createElement("span", null, "本周投入"),
          React.createElement("span", null, "")),
        list.map((item) => {
          const mins = usage(item);
          return React.createElement("div", { key: item.id, className: "lt-mgr__row" },
            React.createElement("div", { className: "lt-mgr__name" },
              React.createElement(Swatch, { color: item.color, onPick: (c) => update(item.id, { color: c }) }),
              React.createElement("input", {
                className: "lt-mgr__input", defaultValue: item.name,
                onBlur: (e) => { if (e.target.value !== item.name) update(item.id, { name: e.target.value }); },
                onKeyDown: (e) => { if (e.key === "Enter") e.target.blur(); },
              })),
            React.createElement(Keywords, { items: item.keywords, onChange: (kw) => update(item.id, { keywords: kw }) }),
            React.createElement("div", { className: "lt-mgr__use" },
              React.createElement("span", { className: "lt-mgr__usebar" },
                React.createElement("span", { style: { width: (mins / maxUsage * 100) + "%", background: item.color } })),
              React.createElement("span", { className: "lt-mgr__usev" }, mins ? LT.fmtDur(mins) : "—"),
              React.createElement("span", { className: "lt-mgr__usep" }, mins ? Math.round(mins / total * 100) + "%" : "")),
            React.createElement("div", { className: "lt-mgr__actions" },
              React.createElement("button", { className: "lt-row__edit", title: "删除", onClick: () => remove(item.id) },
                React.createElement(Icons.Trash, { width: 15, height: 15 }))));
        })
      ),

      React.createElement("div", { className: "lt-rule-hint" },
        React.createElement(Icons.Sparkle, { width: 15, height: 15 }),
        React.createElement("span", null,
          "示例：标题含 ", React.createElement("code", null, "review"), " → 自动加 ",
          React.createElement("strong", null, "#评审"), " 标签；含 ",
          React.createElement("code", null, "周会"), " → 归类到 ", React.createElement("strong", null, "会议"), " 项目。"))
    )
  );
}

export default ProjectsPage;
