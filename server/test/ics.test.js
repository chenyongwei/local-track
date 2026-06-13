import { test } from "node:test";
import assert from "node:assert/strict";
import { parseICS } from "../src/lib/ics.js";

const ICS = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:a@x
SUMMARY:每日站会
DTSTART:20260608T090000Z
DTEND:20260608T093000Z
END:VEVENT
BEGIN:VEVENT
UID:b@x
SUMMARY:很长的标题需要折
 行继续
DTSTART;TZID=Asia/Shanghai:20260613T200000
DTEND;TZID=Asia/Shanghai:20260613T213000
END:VEVENT
BEGIN:VEVENT
UID:c@x
SUMMARY:全天事件
DTSTART;VALUE=DATE:20260610
END:VEVENT
END:VCALENDAR`;

test("parseICS: count + weekday mapping (Mon=0)", () => {
  const evs = parseICS(ICS);
  assert.equal(evs.length, 3);
  // 2026-06-08 is Monday
  assert.equal(evs[0].weekday, 0);
  assert.equal(evs[0].start, 9 * 60);
  assert.equal(evs[0].end, 9 * 60 + 30);
  assert.equal(evs[0].title, "每日站会");
});

test("parseICS: line folding rejoins continued lines", () => {
  const evs = parseICS(ICS);
  assert.equal(evs[1].title, "很长的标题需要折行继续");
  // 2026-06-13 is Saturday -> weekday 5
  assert.equal(evs[1].weekday, 5);
});

test("parseICS: all-day event gets default 09:00-17:00", () => {
  const evs = parseICS(ICS);
  const allDay = evs.find((e) => e.uid === "c@x");
  assert.equal(allDay.allDay, true);
  assert.equal(allDay.start, 9 * 60);
  assert.equal(allDay.end, 17 * 60);
  // 2026-06-10 is Wednesday -> weekday 2
  assert.equal(allDay.weekday, 2);
});

test("parseICS: empty / junk input yields no events", () => {
  assert.deepEqual(parseICS(""), []);
  assert.deepEqual(parseICS("not a calendar"), []);
});
