/* LocalTrack — 记录编辑器（日历 / 列表共用） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const { Dialog, Button, ProjectDot } = window.TogglTrackDesignSystem_348856;
  const LT = window.LT;

  const toTime = (min) => {
    const h = Math.floor(min / 60), m = min % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  };
  const fromTime = (str) => {
    const [h, m] = str.split(":").map(Number);
    return h * 60 + m;
  };

  function EntryEditor({ entry, isNew, onSave, onDelete, onClose }) {
    const [d, setD] = useState(entry);
    const set = (patch) => setD((s) => ({ ...s, ...patch }));
    const proj = LT.projectById(d.project);
    const dur = Math.max(0, d.end - d.start);
    const invalid = d.end <= d.start;

    const toggleTag = (id) =>
      set({ tags: d.tags.includes(id) ? d.tags.filter((t) => t !== id) : [...d.tags, id] });

    const sourceLabel = { manual: "手动录入", wecom: "企业微信", import: "导入" }[d.source] || "手动录入";

    const footer = React.createElement(React.Fragment, null,
      !isNew && React.createElement("button", { className: "lt-del", onClick: () => onDelete(d.id) },
        React.createElement(Icons.Trash, { width: 16, height: 16 }), "删除"),
      React.createElement("div", { style: { flex: 1 } }),
      React.createElement(Button, { variant: "ghost", onClick: onClose }, "取消"),
      React.createElement(Button, { variant: "primary", onClick: () => onSave(d), disabled: invalid }, "保存")
    );

    return React.createElement(Dialog, {
      open: true, onClose,
      title: isNew ? "新增时间记录" : "编辑时间记录",
      footer,
      className: "lt-editor",
    },
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "描述"),
        React.createElement("input", {
          className: "lt-input", autoFocus: true, placeholder: "做了什么？",
          value: d.description, onChange: (e) => set({ description: e.target.value }),
        })
      ),
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "项目"),
        React.createElement("div", { className: "lt-chipgrid" },
          LT.projects.map((p) =>
            React.createElement("button", {
              key: p.id,
              className: "lt-chip" + (d.project === p.id ? " is-on" : ""),
              style: d.project === p.id ? { borderColor: p.color, background: p.color + "1a" } : null,
              onClick: () => set({ project: p.id }),
            },
              React.createElement(ProjectDot, { color: p.color }), p.name)
          )
        )
      ),
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "标签"),
        React.createElement("div", { className: "lt-chipgrid" },
          LT.tags.map((t) =>
            React.createElement("button", {
              key: t.id,
              className: "lt-chip lt-chip--sm" + (d.tags.includes(t.id) ? " is-on" : ""),
              style: d.tags.includes(t.id) ? { borderColor: t.color, background: t.color + "1a", color: "var(--text-primary)" } : null,
              onClick: () => toggleTag(t.id),
            }, "#" + t.name)
          )
        )
      ),
      React.createElement("div", { className: "lt-field-row" },
        React.createElement("div", { className: "lt-field" },
          React.createElement("label", null, "日期"),
          React.createElement("select", {
            className: "lt-input", value: d.day, onChange: (e) => set({ day: Number(e.target.value) }),
          }, LT.dayNames.map((n, i) =>
            React.createElement("option", { key: i, value: i }, n + " " + LT.dayDates[i])))
        ),
        React.createElement("div", { className: "lt-field" },
          React.createElement("label", null, "开始"),
          React.createElement("input", {
            className: "lt-input", type: "time", step: 900, value: toTime(d.start),
            onChange: (e) => set({ start: fromTime(e.target.value) }),
          })
        ),
        React.createElement("div", { className: "lt-field" },
          React.createElement("label", null, "结束"),
          React.createElement("input", {
            className: "lt-input", type: "time", step: 900, value: toTime(d.end),
            onChange: (e) => set({ end: fromTime(e.target.value) }),
          })
        )
      ),
      React.createElement("div", { className: "lt-editor__foot" },
        React.createElement("span", { className: "lt-editor__dur" + (invalid ? " is-bad" : "") },
          React.createElement(Icons.Clock, { width: 15, height: 15 }),
          invalid ? "结束时间需晚于开始时间" : "时长 " + LT.fmtDur(dur)),
        React.createElement("span", { className: "lt-src lt-src--" + d.source }, "来源 · " + sourceLabel)
      )
    );
  }

  window.LTEditor = { EntryEditor, toTime, fromTime };
})();
