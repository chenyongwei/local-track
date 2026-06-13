/* LocalTrack — 项目与标签管理（颜色、关键词规则、使用统计） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { ProjectDot } = window.TogglTrackDesignSystem_348856;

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
          }))
      )
    );
  }

  function ProjectsPage({ entries }) {
    const [tab, setTab] = useState("projects");
    const [projects, setProjects] = useState(() => LT.projects.map((p) => ({ ...p, keywords: [...p.keywords] })));
    const [tags, setTags] = useState(() => LT.tags.map((t) => ({ ...t, keywords: [...t.keywords] })));
    const total = LT.totalMinutes(entries) || 1;

    const upd = (setter, id, patch) => setter((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

    const list = tab === "projects" ? projects : tags;
    const setter = tab === "projects" ? setProjects : setTags;
    const usage = (item) => {
      const mins = tab === "projects"
        ? LT.totalMinutes(entries.filter((e) => e.project === item.id))
        : LT.totalMinutes(entries.filter((e) => e.tags.includes(item.id)));
      return mins;
    };
    const maxUsage = Math.max(...list.map(usage), 1);

    return (
      React.createElement("div", { className: "lt-page" },
        React.createElement("div", { className: "lt-rec__toolbar" },
          React.createElement("div", { className: "lt-seg" },
            React.createElement("button", { className: "lt-seg__b" + (tab === "projects" ? " is-on" : ""), onClick: () => setTab("projects") }, "项目 " + projects.length),
            React.createElement("button", { className: "lt-seg__b" + (tab === "tags" ? " is-on" : ""), onClick: () => setTab("tags") }, "标签 " + tags.length)),
          React.createElement("div", { style: { flex: 1 } }),
          React.createElement("button", { className: "lt-btn-primary" },
            React.createElement(Icons.Plus, { width: 17, height: 17 }), tab === "projects" ? "新增项目" : "新增标签")
        ),

        React.createElement("div", { className: "lt-mgr" },
          React.createElement("div", { className: "lt-mgr__head" },
            React.createElement("span", null, tab === "projects" ? "项目" : "标签"),
            React.createElement("span", null, "关键词自动分类规则"),
            React.createElement("span", null, "本周投入"),
            React.createElement("span", null, "")),
          list.map((item) => {
            const mins = usage(item);
            return React.createElement("div", { key: item.id, className: "lt-mgr__row" },
              React.createElement("div", { className: "lt-mgr__name" },
                React.createElement(Swatch, { color: item.color, onPick: (c) => upd(setter, item.id, { color: c }) }),
                React.createElement("input", {
                  className: "lt-mgr__input", value: item.name,
                  onChange: (e) => upd(setter, item.id, { name: e.target.value }),
                })),
              React.createElement(Keywords, { items: item.keywords, onChange: (kw) => upd(setter, item.id, { keywords: kw }) }),
              React.createElement("div", { className: "lt-mgr__use" },
                React.createElement("span", { className: "lt-mgr__usebar" },
                  React.createElement("span", { style: { width: (mins / maxUsage * 100) + "%", background: item.color } })),
                React.createElement("span", { className: "lt-mgr__usev" }, mins ? LT.fmtDur(mins) : "—"),
                React.createElement("span", { className: "lt-mgr__usep" }, mins ? Math.round(mins / total * 100) + "%" : "")),
              React.createElement("div", { className: "lt-mgr__actions" },
                tab === "projects" && React.createElement("button", { className: "lt-row__edit", title: "归档" }, React.createElement(Icons.Folder, { width: 15, height: 15 })),
                React.createElement("button", { className: "lt-row__edit", title: "删除" }, React.createElement(Icons.Trash, { width: 15, height: 15 }))));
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

  window.LTProjectsPage = ProjectsPage;
})();
