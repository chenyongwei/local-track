/* LocalTrack — 应用外壳：侧边栏 + 顶栏计时器 */
import React, { useState, useEffect, useRef } from "react";
import { Icons } from "../icons.jsx";
import { ProjectDot } from "../ds.jsx";
import { LT } from "../lt.js";

export const NAV = [
  { id: "calendar",  label: "日历",     icon: Icons.Calendar },
  { id: "records",   label: "时间记录", icon: Icons.List },
  { id: "goals",     label: "目标",     icon: Icons.Target },
  { id: "identity",  label: "身份职责", icon: Icons.Compass },
  { id: "analytics", label: "统计分析", icon: Icons.Chart },
  { id: "projects",  label: "项目标签", icon: Icons.Folder },
  { id: "settings",  label: "设置",     icon: Icons.Settings },
];

export function Sidebar({ page, setPage, light, user, onLogout }) {
  const u = user || {};
  const avatar = String(u.name || u.email || "?").trim().charAt(0).toUpperCase();
  return (
    React.createElement("aside", { className: "lt-side" + (light ? " is-light" : "") },
      React.createElement("div", { className: "lt-brand" },
        React.createElement("div", { className: "lt-brand__mark" },
          React.createElement(Icons.Clock, { width: 22, height: 22, strokeWidth: 2.2 })),
        React.createElement("div", { className: "lt-brand__name" },
          "LocalTrack",
          React.createElement("span", null, "本地时间分析"))
      ),
      React.createElement("nav", { className: "lt-nav" },
        NAV.map((n) =>
          React.createElement("button", {
            key: n.id,
            className: "lt-nav__item" + (page === n.id ? " is-active" : ""),
            onClick: () => setPage(n.id),
          },
            React.createElement(n.icon, { width: 19, height: 19 }),
            React.createElement("span", null, n.label))
        )
      ),
      React.createElement("div", { className: "lt-side__foot" },
        React.createElement("div", { className: "lt-localpill" },
          React.createElement("span", { className: "lt-localpill__dot" }),
          "本地存储 · SQLite"),
        React.createElement("div", { className: "lt-user" },
          React.createElement("div", { className: "lt-user__av" }, avatar),
          React.createElement("div", { className: "lt-user__meta" },
            React.createElement("div", { className: "lt-user__name" }, u.name || "未登录"),
            React.createElement("div", { className: "lt-user__role", title: u.email }, u.email || "")),
          onLogout && React.createElement("button", { className: "lt-user__logout", onClick: onLogout, title: "退出登录", "aria-label": "退出登录" },
            React.createElement(Icons.Logout, { width: 16, height: 16 })))
      )
    )
  );
}

// ---- 顶栏计时器 ----
function TopTimer({ onStop }) {
  const [running, setRunning] = useState(false);
  const [secs, setSecs] = useState(0);
  const [desc, setDesc] = useState("");
  const [proj, setProj] = useState(() => LT.projectById("dev") || LT.projects[0] || null);
  const [pickOpen, setPickOpen] = useState(false);
  const tick = useRef(null);

  useEffect(() => {
    if (running) {
      tick.current = setInterval(() => setSecs((s) => s + 1), 1000);
      return () => clearInterval(tick.current);
    }
  }, [running]);

  const fmt = (s) => {
    const hh = String(Math.floor(s / 3600)).padStart(2, "0");
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return hh + ":" + mm + ":" + ss;
  };

  const start = () => setRunning(true);
  const stop = () => {
    setRunning(false);
    if (onStop && secs > 0) onStop({ desc: desc || "(无描述)", project: proj, secs });
    setSecs(0); setDesc("");
  };

  return (
    React.createElement("div", { className: "lt-timer" + (running ? " is-running" : "") },
      React.createElement("input", {
        className: "lt-timer__desc",
        placeholder: "现在在做什么？",
        value: desc,
        onChange: (e) => setDesc(e.target.value),
        onKeyDown: (e) => { if (e.key === "Enter" && !running) start(); },
      }),
      React.createElement("div", { className: "lt-timer__projwrap" },
        React.createElement("button", {
          className: "lt-timer__proj",
          onClick: () => setPickOpen((o) => !o),
          type: "button",
        },
          proj
            ? React.createElement(React.Fragment, null,
                React.createElement(ProjectDot, { color: proj.color }), " ", proj.name)
            : React.createElement(React.Fragment, null,
                React.createElement(Icons.Plus, { width: 15, height: 15 }), " 项目")
        ),
        pickOpen && React.createElement("div", { className: "lt-pick" },
          LT.projects.map((p) =>
            React.createElement("button", {
              key: p.id, className: "lt-pick__item",
              onClick: () => { setProj(p); setPickOpen(false); },
            },
              React.createElement(ProjectDot, { color: p.color }), p.name)
          )
        )
      ),
      React.createElement("span", { className: "lt-timer__dur" }, fmt(secs)),
      running
        ? React.createElement("button", { className: "lt-timer__btn is-stop", onClick: stop, "aria-label": "停止" },
            React.createElement("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "currentColor" },
              React.createElement("rect", { x: 6, y: 6, width: 12, height: 12, rx: 2 })))
        : React.createElement("button", { className: "lt-timer__btn is-start", onClick: start, "aria-label": "开始" },
            React.createElement("svg", { width: 17, height: 17, viewBox: "0 0 24 24", fill: "currentColor" },
              React.createElement("path", { d: "M8 5v14l11-7z" })))
    )
  );
}

export function Topbar({ title, subtitle, onStop, right }) {
  return (
    React.createElement("header", { className: "lt-top" },
      React.createElement("div", { className: "lt-top__head" },
        React.createElement("h1", { className: "lt-top__title" }, title),
        subtitle && React.createElement("span", { className: "lt-top__sub" }, subtitle)),
      React.createElement("div", { className: "lt-top__timer" },
        React.createElement(TopTimer, { onStop })),
      right && React.createElement("div", { className: "lt-top__right" }, right)
    )
  );
}

export default { Sidebar, Topbar, NAV };
