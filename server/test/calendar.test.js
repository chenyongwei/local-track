import { test } from "node:test";
import assert from "node:assert/strict";
import { diffCandidates, summarize, candidateToEntry } from "../src/lib/calendar.js";
import { projects, tags } from "../src/seedData.js";

const entry = (over) => ({ id: "e1", day: 0, start: 540, end: 570, description: "每日站会", source: "wecom", cstatus: null, tags: [], ...over });

test("diffCandidates: matched when same day/time/title", () => {
  const cands = [{ uid: null, title: "每日站会", day: 0, start: 540, end: 570 }];
  const diff = diffCandidates(cands, [entry()], "keep");
  assert.equal(diff[0].status, "matched");
});

test("diffCandidates: new when no local match", () => {
  const cands = [{ uid: null, title: "完全不同的会议", day: 3, start: 600, end: 660 }];
  const diff = diffCandidates(cands, [entry()], "keep");
  assert.equal(diff[0].status, "new");
});

test("diffCandidates: update when overlapping match but different time (auto entry)", () => {
  const cands = [{ uid: null, title: "每日站会", day: 0, start: 555, end: 585 }];
  const diff = diffCandidates(cands, [entry()], "keep");
  assert.equal(diff[0].status, "update");
});

test("diffCandidates: conflict when local edited + strategy keep", () => {
  const cands = [{ uid: null, title: "每日站会", day: 0, start: 555, end: 585 }];
  const diff = diffCandidates(cands, [entry({ cstatus: "confirmed" })], "keep");
  assert.equal(diff[0].status, "conflict");
});

test("diffCandidates: edited entry becomes update under remote strategy", () => {
  const cands = [{ uid: null, title: "每日站会", day: 0, start: 555, end: 585 }];
  const diff = diffCandidates(cands, [entry({ cstatus: "confirmed" })], "remote");
  assert.equal(diff[0].status, "update");
});

test("diffCandidates: uid match wins even if title differs", () => {
  const cands = [{ uid: "u1", title: "改名了", day: 0, start: 540, end: 570 }];
  const diff = diffCandidates(cands, [entry({ uid: "u1" })], "keep");
  assert.equal(diff[0].status, "matched");
});

test("summarize counts each status", () => {
  const diff = [{ status: "new" }, { status: "new" }, { status: "update" }, { status: "matched" }, { status: "conflict" }];
  assert.deepEqual(summarize(diff), { new: 2, update: 1, matched: 1, conflict: 1 });
});

test("candidateToEntry: autoClassify assigns project + tags from title", () => {
  const e = candidateToEntry({ uid: "z", title: "重构订单服务", day: 1, start: 600, end: 660 }, { source: "import", autoClassify: true, projects, tags });
  assert.equal(e.project, "dev");
  assert.ok(e.tags.includes("deep"));
  assert.equal(e.source, "import");
  assert.equal(e.uid, "z");
});

test("candidateToEntry: without autoClassify falls back to first project", () => {
  const e = candidateToEntry({ title: "随便", day: 1, start: 600, end: 660 }, { source: "import", autoClassify: false, projects, tags });
  assert.equal(e.project, projects[0].id);
  assert.deepEqual(e.tags, []);
});
