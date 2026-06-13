/* LocalTrack — 应用根组件 + Tweaks */
(function () {
  const { useState, useEffect } = React;
  const { Sidebar, Topbar } = window.LTShell;
  const { useTweaks, TweaksPanel, TweakSection, TweakColor, TweakRadio } = window;
  const LT = window.LT;

  const PAGE_META = {
    calendar:  { title: "日历",     sub: "周视图 · 时间块" },
    records:   { title: "时间记录", sub: "录入与回看" },
    goals:     { title: "目标",     sub: "投入约束与进度" },
    identity:  { title: "身份职责", sub: "角色定位匹配" },
    analytics: { title: "统计分析", sub: "趋势与 AI 洞察" },
    projects:  { title: "项目标签", sub: "分类与规则" },
    settings:  { title: "设置",     sub: "同步 · AI · 数据" },
  };

  // 强调色方案（覆盖 pink 色阶 + on-primary 文本色）
  const ACCENTS = {
    "#E57CD8": { name: "Toggl 粉", v: { "--pink-100": "#FCECFB", "--pink-200": "#FADCF7", "--pink-300": "#F4C5EF", "--pink-400": "#EDA3E4", "--pink-500": "#E57CD8", "--pink-600": "#CE5FBF", "--pink-700": "#B14FA6", "--color-on-primary": "#2C1338" } },
    "#0B83D9": { name: "海洋蓝", v: { "--pink-100": "#E7F3FC", "--pink-200": "#CFE7F9", "--pink-300": "#9ACDF0", "--pink-400": "#4FA8E6", "--pink-500": "#0B83D9", "--pink-600": "#0A6FB5", "--pink-700": "#085A93", "--color-on-primary": "#FFFFFF" } },
    "#2DA608": { name: "森林绿", v: { "--pink-100": "#E7F6E2", "--pink-200": "#CFEEC7", "--pink-300": "#A3DD95", "--pink-400": "#62C34A", "--pink-500": "#2DA608", "--pink-600": "#258A06", "--pink-700": "#1D6E05", "--color-on-primary": "#FFFFFF" } },
    "#9E5BD9": { name: "葡萄紫", v: { "--pink-100": "#F3EBFB", "--pink-200": "#E8D9F7", "--pink-300": "#D6BBF0", "--pink-400": "#BB8CE6", "--pink-500": "#9E5BD9", "--pink-600": "#8845C4", "--pink-700": "#6F37A0", "--color-on-primary": "#FFFFFF" } },
  };

  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "accent": "#E57CD8",
    "sidebar": "深色",
    "density": "舒适"
  }/*EDITMODE-END*/;

  function App() {
    const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
    const [page, setPage] = useState(() => localStorage.getItem("lt_page") || "calendar");
    const [entries, setEntries] = useState(() => {
      try { const s = localStorage.getItem("lt_entries"); if (s) return JSON.parse(s); } catch (e) {}
      return LT.entries;
    });

    useEffect(() => { localStorage.setItem("lt_page", page); }, [page]);
    useEffect(() => { try { localStorage.setItem("lt_entries", JSON.stringify(entries)); } catch (e) {} }, [entries]);

    const onUpdate = (id, patch) => setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    const onCreate = (entry) => setEntries((es) => [...es, entry]);
    const onDelete = (id) => setEntries((es) => es.filter((e) => e.id !== id));

    const onTimerStop = ({ desc, project, secs }) => {
      const now = 16 * 60 + 40;
      const dur = Math.max(15, Math.round(secs / 60));
      onCreate({ id: "e" + Date.now(), day: 2, start: now, end: now + dur, description: desc, project: project ? project.id : "dev", tags: [], source: "manual" });
      setPage("records");
    };
    const reset = () => setEntries(LT.entries.map((e) => ({ ...e })));

    const meta = PAGE_META[page];
    const Page = {
      calendar: window.LTCalendarPage, records: window.LTRecordsPage, goals: window.LTGoalsPage,
      identity: window.LTIdentityPage, analytics: window.LTAnalyticsPage,
      projects: window.LTProjectsPage, settings: window.LTSettingsPage,
    }[page];
    const pageProps = { entries, onUpdate, onCreate, onDelete, setPage, reset };

    const accentVars = (ACCENTS[t.accent] || ACCENTS["#E57CD8"]).v;
    const rootClass = "lt-app" + (t.density === "紧凑" ? " lt-density-compact" : "");

    return (
      React.createElement("div", { className: rootClass, style: accentVars },
        React.createElement(Sidebar, { page, setPage, light: t.sidebar === "浅色" }),
        React.createElement("main", { className: "lt-main" },
          React.createElement(Topbar, { title: meta.title, subtitle: meta.sub, onStop: onTimerStop }),
          React.createElement("div", { className: "lt-body" },
            Page ? React.createElement(Page, pageProps) : React.createElement("div", { className: "lt-empty" }, "敬请期待"))
        ),
        React.createElement(TweaksPanel, { title: "Tweaks" },
          React.createElement(TweakSection, { label: "外观" }),
          React.createElement(TweakColor, {
            label: "强调色", value: t.accent,
            options: ["#E57CD8", "#0B83D9", "#2DA608", "#9E5BD9"],
            onChange: (v) => setTweak("accent", v),
          }),
          React.createElement(TweakRadio, {
            label: "侧边栏", value: t.sidebar, options: ["深色", "浅色"],
            onChange: (v) => setTweak("sidebar", v),
          }),
          React.createElement(TweakRadio, {
            label: "信息密度", value: t.density, options: ["舒适", "紧凑"],
            onChange: (v) => setTweak("density", v),
          })
        )
      )
    );
  }

  window.LTApp = App;
})();
