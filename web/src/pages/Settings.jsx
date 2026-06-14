/* LocalTrack — 设置页（多日历同步 · .ics 导入 · 时间显示 · AI · 数据安全） */
import React, { useRef, useState } from "react";
import { Icons } from "../icons.jsx";
import { LT } from "../lt.js";
import { Switch, Dialog, Button, ProjectDot } from "../ds.jsx";
import { useData } from "../DataContext.jsx";
import { api } from "../api.js";

const toMin = (s) => { const [h, m] = String(s).split(":").map(Number); return h * 60 + m; };
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

const SYNC_META = {
  matched:  { label: "无变化", cls: "matched" },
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

function SyncPreviewDialog({ title, dry, result, accounts, onApply, onClose }) {
  const events = result.events || [];
  const summary = result.summary || {};
  const providerOf = (src) => accounts.find((a) => a.id === src) || { color: "#837990", glyph: "IC", name: ".ics 导入" };
  const timeLabel = (e) => `${LT.dayNames[e.day]} ${LT.fmtClock(e.start)}–${LT.fmtClock(e.end)}`;
  const applyN = (summary.new || 0) + (summary.update || 0);

  const footer = React.createElement(React.Fragment, null,
    React.createElement("div", { style: { flex: 1, fontSize: ".78rem", color: dry ? "var(--orange-500)" : "var(--text-tertiary)", fontWeight: 600 } },
      dry ? "Dry-run：仅预览，不写入本地" : "冲突按“保留本地修改”策略处理"),
    React.createElement(Button, { variant: "ghost", onClick: onClose }, "关闭"),
    React.createElement(Button, { variant: "primary", disabled: dry || applyN === 0, onClick: onApply }, "应用同步 " + applyN + " 项"));

  return React.createElement(Dialog, { open: true, onClose, title, footer, className: "lt-syncdlg" },
    React.createElement("div", { className: "lt-syncsum" },
      React.createElement("span", { className: "lt-cls lt-syncpill--new" }, "新增 " + (summary.new || 0)),
      React.createElement("span", { className: "lt-cls lt-syncpill--update" }, "更新 " + (summary.update || 0)),
      React.createElement("span", { className: "lt-cls lt-syncpill--conflict" }, "冲突 " + (summary.conflict || 0)),
      React.createElement("span", { className: "lt-cls lt-syncpill--matched" }, "无变化 " + (summary.matched || 0))),
    events.length === 0
      ? React.createElement("div", { style: { padding: "10px 0", color: "var(--text-secondary)" } }, "没有可同步的事件。")
      : events.map((e, i) => {
          const p = e.project ? LT.projectById(e.project) : null;
          const src = providerOf(e.source);
          const m = SYNC_META[e.status] || { label: e.status, cls: "matched" };
          return React.createElement("div", { key: i, className: "lt-syncrow" },
            React.createElement("span", { className: "lt-syncrow__st lt-syncpill--" + m.cls }, m.label),
            React.createElement("div", { className: "lt-syncrow__body" },
              React.createElement("div", { className: "lt-syncrow__title" }, e.title),
              React.createElement("div", { className: "lt-syncrow__meta" },
                React.createElement("span", { className: "lt-syncrow__source" }, React.createElement(Mark, { p: src }), src.name),
                " · " + timeLabel(e),
                e.note && React.createElement("span", { className: "lt-syncrow__note" }, " · " + e.note))),
            p && React.createElement("span", { className: "lt-syncrow__proj" },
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

export function SettingsPage({ reset }) {
  const { settings, saveSettings, accounts, updateAccount, reloadEntries, createSample } = useData();
  const ai = settings.ai || { enabled: true, model: "local", keepReports: true };
  const sync = settings.sync || { rangeDays: 14, conflictStrategy: "keep", autoClassify: true, dryRun: true };

  const [dlg, setDlg] = useState(null); // { title, dry, result, kind, ics? }
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const restoreRef = useRef(null);

  const connectedCount = accounts.filter((a) => a.connected).length;
  const lastSync = accounts.find((a) => a.connected && a.last)?.last || "尚未同步";

  // 示例提供方同步
  const openSamplePreview = async () => {
    const result = await api.syncPreview();
    setDlg({ title: "同步预览 · 最近 14 天", dry: !!sync.dryRun, result, kind: "sample" });
  };
  const runSample = async () => {
    const result = await api.syncPreview();
    setDlg({ title: "同步预览 · 最近 14 天", dry: !!sync.dryRun, result, kind: "sample" });
  };
  // .ics 导入
  const onPickIcs = async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    const text = await file.text();
    const result = await api.icsPreview(text, "import");
    setDlg({ title: `.ics 导入预览 · ${file.name}`, dry: !!sync.dryRun, result, kind: "ics", ics: text });
  };
  const applyDlg = async () => {
    if (!dlg || busy) return;
    setBusy(true);
    try {
      if (dlg.kind === "ics") await api.icsApply(dlg.ics, "import", false);
      else await api.syncRun(false);
      await reloadEntries();
      setDlg(null);
    } finally { setBusy(false); }
  };

  const AccountRow = (p) => (
    React.createElement("div", { key: p.id, className: "lt-acct" + (p.connected && !p.enabled ? " is-off" : "") },
      React.createElement(Mark, { p, size: 34 }),
      React.createElement("div", { className: "lt-acct__info" },
        React.createElement("div", { className: "lt-acct__name" }, p.name,
          React.createElement("span", { className: "lt-acct__kind" }, p.kind)),
        React.createElement("div", { className: "lt-acct__sub" },
          p.connected ? p.account + (p.last ? " · 上次同步 " + p.last : " · 待首次同步") : "未连接")),
      React.createElement("div", { className: "lt-acct__right" },
        p.connected
          ? React.createElement(React.Fragment, null,
              React.createElement("button", { className: "lt-acct__unlink", onClick: () => updateAccount(p.id, { connected: false, enabled: false }) }, "断开"),
              React.createElement(Switch, { checked: p.enabled, onChange: (e) => updateAccount(p.id, { enabled: e.target.checked }) }))
          : React.createElement("button", { className: "lt-btn-ghost", onClick: () => updateAccount(p.id, { connected: true, enabled: true }) },
              React.createElement(Icons.Plus, { width: 14, height: 14 }), "连接")))
  );

  return (
    React.createElement("div", { className: "lt-page lt-setpage" },
      React.createElement(Card, { icon: Icons.Calendar, title: "日历同步", sub: "连接多个日历来源，自动导入日程并归类，减少重复录入" },
        React.createElement("div", { className: "lt-acctlist" }, accounts.map(AccountRow)),
        React.createElement(Row, { label: "同步范围", hint: "最近 N 天日程" },
          React.createElement(Inp, { type: "number", value: sync.rangeDays, style: { width: 90 }, onChange: (e) => saveSettings({ sync: { rangeDays: Number(e.target.value) } }) })),
        React.createElement(Row, { label: "冲突处理策略", hint: "本地记录被修改后再次同步" },
          React.createElement(Sel, { value: sync.conflictStrategy, onChange: (e) => saveSettings({ sync: { conflictStrategy: e.target.value } }), options: [{ v: "keep", l: "保留本地修改" }, { v: "remote", l: "以远端为准" }, { v: "ask", l: "每次询问" }] })),
        React.createElement(Row, { label: "同步记录自动分类", hint: "按关键词归类项目与标签" },
          React.createElement(Switch, { checked: sync.autoClassify !== false, onChange: (e) => saveSettings({ sync: { autoClassify: e.target.checked } }) })),
        React.createElement(Row, { label: "Dry-run 预览模式", hint: "仅预览变更，不写入" },
          React.createElement(Switch, { checked: !!sync.dryRun, onChange: (e) => saveSettings({ sync: { dryRun: e.target.checked } }) })),
        React.createElement("div", { className: "lt-set__foot" },
          React.createElement("div", { className: "lt-syncstat" },
            React.createElement("span", { className: "lt-syncstat__dot" }),
            "已连接 " + connectedCount + " 个日历 · 上次同步 " + lastSync + " · 无错误"),
          React.createElement("div", { style: { display: "flex", gap: 10 } },
            React.createElement("input", { ref: fileRef, type: "file", accept: ".ics,text/calendar", style: { display: "none" }, onChange: onPickIcs }),
            React.createElement("button", { className: "lt-btn-ghost", onClick: () => fileRef.current && fileRef.current.click() },
              React.createElement(Icons.Upload, { width: 15, height: 15 }), "导入 .ics"),
            React.createElement("button", { className: "lt-btn-ghost", onClick: openSamplePreview }, "预览变更"),
            React.createElement("button", { className: "lt-btn-primary", onClick: runSample }, React.createElement(Icons.Sync, { width: 15, height: 15 }), "全部同步")))
      ),

      React.createElement(Card, { icon: Icons.Clock, title: "时间与显示" },
        React.createElement(Row, { label: "工作时间范围" },
          React.createElement("div", { className: "lt-inline" },
            React.createElement(Inp, { type: "time", value: toHHMM(settings.workStart ?? 420), style: { width: 110 }, onChange: (e) => saveSettings({ workStart: toMin(e.target.value) }) }),
            React.createElement("span", { className: "lt-dash" }, "至"),
            React.createElement(Inp, { type: "time", value: toHHMM(settings.workEnd ?? 1320), style: { width: 110 }, onChange: (e) => saveSettings({ workEnd: toMin(e.target.value) }) }))),
        React.createElement(Row, { label: "周起始日" },
          React.createElement(Sel, { value: settings.weekStart || "mon", onChange: (e) => saveSettings({ weekStart: e.target.value }), options: [{ v: "mon", l: "周一" }, { v: "sun", l: "周日" }] })),
        React.createElement(Row, { label: "默认记录时长" },
          React.createElement(Sel, { value: String(settings.defaultDuration || 60), onChange: (e) => saveSettings({ defaultDuration: Number(e.target.value) }), options: [{ v: "15", l: "15 分钟" }, { v: "30", l: "30 分钟" }, { v: "60", l: "60 分钟" }] })),
        React.createElement(Row, { label: "默认日历视图" },
          React.createElement(Sel, { value: String(settings.defaultView || 5), onChange: (e) => saveSettings({ defaultView: Number(e.target.value) }), options: [{ v: "5", l: "工作日（5 天）" }, { v: "7", l: "整周（7 天）" }] }))
      ),

      React.createElement(Card, { icon: Icons.Sparkle, title: "AI 分析能力" },
        React.createElement(Row, { label: "启用 AI 分析", hint: "周报、洞察、偏差与建议" },
          React.createElement(Switch, { checked: ai.enabled !== false, onChange: (e) => saveSettings({ ai: { enabled: e.target.checked } }) })),
        React.createElement(Row, { label: "模型来源" },
          React.createElement("div", { className: "lt-radio" },
            React.createElement("button", { className: "lt-radio__b" + (ai.model === "local" ? " is-on" : ""), onClick: () => saveSettings({ ai: { model: "local" } }) }, "本地模型"),
            React.createElement("button", { className: "lt-radio__b" + (ai.model === "external" ? " is-on" : ""), onClick: () => saveSettings({ ai: { model: "external" } }) }, "外部服务"))),
        ai.model === "external" && React.createElement("div", { className: "lt-warn" },
          React.createElement(Icons.Alert, { width: 16, height: 16 }),
          "外部服务暂未接入：本版本所有 AI 周报均在本地生成，数据不会离开设备。"),
        React.createElement(Row, { label: "保留历史报告", hint: "存储每次生成的周报与复盘" },
          React.createElement(Switch, { checked: ai.keepReports !== false, onChange: (e) => saveSettings({ ai: { keepReports: e.target.checked } }) }))
      ),

      React.createElement(Card, { icon: Icons.Download, title: "数据与安全", sub: "本地优先 · 数据存储在你的设备" },
        React.createElement(Row, { label: "存储位置", hint: "SQLite 本地数据库" },
          React.createElement(Inp, { value: settings.storagePath || "~/LocalTrack/track.db", readOnly: true })),
        React.createElement(Row, { label: "导出数据", hint: "全部时间记录" },
          React.createElement("div", { style: { display: "flex", gap: 8 } },
            React.createElement("a", { className: "lt-btn-ghost", href: api.exportUrl(), target: "_blank", rel: "noreferrer" }, React.createElement(Icons.Download, { width: 14, height: 14 }), "CSV"))),
        React.createElement(Row, { label: "备份与恢复" },
          React.createElement("div", { style: { display: "flex", gap: 8 } },
            React.createElement("a", { className: "lt-btn-ghost", href: api.backupUrl(), target: "_blank", rel: "noreferrer" }, "立即备份"),
            React.createElement("input", { ref: restoreRef, type: "file", accept: ".json,application/json", style: { display: "none" }, onChange: onRestore }),
            React.createElement("button", { className: "lt-btn-ghost", onClick: () => restoreRef.current && restoreRef.current.click() }, "从备份恢复"))),
        React.createElement(Row, { label: "样例数据", hint: "批量载入带【样例】标记的示例记录、目标与身份" },
          React.createElement("button", { className: "lt-btn-ghost", onClick: () => createSample() },
            React.createElement(Icons.Sparkle, { width: 14, height: 14 }), "创建样例数据")),
        React.createElement(Row, { label: "重置数据", hint: "清空并恢复为初始状态（演示账户恢复示例周）" },
          React.createElement("button", { className: "lt-btn-ghost", onClick: reset }, "重置数据"))
      ),
      dlg && React.createElement(SyncPreviewDialog, { title: dlg.title, dry: dlg.dry, result: dlg.result, accounts, onApply: applyDlg, onClose: () => setDlg(null) })
    )
  );

  async function onRestore(ev) {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      await api.restore(backup);
      await reloadEntries();
      window.location.reload();
    } catch (e) {
      alert("恢复失败：" + (e.message || e));
    }
  }
}

export default SettingsPage;
