/* LocalTrack — 设置页（企微同步 · 时间显示 · AI · 数据安全） */
(function () {
  const { useState } = React;
  const Icons = window.LTIcons;
  const { Switch } = window.TogglTrackDesignSystem_348856;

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

    return (
      React.createElement("div", { className: "lt-page lt-setpage" },
        React.createElement(Card, { icon: Icons.Sync, title: "企业微信日历同步", sub: "通过 CalDAV 同步日程，减少会议重复录入" },
          React.createElement(Row, { label: "CalDAV 账号" }, React.createElement(Inp, { defaultValue: "chen.yz@company.com", placeholder: "邮箱账号" })),
          React.createElement(Row, { label: "CalDAV 地址" }, React.createElement(Inp, { defaultValue: "https://caldav.wecom.work/calendar/", placeholder: "服务器地址" })),
          React.createElement(Row, { label: "同步范围", hint: "最近 N 天日程" }, React.createElement(Inp, { type: "number", value: syncDays, style: { width: 90 }, onChange: (e) => setSyncDays(e.target.value) })),
          React.createElement(Row, { label: "冲突处理策略", hint: "本地记录被修改后再次同步" },
            React.createElement(Sel, { value: "ask", onChange: () => {}, options: [{ v: "keep", l: "保留本地修改" }, { v: "wecom", l: "以企业微信为准" }, { v: "ask", l: "每次询问" }] })),
          React.createElement(Row, { label: "同步记录自动分类", hint: "按关键词归类项目与标签" }, React.createElement(Switch, { checked: autoClass, onChange: (e) => setAutoClass(e.target.checked) })),
          React.createElement(Row, { label: "Dry-run 预览模式", hint: "仅预览变更，不写入" }, React.createElement(Switch, { checked: dry, onChange: (e) => setDry(e.target.checked) })),
          React.createElement("div", { className: "lt-set__foot" },
            React.createElement("div", { className: "lt-syncstat" },
              React.createElement("span", { className: "lt-syncstat__dot" }),
              "上次同步 今天 09:12 · 新增 6 · 更新 2 · 无错误"),
            React.createElement("div", { style: { display: "flex", gap: 10 } },
              React.createElement("button", { className: "lt-btn-ghost" }, "预览变更"),
              React.createElement("button", { className: "lt-btn-primary" }, React.createElement(Icons.Sync, { width: 15, height: 15 }), "立即同步")))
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
        )
      )
    );
  }

  window.LTSettingsPage = SettingsPage;
})();
