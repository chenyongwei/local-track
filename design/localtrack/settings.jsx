/* LocalTrack — 设置页（多日历同步 · 时间显示 · AI · 数据安全） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { Switch, Dialog, Button, ProjectDot } = window.TogglTrackDesignSystem_348856;

  // 支持的日历来源（企业微信 / Gmail / Outlook·Hotmail）
  const PROVIDERS = [
    { id: "wecom",   name: "企业微信",         kind: "CalDAV",           color: "#07C160", glyph: "企", account: "chen.yz@company.com", last: "今天 09:12" },
    { id: "gmail",   name: "Gmail 日历",       kind: "Google Calendar",  color: "#EA4335", glyph: "G",  account: "chen.yz@gmail.com",    last: "今天 08:50" },
    { id: "outlook", name: "Outlook / Hotmail", kind: "Microsoft 365",    color: "#0F6CBD", glyph: "O",  account: "chen.yz@hotmail.com",  last: null },
  ];
  const providerOf = (id) => PROVIDERS.find((p) => p.id === id) || PROVIDERS[0];

  // 同步预览的示例事件（带来源）
  const SYNC_EVENTS = [
    { title: "每日站会",          source: "wecom",   time: "周一 09:00–09:30", status: "matched",  project: "meet" },
    { title: "架构评审 · 数据迁移", source: "wecom",   time: "周五 09:30–11:00", status: "new",      project: "arch" },
    { title: "跨团队沟通会",       source: "wecom",   time: "周二 16:30–17:30", status: "update",   project: "meet", note: "时间由 17:00 调整为 16:30" },
    { title: "客户对齐会",         source: "wecom",   time: "周三 14:00–15:00", status: "conflict", project: "meet", note: "本地已手动修改，与远端冲突" },
    { title: "系统设计读书会",      source: "gmail",   time: "周四 20:00–21:30", status: "new",      project: "learn" },
    { title: "产品评审 Sync",      source: "gmail",   time: "周二 11:00–12:00", status: "matched",  project: "meet" },
    { title: "团队午餐",          source: "outlook", time: "周五 12:00–13:00", status: "new",      project: "misc" },
    { title: "1:1 · 直属上级",     source: "outlook", time: "周三 17:00–17:30", status: "new",      project: "team" },
  ];
  const SYNC_META = {
    matched:  { label: "已同步", cls: "matched" },
    new:      { label: "新增",   cls: "new" },
    update:   { label: "更新",   cls: "update" },
    conflict: { label: "冲突",   cls: "conflict" },
  };

  function Mark({ p, size }) {
    return React.createElement("span", {
      className: "lt-srcmark",
      style: { background: p.color, width: size || 18, height: size || 18, fontSize: (size ? size * 0.4 : 8) + "px" },
    }, p.glyph);
  }

  function SyncPreviewDialog({ dry, events, onClose }) {
    const cnt = (s) => events.filter((e) => e.status === s).length;
    const applyN = cnt("new") + cnt("update");
    const footer = React.createElement(React.Fragment, null,
      React.createElement("div", { style: { flex: 1, fontSize: ".78rem", color: dry ? "var(--orange-500)" : "var(--text-tertiary)", fontWeight: 600 } },
        dry ? "Dry-run：仅预览，不写入本地" : "冲突按“保留本地修改”策略处理"),
      React.createElement(Button, { variant: "ghost", onClick: onClose }, "关闭"),
      React.createElement(Button, { variant: "primary", disabled: dry || applyN === 0, onClick: onClose }, "应用同步 " + applyN + " 项"));
    return React.createElement(Dialog, { open: true, onClose, title: "同步预览 · 最近 14 天", footer, className: "lt-syncdlg" },
      React.createElement("div", { className: "lt-syncsum" },
        React.createElement("span", { className: "lt-cls lt-syncpill--new" }, "新增 " + cnt("new")),
        React.createElement("span", { className: "lt-cls lt-syncpill--update" }, "更新 " + cnt("update")),
        React.createElement("span", { className: "lt-cls lt-syncpill--conflict" }, "冲突 " + cnt("conflict")),
        React.createElement("span", { className: "lt-cls lt-syncpill--matched" }, "无变化 " + cnt("matched"))),
      events.length === 0
        ? React.createElement("div", { style: { padding: "10px 0", color: "var(--text-secondary)" } }, "没有已连接的日历来源。")
        : events.map((e, i) => {
            const p = LT.projectById(e.project);
            const src = providerOf(e.source);
            const m = SYNC_META[e.status];
            return React.createElement("div", { key: i, className: "lt-syncrow" },
              React.createElement("span", { className: "lt-syncrow__st lt-syncpill--" + m.cls }, m.label),
              React.createElement("div", { className: "lt-syncrow__body" },
                React.createElement("div", { className: "lt-syncrow__title" }, e.title),
                React.createElement("div", { className: "lt-syncrow__meta" },
                  React.createElement("span", { className: "lt-syncrow__source" }, React.createElement(Mark, { p: src }), src.name),
                  " · " + e.time,
                  e.note && React.createElement("span", { className: "lt-syncrow__note" }, " · " + e.note))),
              React.createElement("span", { className: "lt-syncrow__proj" },
                React.createElement(ProjectDot, { color: p.color }), p.name));
          })
    );
  }

  function Card({ icon, title, sub, children }) {
    return (
      React.createElement("div", { className: "lt-set" },
        React.createElement("div", { className: "lt-set__head" },
          React.createElement("div", { className: "lt-set__ic" }, React.createElement(icon, { width: 18, height: 18 })),
          React.createElement("div", null,
            React.createElement("div", { className: "lt-set__t" }, title),
            sub && React.createElement("div", { className: "lt-set__s" }, sub))),
        React.createElement("div", { className: "lt-set__body" }, children)
      )
    );
  }
  function Row({ label, hint, children }) {
    return (
      React.createElement("div", { className: "lt-setrow" },
        React.createElement("div", { className: "lt-setrow__lbl" }, label,
          hint && React.createElement("span", { className: "lt-setrow__hint" }, hint)),
        React.createElement("div", { className: "lt-setrow__ctl" }, children)
      )
    );
  }
  const Inp = (p) => React.createElement("input", Object.assign({ className: "lt-input lt-input--sm" }, p));
  const Sel = ({ value, onChange, options }) =>
    React.createElement("select", { className: "lt-minisel", value, onChange },
      options.map((o) => React.createElement("option", { key: o.v, value: o.v }, o.l)));

  function SettingsPage({ reset }) {
    const [ai, setAi] = useState(true);
    const [model, setModel] = useState("local");
    const [dry, setDry] = useState(true);
    const [autoClass, setAutoClass] = useState(true);
    const [keepReports, setKeepReports] = useState(true);
    const [syncDays, setSyncDays] = useState(14);
    const [sync, setSync] = useState(null);
    const [accts, setAccts] = useState({
      wecom:   { connected: true,  enabled: true },
      gmail:   { connected: true,  enabled: true },
      outlook: { connected: false, enabled: false },
    });

    const setA = (id, patch) => setAccts((a) => ({ ...a, [id]: { ...a[id], ...patch } }));
    const activeIds = PROVIDERS.filter((p) => accts[p.id].connected && accts[p.id].enabled).map((p) => p.id);
    const events = SYNC_EVENTS.filter((e) => activeIds.includes(e.source));
    const connectedCount = PROVIDERS.filter((p) => accts[p.id].connected).length;

    const AccountRow = (p) => {
      const st = accts[p.id];
      return React.createElement("div", { key: p.id, className: "lt-acct" + (st.connected && !st.enabled ? " is-off" : "") },
        React.createElement(Mark, { p, size: 34 }),
        React.createElement("div", { className: "lt-acct__info" },
          React.createElement("div", { className: "lt-acct__name" }, p.name,
            React.createElement("span", { className: "lt-acct__kind" }, p.kind)),
          React.createElement("div", { className: "lt-acct__sub" },
            st.connected ? p.account + (p.last ? " · 上次同步 " + p.last : " · 待首次同步") : "未连接")),
        React.createElement("div", { className: "lt-acct__right" },
          st.connected
            ? React.createElement(React.Fragment, null,
                React.createElement("button", { className: "lt-acct__unlink", onClick: () => setA(p.id, { connected: false, enabled: false }) }, "断开"),
                React.createElement(Switch, { checked: st.enabled, onChange: (e) => setA(p.id, { enabled: e.target.checked }) }))
            : React.createElement("button", { className: "lt-btn-ghost", onClick: () => setA(p.id, { connected: true, enabled: true }) },
                React.createElement(Icons.Plus, { width: 14, height: 14 }), "连接")));
    };

    return (
      React.createElement("div", { className: "lt-page lt-setpage" },
        React.createElement(Card, { icon: Icons.Calendar, title: "日历同步", sub: "连接多个日历来源，自动导入日程并归类，减少重复录入" },
          React.createElement("div", { className: "lt-acctlist" }, PROVIDERS.map(AccountRow)),
          React.createElement(Row, { label: "同步范围", hint: "最近 N 天日程" }, React.createElement(Inp, { type: "number", value: syncDays, style: { width: 90 }, onChange: (e) => setSyncDays(e.target.value) })),
          React.createElement(Row, { label: "冲突处理策略", hint: "本地记录被修改后再次同步" },
            React.createElement(Sel, { value: "keep", onChange: () => {}, options: [{ v: "keep", l: "保留本地修改" }, { v: "remote", l: "以远端为准" }, { v: "ask", l: "每次询问" }] })),
          React.createElement(Row, { label: "同步记录自动分类", hint: "按关键词归类项目与标签" }, React.createElement(Switch, { checked: autoClass, onChange: (e) => setAutoClass(e.target.checked) })),
          React.createElement(Row, { label: "Dry-run 预览模式", hint: "仅预览变更，不写入" }, React.createElement(Switch, { checked: dry, onChange: (e) => setDry(e.target.checked) })),
          React.createElement("div", { className: "lt-set__foot" },
            React.createElement("div", { className: "lt-syncstat" },
              React.createElement("span", { className: "lt-syncstat__dot" }),
              "已连接 " + connectedCount + " 个日历 · 上次同步 今天 09:12 · 无错误"),
            React.createElement("div", { style: { display: "flex", gap: 10 } },
              React.createElement("button", { className: "lt-btn-ghost", onClick: () => setSync("preview") }, "预览变更"),
              React.createElement("button", { className: "lt-btn-primary", onClick: () => setSync("run") }, React.createElement(Icons.Sync, { width: 15, height: 15 }), "全部同步")))
        ),

        React.createElement(Card, { icon: Icons.Clock, title: "时间与显示" },
          React.createElement(Row, { label: "工作时间范围" },
            React.createElement("div", { className: "lt-inline" },
              React.createElement(Inp, { type: "time", defaultValue: "07:00", style: { width: 110 } }),
              React.createElement("span", { className: "lt-dash" }, "至"),
              React.createElement(Inp, { type: "time", defaultValue: "22:00", style: { width: 110 } }))),
          React.createElement(Row, { label: "周起始日" }, React.createElement(Sel, { value: "mon", onChange: () => {}, options: [{ v: "mon", l: "周一" }, { v: "sun", l: "周日" }] })),
          React.createElement(Row, { label: "默认记录时长" }, React.createElement(Sel, { value: "60", onChange: () => {}, options: [{ v: "15", l: "15 分钟" }, { v: "30", l: "30 分钟" }, { v: "60", l: "60 分钟" }] })),
          React.createElement(Row, { label: "默认日历视图" }, React.createElement(Sel, { value: "5", onChange: () => {}, options: [{ v: "5", l: "工作日（5 天）" }, { v: "7", l: "整周（7 天）" }] }))
        ),

        React.createElement(Card, { icon: Icons.Sparkle, title: "AI 分析能力" },
          React.createElement(Row, { label: "启用 AI 分析", hint: "周报、洞察、偏差与建议" }, React.createElement(Switch, { checked: ai, onChange: (e) => setAi(e.target.checked) })),
          React.createElement(Row, { label: "模型来源" },
            React.createElement("div", { className: "lt-radio" },
              React.createElement("button", { className: "lt-radio__b" + (model === "local" ? " is-on" : ""), onClick: () => setModel("local") }, "本地模型"),
              React.createElement("button", { className: "lt-radio__b" + (model === "external" ? " is-on" : ""), onClick: () => setModel("external") }, "外部服务"))),
          model === "external" && React.createElement("div", { className: "lt-warn" },
            React.createElement(Icons.Alert, { width: 16, height: 16 }),
            "启用外部服务后，时间记录与统计摘要将被发送到外部 AI 进行分析。"),
          React.createElement(Row, { label: "保留历史报告", hint: "存储每次生成的周报与复盘" }, React.createElement(Switch, { checked: keepReports, onChange: (e) => setKeepReports(e.target.checked) }))
        ),

        React.createElement(Card, { icon: Icons.Download, title: "数据与安全", sub: "本地优先 · 数据存储在你的设备" },
          React.createElement(Row, { label: "存储位置", hint: "SQLite 本地数据库" }, React.createElement(Inp, { defaultValue: "~/LocalTrack/track.db", readOnly: true })),
          React.createElement(Row, { label: "导出数据", hint: "可指定日期范围" },
            React.createElement("div", { style: { display: "flex", gap: 8 } },
              React.createElement("button", { className: "lt-btn-ghost" }, React.createElement(Icons.Download, { width: 14, height: 14 }), "CSV"),
              React.createElement("button", { className: "lt-btn-ghost" }, React.createElement(Icons.Download, { width: 14, height: 14 }), "XLSX"))),
          React.createElement(Row, { label: "备份与恢复" },
            React.createElement("div", { style: { display: "flex", gap: 8 } },
              React.createElement("button", { className: "lt-btn-ghost" }, "立即备份"),
              React.createElement("button", { className: "lt-btn-ghost" }, "从备份恢复"))),
          React.createElement(Row, { label: "演示数据", hint: "重置为初始的一周示例" },
            React.createElement("button", { className: "lt-btn-ghost", onClick: reset }, "重置演示数据"))
        ),
        sync && React.createElement(SyncPreviewDialog, { dry, events, onClose: () => setSync(null) })
      )
    );
  }

  window.LTSettingsPage = SettingsPage;
})();
