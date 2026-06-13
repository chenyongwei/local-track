/* LocalTrack — 日历页（周视图，可拖拽/缩放/新建，15 分钟吸附） */
(function () {
  const { useState, useRef, useEffect } = React;
  const Icons = window.LTIcons;
  const LT = window.LT;
  const { EntryEditor } = window.LTEditor;

  const HOUR_H = 52;            // 每小时像素
  const SNAP = 15;             // 吸附分钟
  const DAY_START = LT.dayStartMin; // 7:00
  const DAY_END = LT.dayEndMin;     // 22:00
  const TODAY = 2;             // 周三为“今天”
  const NOW_MIN = 16 * 60 + 40;

  const minToY = (min) => ((min - DAY_START) / 60) * HOUR_H;
  const snap = (min) => Math.round(min / SNAP) * SNAP;

  // 重叠分道：为某天的记录分配 lane 与该簇的总道数
  function layout(dayEntries) {
    const sorted = [...dayEntries].sort((a, b) => a.start - b.start || a.end - b.end);
    const result = new Map();
    let cluster = [], clusterEnd = -1;
    const flush = () => {
      const lanes = [];
      cluster.forEach((e) => {
        let li = lanes.findIndex((end) => end <= e.start);
        if (li === -1) { li = lanes.length; lanes.push(e.end); }
        else lanes[li] = e.end;
        result.set(e.id, { lane: li });
      });
      cluster.forEach((e) => { result.get(e.id).cols = lanes.length; });
      cluster = []; clusterEnd = -1;
    };
    sorted.forEach((e) => {
      if (cluster.length && e.start >= clusterEnd) flush();
      cluster.push(e); clusterEnd = Math.max(clusterEnd, e.end);
    });
    flush();
    return result;
  }

  function CalendarPage({ entries, onUpdate, onCreate, onDelete }) {
    const [view, setView] = useState(() => localStorage.getItem("lt_cal_view") || "week"); // week | day
    const [days, setDays] = useState(() => Number(localStorage.getItem("lt_cal_days")) || 5); // 5 或 7
    const [activeDay, setActiveDay] = useState(2); // 当前“今天”=周三
    const [trans, setTrans] = useState({ k: 0, kind: null });
    const [editing, setEditing] = useState(null);
    const [isNew, setIsNew] = useState(false);
    const [preview, setPreview] = useState(null); // {id?, day, start, end} 拖拽预览
    const drag = useRef(null);
    const bodyRef = useRef(null);

    useEffect(() => { localStorage.setItem("lt_cal_view", view); }, [view]);
    useEffect(() => { localStorage.setItem("lt_cal_days", days); }, [days]);

    const bump = (kind) => setTrans((t) => ({ k: t.k + 1, kind }));
    const goWeek = () => { if (view !== "week") { setView("week"); bump("zoom-out"); } };
    const goDay = (d) => { setActiveDay(d); if (view !== "day") { setView("day"); bump("zoom-in"); } };
    const setWeekSpan = (n) => { if (n !== days) { setDays(n); if (view === "week") bump("fade"); } };
    const stepDay = (dir) => {
      setActiveDay((d) => Math.min(6, Math.max(0, d + dir)));
      bump(dir > 0 ? "slide-left" : "slide-right");
    };

    const visibleDays = view === "day" ? [activeDay] : (days === 5 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6]);
    const ANIM = { "zoom-in": "is-zin", "zoom-out": "is-zout", "slide-left": "is-sl", "slide-right": "is-sr", "fade": "is-fade" };
    const headRef = useRef(null);

    // 以“可见”为基态，仅在用户切换时叠加一次动画（动画end 后移除），
    // 避免动画被节流时内容停在 opacity:0。
    useEffect(() => {
      if (!trans.kind) return;
      const cls = ANIM[trans.kind];
      const cleanups = [];
      [headRef.current, bodyRef.current].forEach((el) => {
        if (!el) return;
        Object.values(ANIM).forEach((c) => el.classList.remove(c));
        void el.offsetWidth; // 强制重排，重播动画
        el.classList.add(cls);
        let tid;
        const done = () => { el.classList.remove(cls); el.removeEventListener("animationend", done); clearTimeout(tid); };
        el.addEventListener("animationend", done);
        tid = setTimeout(done, 500); // 兜底：动画事件未触发也恢复可见基态
        cleanups.push(done);
      });
      return () => cleanups.forEach((fn) => fn());
    }, [trans.k]);

    // 应用预览覆盖
    const effEntries = entries.map((e) =>
      preview && preview.id === e.id ? { ...e, ...preview } : e);

    const weekTotal = LT.totalMinutes(entries.filter((e) => visibleDays.includes(e.day)));
    const dayTotalActive = LT.totalMinutes(entries.filter((e) => e.day === activeDay));

    // ---- 指针事件 ----
    const onPointerDownBlock = (e, entry, mode) => {
      e.stopPropagation();
      e.preventDefault();
      drag.current = {
        kind: "edit", mode, id: entry.id, day: entry.day,
        startY: e.clientY, origStart: entry.start, origEnd: entry.end, moved: false,
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    };

    const onPointerDownEmpty = (e, day) => {
      if (e.button !== 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const min = snap(DAY_START + ((e.clientY - rect.top) / HOUR_H) * 60);
      drag.current = {
        kind: "create", day, startY: e.clientY, anchor: min,
        origStart: min, origEnd: min + SNAP, moved: false,
      };
      setPreview({ id: "__new__", day, start: min, end: min + SNAP });
      previewRef.current = { id: "__new__", day, start: min, end: min + SNAP };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    };

    const onMove = (e) => {
      const d = drag.current;
      if (!d) return;
      const deltaMin = snap(((e.clientY - d.startY) / HOUR_H) * 60);
      if (Math.abs(e.clientY - d.startY) > 3) d.moved = true;
      if (d.kind === "create") {
        const cur = snap(d.anchor + ((e.clientY - d.startY) / HOUR_H) * 60);
        let s = Math.min(d.anchor, cur), en = Math.max(d.anchor, cur);
        if (en - s < SNAP) en = s + SNAP;
        s = Math.max(DAY_START, s); en = Math.min(DAY_END, en);
        const np = { id: "__new__", day: d.day, start: s, end: en };
        previewRef.current = np; setPreview(np);
        return;
      }
      let { origStart, origEnd, mode, id, day } = d;
      let s = origStart, en = origEnd;
      if (mode === "move") { s = origStart + deltaMin; en = origEnd + deltaMin; }
      else if (mode === "resize-top") s = Math.min(origStart + deltaMin, origEnd - SNAP);
      else if (mode === "resize-bottom") en = Math.max(origEnd + deltaMin, origStart + SNAP);
      if (s < DAY_START) { const off = DAY_START - s; s += off; if (mode === "move") en += off; }
      if (en > DAY_END) { const off = en - DAY_END; en -= off; if (mode === "move") s -= off; }
      const np = { id, day, start: s, end: en };
      previewRef.current = np; setPreview(np);
    };

    const onUp = () => {
      const d = drag.current;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      drag.current = null;
      if (!d) return;
      if (d.kind === "create") {
        const p = previewRef.current;
        setPreview(null);
        const draft = {
          id: "e" + Date.now(), day: d.day,
          start: p ? p.start : d.origStart, end: p ? p.end : d.origEnd,
          description: "", project: "dev", tags: [], source: "manual",
        };
        setIsNew(true); setEditing(draft);
        return;
      }
      const p = previewRef.current;
      setPreview(null);
      if (d.moved && p) onUpdate(d.id, { start: p.start, end: p.end });
      else if (!d.moved) {
        const entry = entries.find((x) => x.id === d.id);
        if (entry) { setIsNew(false); setEditing(entry); }
      }
      previewRef.current = null;
    };

    // 用 ref 同步最新 preview（onUp 闭包内读取）
    const previewRef = useRef(null);

    const save = (data) => {
      if (isNew) onCreate(data); else onUpdate(data.id, data);
      setEditing(null);
    };
    const del = (id) => { onDelete(id); setEditing(null); };

    const hours = [];
    for (let h = DAY_START / 60; h <= DAY_END / 60; h++) hours.push(h);

    return (
      React.createElement("div", { className: "lt-page lt-cal" },
        React.createElement("div", { className: "lt-cal__bar" },
          React.createElement("div", { className: "lt-weeknav" },
            React.createElement("button", { className: "lt-ibtn", onClick: () => (view === "day" ? stepDay(-1) : bump("slide-right")), "aria-label": "上一个" },
              React.createElement(Icons.ChevL, { width: 18, height: 18 })),
            React.createElement("span", { className: "lt-weeknav__label" },
              view === "day" ? LT.dayNames[activeDay] + " " + LT.dayDates[activeDay] : "6月8日 – 14日"),
            React.createElement("button", { className: "lt-ibtn", onClick: () => (view === "day" ? stepDay(1) : bump("slide-left")), "aria-label": "下一个" },
              React.createElement(Icons.ChevR, { width: 18, height: 18 })),
            React.createElement("button", { className: "lt-today-btn", onClick: () => (view === "day" ? goDay(TODAY) : bump("fade")) },
              view === "day" ? "今天" : "本周")
          ),
          React.createElement("div", { className: "lt-cal__right" },
            React.createElement("div", { className: "lt-weektotal" },
              React.createElement("span", { className: "lt-weektotal__k" }, view === "day" ? "当日合计" : "本周合计"),
              React.createElement("span", { className: "lt-weektotal__v" }, LT.fmtDur(view === "day" ? dayTotalActive : weekTotal))),
            view === "week" && React.createElement("div", { className: "lt-seg lt-seg--sub" },
              React.createElement("button", { className: "lt-seg__b" + (days === 5 ? " is-on" : ""), onClick: () => setWeekSpan(5) }, "工作日"),
              React.createElement("button", { className: "lt-seg__b" + (days === 7 ? " is-on" : ""), onClick: () => setWeekSpan(7) }, "整周")),
            React.createElement("div", { className: "lt-seg lt-seg--view" },
              React.createElement("button", { className: "lt-seg__b" + (view === "week" ? " is-on" : ""), onClick: goWeek }, "按周"),
              React.createElement("button", { className: "lt-seg__b" + (view === "day" ? " is-on" : ""), onClick: () => goDay(activeDay) }, "按天"))
          )
        ),

        React.createElement("div", { ref: headRef, className: "lt-cal__head" + (view === "day" ? " is-day" : ""), style: { gridTemplateColumns: `56px repeat(${visibleDays.length}, 1fr)` } },
          React.createElement("div", { className: "lt-cal__corner" }),
          visibleDays.map((d) => {
            const dayTotal = LT.totalMinutes(entries.filter((e) => e.day === d));
            return React.createElement("div", { key: d, className: "lt-cal__dh" + (d === TODAY ? " is-today" : "") + (view === "week" ? " is-clickable" : ""),
              onClick: view === "week" ? () => goDay(d) : undefined,
              title: view === "week" ? "切换到当日视图" : undefined },
              React.createElement("div", { className: "lt-cal__dname" }, LT.dayNames[d]),
              React.createElement("div", { className: "lt-cal__ddate" }, LT.dayDates[d]),
              React.createElement("div", { className: "lt-cal__dtot" }, dayTotal ? LT.fmtDur(dayTotal) : "—"));
          })
        ),

        React.createElement("div", { className: "lt-cal__scroll" },
          React.createElement("div", {
            className: "lt-cal__grid", ref: bodyRef,
            style: { gridTemplateColumns: `56px repeat(${visibleDays.length}, 1fr)`, height: minToY(DAY_END) + "px" },
          },
            React.createElement("div", { className: "lt-cal__gutter" },
              hours.map((h) =>
                React.createElement("div", { key: h, className: "lt-cal__hour", style: { top: minToY(h * 60) + "px" } },
                  String(h).padStart(2, "0") + ":00"))
            ),
            visibleDays.map((d) => {
              const list = effEntries.filter((e) => e.day === d);
              const lanes = layout(list);
              return React.createElement("div", {
                key: d, className: "lt-cal__col" + (d === TODAY ? " is-today" : ""),
                onPointerDown: (e) => onPointerDownEmpty(e, d),
              },
                hours.map((h) =>
                  React.createElement("div", { key: h, className: "lt-cal__line", style: { top: minToY(h * 60) + "px" } })),
                // 半点细线
                hours.map((h) => h * 60 + 30 <= DAY_END &&
                  React.createElement("div", { key: "hl" + h, className: "lt-cal__line lt-cal__line--half", style: { top: minToY(h * 60 + 30) + "px" } })),
                d === TODAY && React.createElement("div", { className: "lt-cal__now", style: { top: minToY(NOW_MIN) + "px" } },
                  React.createElement("span", { className: "lt-cal__nowdot" })),
                // 新建预览
                preview && preview.id === "__new__" && preview.day === d &&
                  React.createElement("div", {
                    className: "lt-block lt-block--ghost",
                    style: { top: minToY(preview.start) + "px", height: (minToY(preview.end) - minToY(preview.start)) + "px", left: "3px", right: "3px" },
                  }, React.createElement("span", { className: "lt-block__time" },
                    LT.fmtClock(preview.start) + " – " + LT.fmtClock(preview.end))),
                list.map((e) => {
                  const L = lanes.get(e.id) || { lane: 0, cols: 1 };
                  const top = minToY(e.start), height = Math.max(16, minToY(e.end > e.start ? e.end : DAY_END) - minToY(e.start));
                  const proj = LT.projectById(e.project);
                  const wEach = 100 / L.cols;
                  const isDragging = preview && preview.id === e.id;
                  const compact = height < 40;
                  return React.createElement("div", {
                    key: e.id,
                    className: "lt-block" + (isDragging ? " is-drag" : "") + (compact ? " lt-block--compact" : ""),
                    style: {
                      top: top + "px", height: height + "px",
                      left: `calc(${L.lane * wEach}% + 3px)`,
                      width: `calc(${wEach}% - 6px)`,
                      background: proj.color + "1f",
                      borderLeft: "3px solid " + proj.color,
                    },
                    onPointerDown: (ev) => onPointerDownBlock(ev, e, "move"),
                  },
                    React.createElement("div", { className: "lt-block__top", onPointerDown: (ev) => onPointerDownBlock(ev, e, "resize-top") }),
                    React.createElement("div", { className: "lt-block__desc" }, e.description || "(无描述)"),
                    !compact && React.createElement("div", { className: "lt-block__time" },
                      LT.fmtClock(e.start) + " – " + LT.fmtClock(e.end),
                      e.source === "wecom" && React.createElement("span", { className: "lt-block__wecom", title: "企业微信同步" },
                        React.createElement(Icons.Sync, { width: 11, height: 11 }))),
                    React.createElement("div", { className: "lt-block__bot", onPointerDown: (ev) => onPointerDownBlock(ev, e, "resize-bottom") })
                  );
                })
              );
            })
          )
        ),

        React.createElement("div", { className: "lt-cal__hint" },
          React.createElement(Icons.Sparkle, { width: 14, height: 14 }),
          view === "day"
            ? "单日视图 · 左右切换日期 · 拖动空白处新建 · 拖动色块调整 · 按 15 分钟吸附"
            : "点击日期列头进入当日视图 · 拖动空白处新建 · 拖动色块移动 · 拖动上下边缘改时长 · 按 15 分钟吸附"),

        editing && React.createElement(EntryEditor, {
          entry: editing, isNew, onSave: save, onDelete: del, onClose: () => setEditing(null),
        })
      )
    );
  }

  window.LTCalendarPage = CalendarPage;
})();
