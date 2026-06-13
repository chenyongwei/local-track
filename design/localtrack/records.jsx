/* LocalTrack — 时间记录页（按天分组列表 + 筛选 + 编辑） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { EntryEditor } = window.LTEditor;
  const { ProjectDot, Tag } = window.TogglTrackDesignSystem_348856;

  const SOURCE = { manual: "手动", wecom: "企业微信", import: "导入" };

  function Row({ e, onClick }) {
    const proj = LT.projectById(e.project);
    return (
      React.createElement("div", { className: "lt-row", onClick },
        React.createElement("div", { className: "lt-row__time" },
          LT.fmtClock(e.start), React.createElement("span", null, LT.fmtClock(e.end))),
        React.createElement("div", { className: "lt-row__bar", style: { background: proj.color } }),
        React.createElement("div", { className: "lt-row__main" },
          React.createElement("div", { className: "lt-row__desc" }, e.description || "(无描述)"),
          React.createElement("div", { className: "lt-row__meta" },
            React.createElement("span", { className: "lt-row__proj", style: { color: proj.color } },
              React.createElement(ProjectDot, { color: proj.color }), proj.name),
            e.tags.map((t) => {
              const tag = LT.tagById(t);
              return React.createElement("span", { key: t, className: "lt-row__tag" }, "#" + (tag ? tag.name : t));
            }))
        ),
        e.source !== "manual" && React.createElement("span", { className: "lt-row__src lt-src--" + e.source },
          e.source === "wecom" && React.createElement(Icons.Sync, { width: 12, height: 12 }), SOURCE[e.source]),
        React.createElement("span", { className: "lt-row__dur" }, LT.fmtDur(e.end - e.start)),
        React.createElement("button", { className: "lt-row__edit", "aria-label": "编辑" },
          React.createElement(Icons.Edit, { width: 16, height: 16 }))
      )
    );
  }

  function RecordsPage({ entries, onUpdate, onCreate, onDelete }) {
    const [editing, setEditing] = useState(null);
    const [isNew, setIsNew] = useState(false);
    const [q, setQ] = useState("");
    const [proj, setProj] = useState("all");
    const [src, setSrc] = useState("all");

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
      setEditing({ id: "e" + Date.now(), day: 2, start: 1000, end: 1060, description: "", project: "dev", tags: [], source: "manual" });
    };
    const save = (data) => { if (isNew) onCreate(data); else onUpdate(data.id, data); setEditing(null); };
    const del = (id) => { onDelete(id); setEditing(null); };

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
          React.createElement("button", { className: "lt-btn-primary", onClick: openNew },
            React.createElement(Icons.Plus, { width: 17, height: 17 }), "新增记录")
        ),

        days.length === 0 && React.createElement("div", { className: "lt-empty" }, "没有匹配的记录"),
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

        editing && React.createElement(EntryEditor, { entry: editing, isNew, onSave: save, onDelete: del, onClose: () => setEditing(null) })
      )
    );
  }

  window.LTRecordsPage = RecordsPage;
})();
