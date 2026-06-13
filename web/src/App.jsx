/* LocalTrack — 应用根组件 */
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar } from "./components/Shell.jsx";
import { AuthScreen } from "./components/AuthScreen.jsx";
import { Tweaks } from "./tweaks.jsx";
import { useData } from "./DataContext.jsx";
import { CalendarPage } from "./pages/Calendar.jsx";
import { RecordsPage } from "./pages/Records.jsx";
import { GoalsPage } from "./pages/Goals.jsx";
import { IdentityPage } from "./pages/Identity.jsx";
import { AnalyticsPage } from "./pages/Analytics.jsx";
import { ProjectsPage } from "./pages/Projects.jsx";
import { SettingsPage } from "./pages/Settings.jsx";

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
const DEFAULT_APPEARANCE = { accent: "#E57CD8", sidebar: "深色", density: "舒适" };

const PAGES = {
  calendar: CalendarPage, records: RecordsPage, goals: GoalsPage,
  identity: IdentityPage, analytics: AnalyticsPage,
  projects: ProjectsPage, settings: SettingsPage,
};

function Splash({ error, onRetry }) {
  return (
    <div className="lt-splash">
      <div className="lt-splash__mark">
        <svg width="44" height="44" viewBox="0 0 100 100">
          <rect width="100" height="100" rx="23" fill="#2C1338" />
          <circle cx="50" cy="50" r="26" fill="none" stroke="#E57CD8" strokeWidth="6" />
          <path d="M50 34v16l11 7" fill="none" stroke="#FFDE91" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {error ? (
        <>
          <div className="lt-splash__msg">无法连接到后端服务</div>
          <div className="lt-splash__sub">{String(error)}</div>
          <button className="lt-btn-primary" onClick={onRetry} style={{ marginTop: 16 }}>重试</button>
        </>
      ) : (
        <div className="lt-splash__msg">正在加载本地数据…</div>
      )}
    </div>
  );
}

export function App() {
  const data = useData();
  const { ready, error, authChecked, user, logout, entries, settings, createEntry, updateEntry, deleteEntry, reset, reload } = data;
  const [page, setPage] = useState(() => localStorage.getItem("lt_page") || "calendar");

  useEffect(() => { localStorage.setItem("lt_page", page); }, [page]);

  if (error) return <Splash error={error} onRetry={reload} />;
  if (!authChecked) return <Splash />;
  if (!user) return <AuthScreen />;
  if (!ready) return <Splash />;

  const appearance = { ...DEFAULT_APPEARANCE, ...(settings.appearance || {}) };
  const setTweak = (k, v) => data.saveSettings({ appearance: { ...appearance, [k]: v } });

  const onUpdate = (id, patch) => updateEntry(id, patch);
  const onCreate = (entry) => createEntry(entry);
  const onDelete = (id) => deleteEntry(id);

  const onTimerStop = ({ desc, project, secs }) => {
    const now = 16 * 60 + 40;
    const dur = Math.max(15, Math.round(secs / 60));
    const firstProj = (data.projects[0] && data.projects[0].id) || "dev";
    createEntry({ day: 2, start: now, end: now + dur, description: desc, project: project ? project.id : firstProj, tags: [], source: "manual" });
    setPage("records");
  };

  const meta = PAGE_META[page];
  const Page = PAGES[page];
  const pageProps = { entries, onUpdate, onCreate, onDelete, setPage, reset };

  const accentVars = (ACCENTS[appearance.accent] || ACCENTS["#E57CD8"]).v;
  const rootClass = "lt-app" + (appearance.density === "紧凑" ? " lt-density-compact" : "");

  return (
    <div className={rootClass} style={accentVars}>
      <Sidebar page={page} setPage={setPage} light={appearance.sidebar === "浅色"} user={user} onLogout={logout} />
      <main className="lt-main">
        <Topbar title={meta.title} subtitle={meta.sub} onStop={onTimerStop} />
        <div className="lt-body">
          {Page ? <Page {...pageProps} /> : <div className="lt-empty">敬请期待</div>}
        </div>
      </main>
      <Tweaks tweaks={appearance} setTweak={setTweak} accents={Object.keys(ACCENTS)} />
    </div>
  );
}

export default App;
