/* LocalTrack — 目标编辑器（新增目标） */
import React, { useState } from "react";
import { Dialog, Button } from "../ds.jsx";
import { LT } from "../lt.js";

export function GoalEditor({ onSave, onClose }) {
  const [name, setName] = useState("");
  const [scopeType, setScopeType] = useState("project");
  const [scopeId, setScopeId] = useState(() => (LT.projects[0] && LT.projects[0].id) || "");
  const [kind, setKind] = useState("min");
  const [period, setPeriod] = useState("weekly");
  const [hours, setHours] = useState(4);
  const [rmin, setRmin] = useState(3);
  const [rmax, setRmax] = useState(8);
  const [busy, setBusy] = useState(false);

  const opts = scopeType === "project" ? LT.projects : LT.tags;
  const onScopeType = (t) => { setScopeType(t); const list = t === "project" ? LT.projects : LT.tags; setScopeId((list[0] && list[0].id) || ""); };

  const invalid = !name.trim() || !scopeId || (kind === "range" ? !(Number(rmax) > Number(rmin) && Number(rmin) >= 0) : !(Number(hours) > 0));

  const save = async () => {
    if (invalid || busy) return;
    setBusy(true);
    const g = { name: name.trim(), period, kind, scope: { type: scopeType, id: scopeId }, enabled: true, trend: [0, 0, 0] };
    if (kind === "range") { g.min = Number(rmin); g.max = Number(rmax); g.hours = null; }
    else { g.hours = Number(hours); g.min = null; g.max = null; }
    try { await onSave(g); } finally { setBusy(false); }
  };

  const footer = React.createElement(React.Fragment, null,
    React.createElement("div", { style: { flex: 1 } }),
    React.createElement(Button, { variant: "ghost", onClick: onClose }, "取消"),
    React.createElement(Button, { variant: "primary", disabled: invalid || busy, onClick: save }, "创建目标"));

  return React.createElement(Dialog, { open: true, onClose, title: "新增目标", footer, className: "lt-editor" },
    React.createElement("div", { className: "lt-field" },
      React.createElement("label", null, "名称"),
      React.createElement("input", { className: "lt-input", autoFocus: true, placeholder: "如：每周深度工作", value: name, onChange: (e) => setName(e.target.value) })),
    React.createElement("div", { className: "lt-field" },
      React.createElement("label", null, "范围"),
      React.createElement("div", { className: "lt-seg", style: { marginBottom: 8, alignSelf: "flex-start" } },
        React.createElement("button", { className: "lt-seg__b" + (scopeType === "project" ? " is-on" : ""), onClick: () => onScopeType("project") }, "项目"),
        React.createElement("button", { className: "lt-seg__b" + (scopeType === "tag" ? " is-on" : ""), onClick: () => onScopeType("tag") }, "标签")),
      React.createElement("select", { className: "lt-input", value: scopeId, onChange: (e) => setScopeId(e.target.value) },
        opts.map((o) => React.createElement("option", { key: o.id, value: o.id }, scopeType === "tag" ? "#" + o.name : o.name)))),
    React.createElement("div", { className: "lt-field-row" },
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "周期"),
        React.createElement("select", { className: "lt-input", value: period, onChange: (e) => setPeriod(e.target.value) },
          React.createElement("option", { value: "weekly" }, "每周"),
          React.createElement("option", { value: "monthly" }, "每月"))),
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "类型"),
        React.createElement("select", { className: "lt-input", value: kind, onChange: (e) => setKind(e.target.value) },
          React.createElement("option", { value: "min" }, "最低"),
          React.createElement("option", { value: "max" }, "最高"),
          React.createElement("option", { value: "range" }, "区间"))),
      kind === "range"
        ? React.createElement("div", { className: "lt-field" },
            React.createElement("label", null, "区间(小时)"),
            React.createElement("div", { className: "lt-inline" },
              React.createElement("input", { className: "lt-input", type: "number", min: "0", value: rmin, onChange: (e) => setRmin(e.target.value) }),
              React.createElement("span", { className: "lt-dash" }, "–"),
              React.createElement("input", { className: "lt-input", type: "number", min: "0", value: rmax, onChange: (e) => setRmax(e.target.value) })))
        : React.createElement("div", { className: "lt-field" },
            React.createElement("label", null, "目标(小时)"),
            React.createElement("input", { className: "lt-input", type: "number", min: "0", step: "0.5", value: hours, onChange: (e) => setHours(e.target.value) }))));
}

export default GoalEditor;
