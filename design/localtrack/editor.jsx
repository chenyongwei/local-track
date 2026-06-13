/* LocalTrack — 记录编辑器（日历 / 列表共用） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const { Dialog, Button, ProjectDot } = window.TogglTrackDesignSystem_348856;
  const LT = window.LT;
  const PALETTE = Array.from({ length: 14 }, (_, i) => `var(--project-${i + 1})`);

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
    const [cross, setCross] = useState(entry.end < entry.start);
    const [tq, setTq] = useState("");
    const set = (patch) => setD((s) => ({ ...s, ...patch }));
    const dur = cross ? (1440 - d.start) + d.end : d.end - d.start;
    const invalid = !cross && d.end <= d.start;

    const toggleTag = (id) =>
      set({ tags: d.tags.includes(id) ? d.tags.filter((t) => t !== id) : [...d.tags, id] });

    const createTag = () => {
      const name = tq.trim();
      if (!name) return;
      const id = "t_" + Date.now();
      LT.tags.push({ id, name, color: PALETTE[LT.tags.length % 14], keywords: [] });
      set({ tags: [...d.tags, id] });
      setTq("");
    };

    const filteredTags = LT.tags.filter((t) => !tq || t.name.toLowerCase().includes(tq.toLowerCase()));
    const exact = LT.tags.some((t) => t.name === tq.trim());

    const sourceLabel = { manual: "手动录入", wecom: "企业微信", import: "导入" }[d.source] || "手动录入";
    const cstatus = LT.cStatus(d);
    const cInfo = LT.classify(d.description);

    const footer = React.createElement(React.Fragment, null,
      !isNew && React.createElement("button", { className: "lt-del", onClick: () => onDelete(d.id) },
        React.createElement(Icons.Trash, { width: 16, height: 16 }), "删除"),
      React.createElement("div", { style: { flex: 1 } }),
      React.createElement(Button, { variant: "ghost", onClick: onClose }, "取消"),
      React.createElement(Button, { variant: "primary", onClick: () => onSave({ ...d, cross, cstatus: "confirmed" }), disabled: invalid }, "保存")
    );

    return React.createElement(Dialog, {
      open: true, onClose,
      title: isNew ? "新增时间记录" : "编辑时间记录",
      footer, className: "lt-editor",
    },
      React.createElement("div", { className: "lt-field" },
        React.createElement("label", null, "描述"),
        React.createElement("input", {
          className: "lt-input", autoFocus: true, placeholder: "做了什么？",
          value: d.description, onChange: (e) => set({ description: e.target.value }),
        }),
        cInfo.project && React.createElement("div", { className: "lt-clshint" },
          React.createElement(Icons.Sparkle, { width: 13, height: 13 }),
          "可自动归类到 ", React.createElement("strong", null, LT.projectById(cInfo.project).name),
          cInfo.projectReason && "（命中 “" + cInfo.projectReason + "”）",
          React.createElement("button", { className: "lt-clshint__apply", onClick: () => set({ project: cInfo.project, tags: Array.from(new Set([...d.tags, ...cInfo.tags])) }) }, "应用"))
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
        React.createElement("div", { className: "lt-tagsearch" },
          React.createElement(Icons.Search, { width: 14, height: 14 }),
          React.createElement("input", {
            placeholder: "搜索或新建标签…", value: tq,
            onChange: (e) => setTq(e.target.value),
            onKeyDown: (e) => { if (e.key === "Enter" && tq.trim() && !exact) createTag(); },
          }),
          tq.trim() && !exact && React.createElement("button", { className: "lt-tagsearch__new", onClick: createTag },
            React.createElement(Icons.Plus, { width: 13, height: 13 }), "新建 “" + tq.trim() + "”")
        ),
        React.createElement("div", { className: "lt-chipgrid", style: { marginTop: 8 } },
          filteredTags.map((t) =>
            React.createElement("button", {
              key: t.id,
              className: "lt-chip lt-chip--sm" + (d.tags.includes(t.id) ? " is-on" : ""),
              style: d.tags.includes(t.id) ? { borderColor: t.color, background: t.color + "1a", color: "var(--text-primary)" } : null,
              onClick: () => toggleTag(t.id),
            }, "#" + t.name)
          ),
          filteredTags.length === 0 && React.createElement("span", { className: "lt-tagsearch__empty" }, "无匹配标签，回车新建")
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
          React.createElement("label", null, "结束" + (cross ? "（次日）" : "")),
          React.createElement("input", {
            className: "lt-input", type: "time", step: 900, value: toTime(d.end),
            onChange: (e) => set({ end: fromTime(e.target.value) }),
          })
        )
      ),
      React.createElement("label", { className: "lt-crosstoggle" },
        React.createElement("input", { type: "checkbox", checked: cross, onChange: (e) => setCross(e.target.checked) }),
        "跨天记录（结束时间为次日）"),
      React.createElement("div", { className: "lt-editor__foot" },
        React.createElement("span", { className: "lt-editor__dur" + (invalid ? " is-bad" : "") },
          React.createElement(Icons.Clock, { width: 15, height: 15 }),
          invalid ? "结束时间需晚于开始时间" : "时长 " + LT.fmtDur(dur)),
        React.createElement("div", { className: "lt-editor__meta" },
          React.createElement("span", { className: "lt-cls lt-cls--" + cstatus },
            cstatus === "auto" ? "自动分类" : cstatus === "confirmed" ? "已确认" : "手动"),
          React.createElement("span", { className: "lt-src lt-src--" + d.source }, "来源 · " + sourceLabel))
      )
    );
  }

  window.LTEditor = { EntryEditor, toTime, fromTime };
})();
