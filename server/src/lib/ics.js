/* ============================================================
   LocalTrack — 极简 iCalendar (.ics) 解析器
   解析 VEVENT 的 UID / SUMMARY / DTSTART / DTEND，映射到应用的
   “演示周”模型（day 0-6 = 周一…周日，start/end 为当天分钟数）。
   足以覆盖 Google / Outlook / Apple 日历导出的常见形态。
   ============================================================ */

// 解除 RFC5545 折行：以空格或制表符开头的续行拼回上一行
function unfold(text) {
  const raw = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const out = [];
  for (const line of raw) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && out.length) {
      out[out.length - 1] += line.slice(1);
    } else out.push(line);
  }
  return out;
}

// 解析基本日期时间：20260608T090000Z / 20260608T090000 / 20260608(全天)
function parseDT(value) {
  const m = String(value).match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?/);
  if (!m) return null;
  const [, y, mo, d, hh, mm] = m;
  const year = +y, month = +mo, dayNum = +d;
  const hour = hh != null ? +hh : 0;
  const minute = mm != null ? +mm : 0;
  // 用 UTC 计算星期，避免本地时区漂移；分钟数取墙钟值
  const dow = new Date(Date.UTC(year, month - 1, dayNum)).getUTCDay(); // 0=周日
  const day = (dow + 6) % 7; // 转换为 0=周一 … 6=周日
  return { year, month, day: dayNum, weekday: day, minutes: hour * 60 + minute, allDay: hh == null };
}

// SUMMARY:foo / SUMMARY;LANGUAGE=zh:foo → { key:"SUMMARY", params, value }
function splitLine(line) {
  const idx = line.indexOf(":");
  if (idx === -1) return null;
  const left = line.slice(0, idx);
  const value = line.slice(idx + 1);
  const [key, ...params] = left.split(";");
  return { key: key.toUpperCase(), params, value };
}

const unescapeText = (s) =>
  String(s).replace(/\\n/gi, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim();

/**
 * 解析 .ics 文本，返回候选事件数组：
 * { uid, title, weekday(0-6), start(min), end(min), allDay }
 */
export function parseICS(text) {
  const lines = unfold(text || "");
  const events = [];
  let cur = null;
  for (const line of lines) {
    const t = line.trim();
    if (t === "BEGIN:VEVENT") { cur = {}; continue; }
    if (t === "END:VEVENT") {
      if (cur && cur.start) events.push(finalizeEvent(cur));
      cur = null;
      continue;
    }
    if (!cur) continue;
    const p = splitLine(t);
    if (!p) continue;
    if (p.key === "UID") cur.uid = p.value.trim();
    else if (p.key === "SUMMARY") cur.title = unescapeText(p.value);
    else if (p.key === "DTSTART") cur.start = parseDT(p.value);
    else if (p.key === "DTEND") cur.end = parseDT(p.value);
  }
  return events.filter(Boolean);
}

function finalizeEvent(ev) {
  const s = ev.start;
  let endMin = ev.end ? ev.end.minutes : s.minutes + 60;
  // 全天事件或缺失结束：给一个合理时长
  if (s.allDay) { s.minutes = 9 * 60; endMin = 17 * 60; }
  if (endMin <= s.minutes) endMin = s.minutes + 30;
  return {
    uid: ev.uid || null,
    title: ev.title || "(无标题)",
    weekday: s.weekday,
    start: s.minutes,
    end: endMin,
    allDay: !!s.allDay,
  };
}
