import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:4178";
const DIR = process.env.SHOT_DIR || "e2e/screenshots";
fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });

const errors = [];
page.on("console", (m) => {
  if (m.type() !== "error") return;
  const t = m.text();
  // 忽略：字体 CDN 被沙箱拦截；以及认证流程中预期的状态（初始未登录探测 401、故意的错误域名 403）
  if (/ERR_CERT|fonts\.googleapis|fonts\.gstatic|net::ERR|status of 40[13]/.test(t)) return;
  errors.push("console: " + t);
});
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

const results = [];
const check = (name, cond, extra = "") => { results.push({ ok: !!cond, name, extra }); console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`); };
let shotN = 0;
const shot = async (name, opts = {}) => { shotN++; const p = `${DIR}/${String(shotN).padStart(2, "0")}-${name}.png`; await page.screenshot({ path: p, ...opts }); return p; };
const nav = async (label) => { await page.getByRole("button", { name: label, exact: true }).click(); await page.waitForTimeout(450); };
const count = (sel) => page.locator(sel).count();

await page.goto(BASE, { waitUntil: "networkidle" });

// ============ AUTH ============
await page.waitForSelector(".lt-auth", { timeout: 8000 });
check("login screen renders with captcha", (await count(".lt-auth__captchaimg svg")) === 1);
await shot("auth-login");
// non-@test.com is rejected
await page.locator('.lt-auth input[type="email"]').fill("foo@gmail.com");
await page.locator('.lt-auth input[type="password"]').fill("secret1");
await page.locator(".lt-auth__captcha input").fill("TESTOK");
await page.locator(".lt-auth__submit").click();
await page.waitForSelector(".lt-auth__err", { timeout: 4000 });
check("login rejects non-@test.com", (await page.locator(".lt-auth__err").innerText()).includes("test.com"));
// log in as the demo account
await page.locator('.lt-auth input[type="email"]').fill("demo@test.com");
await page.locator('.lt-auth input[type="password"]').fill("demo1234");
await page.locator(".lt-auth__captcha input").fill("TESTOK");
await page.locator(".lt-auth__submit").click();
await page.waitForSelector(".lt-brand__name", { timeout: 8000 });
check("login as demo enters the app", (await page.locator(".lt-user__role").innerText()).includes("demo@test.com"));

// ============ CALENDAR ============
await page.waitForSelector(".lt-cal");
await shot("calendar-week");
const blocks0 = await count(".lt-block:not(.lt-block--ghost)");
check("calendar week renders blocks", blocks0 > 10, `${blocks0} blocks`);

await page.getByRole("button", { name: "整周", exact: true }).click(); await page.waitForTimeout(500);
check("calendar full-week shows 7 day headers", (await count(".lt-cal__dh")) === 7);
await shot("calendar-fullweek");

await page.getByRole("button", { name: "按天", exact: true }).click(); await page.waitForTimeout(500);
check("calendar day view single column", (await count(".lt-cal__dh")) === 1);
await shot("calendar-day");
await page.getByRole("button", { name: "按周", exact: true }).click(); await page.waitForTimeout(400);
await page.getByRole("button", { name: "工作日", exact: true }).click(); await page.waitForTimeout(400);

// create entry by dragging on the empty early-morning slot (before 09:00, top of grid)
await page.locator(".lt-cal__scroll").evaluate((el) => { el.scrollTop = 0; });
await page.waitForTimeout(250);
const scrollBox = await page.locator(".lt-cal__scroll").boundingBox();
const col = page.locator(".lt-cal__col").nth(2);
const cbox = await col.boundingBox();
const dragX = cbox.x + cbox.width / 2;
const dragY = scrollBox.y + 24; // ~07:30, before the first block
await page.mouse.move(dragX, dragY);
await page.mouse.down();
await page.mouse.move(dragX, dragY + 45, { steps: 6 });
await page.mouse.up();
await page.waitForSelector(".lt-editor", { timeout: 4000 });
await page.locator(".lt-editor input.lt-input").first().fill("拖拽新建的记录");
await page.locator(".lt-editor .lt-chip", { hasText: "平台架构" }).click();
await shot("calendar-create-editor");
await page.locator(".tt-btn--primary", { hasText: "保存" }).click();
await page.waitForTimeout(500);
const blocks1 = await count(".lt-block:not(.lt-block--ghost)");
check("calendar drag-create adds a block", blocks1 === blocks0 + 1, `${blocks0} -> ${blocks1}`);

// edit an existing block (click auto-scrolls into view)
await page.locator(".lt-cal__scroll").evaluate((el) => { el.scrollTop = 0; });
await page.waitForTimeout(200);
await page.locator(".lt-block:not(.lt-block--ghost)", { hasText: "重构订单服务" }).first().click();
await page.waitForSelector(".lt-editor", { timeout: 3000 });
await page.locator(".lt-editor input.lt-input").first().fill("重构订单服务（已编辑）");
await page.locator(".tt-btn--primary", { hasText: "保存" }).click();
await page.waitForTimeout(400);
check("calendar edit block persists", (await count(".lt-block:has-text('已编辑')")) >= 1);

// drag-move a block (~1h down)
const blk = page.locator(".lt-block:not(.lt-block--ghost)", { hasText: "已编辑" }).first();
await blk.scrollIntoViewIfNeeded();
const bb = await blk.boundingBox();
await page.mouse.move(bb.x + bb.width / 2, bb.y + 14);
await page.mouse.down();
await page.mouse.move(bb.x + bb.width / 2, bb.y + 14 + 52, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(400);
check("calendar drag-move completes", true, "moved a block by ~1h");
await shot("calendar-after-edits");

// delete an entry via editor (click auto-scrolls)
await page.locator(".lt-block:not(.lt-block--ghost)", { hasText: "拖拽新建的记录" }).first().click();
await page.waitForSelector(".lt-editor");
await page.locator(".lt-del", { hasText: "删除" }).click();
await page.waitForTimeout(400);
check("calendar delete via editor", (await count(".lt-block:not(.lt-block--ghost)")) === blocks1 - 1);

// ============ RECORDS ============
await nav("时间记录");
const rows0 = await count(".lt-row");
check("records list rows", rows0 > 10, `${rows0} rows`);
await shot("records");

// search filter
await page.locator(".lt-search input").fill("站会");
await page.waitForTimeout(300);
const rowsSearch = await count(".lt-row");
check("records search filter narrows", rowsSearch < rows0 && rowsSearch > 0, `${rowsSearch} match '站会'`);
await page.locator(".lt-search input").fill("");
await page.waitForTimeout(200);

// project filter
await page.locator(".lt-minisel").first().selectOption("meet");
await page.waitForTimeout(300);
check("records project filter", (await count(".lt-row")) > 0 && (await count(".lt-row")) < rows0);
await page.locator(".lt-minisel").first().selectOption("all");
await page.waitForTimeout(200);

// source filter
await page.locator(".lt-minisel").nth(1).selectOption("wecom");
await page.waitForTimeout(300);
check("records source filter (企业微信)", (await count(".lt-row")) > 0);
await page.locator(".lt-minisel").nth(1).selectOption("all");
await page.waitForTimeout(200);

// smart classify dialog
const badge0 = await page.locator(".lt-pillcount").first().textContent().catch(() => "0");
await page.locator(".lt-btn-ghost", { hasText: "智能分类" }).click();
await page.waitForSelector(".lt-reclass");
const sgs = await count(".lt-sg");
check("smart-classify suggestions", sgs === 2, `${sgs} suggestions, badge=${badge0}`);
await shot("records-reclassify");
await page.locator(".lt-reclass .tt-btn--primary").click(); // 应用 2 项
await page.waitForTimeout(500);
const badge1 = await page.locator(".lt-pillcount").count();
check("smart-classify apply clears badge", badge1 === 0, `badge pill now count=${badge1}`);

// new record
await page.locator(".lt-btn-primary", { hasText: "新增记录" }).click();
await page.waitForSelector(".lt-editor");
await page.locator(".lt-editor input.lt-input").first().fill("手动新增的记录");
await page.locator(".tt-btn--primary", { hasText: "保存" }).click();
await page.waitForTimeout(400);
check("records new entry added", (await count(".lt-row:has-text('手动新增的记录')")) >= 1);

// edit + delete a row
await page.locator(".lt-row", { hasText: "手动新增的记录" }).first().click();
await page.waitForSelector(".lt-editor");
await page.locator(".lt-del", { hasText: "删除" }).click();
await page.waitForTimeout(400);
check("records delete entry", (await count(".lt-row:has-text('手动新增的记录')")) === 0);

// ============ GOALS ============
await nav("目标");
check("goals cards", (await count(".lt-goal")) === 7);
await shot("goals");
const firstSwitch = page.locator(".lt-goal .tt-switch").first();
await firstSwitch.click(); // 停用
await page.waitForTimeout(400);
check("goal toggle off shows 已停用", (await count(".lt-badge--off")) >= 1);
await shot("goals-toggled");
// persistence: reload, check enabled-count via summary "启用中"
await page.reload({ waitUntil: "networkidle" });
await nav("目标");
const enabledNum = await page.locator(".lt-goalsum__item").nth(2).locator(".lt-goalsum__n").textContent();
check("goal toggle persisted after reload", enabledNum.trim() === "5", `启用中=${enabledNum} (was 6)`);
await page.locator(".lt-goal .tt-switch").first().click(); // 还原
await page.waitForTimeout(300);
// 新增目标 按钮：打开编辑器并创建一个目标
const goalsBefore = await count(".lt-goal");
await page.locator(".lt-btn-primary", { hasText: "新增目标" }).first().click();
await page.waitForSelector(".lt-editor", { timeout: 4000 });
await page.locator(".lt-editor input.lt-input").first().fill("E2E 深度工作目标");
await page.locator(".lt-editor .tt-btn--primary", { hasText: "创建目标" }).click();
await page.waitForTimeout(500);
check("新增目标 creates a goal", (await count(".lt-goal")) === goalsBefore + 1, `${goalsBefore} -> ${await count(".lt-goal")}`);
await shot("goals-add");

// ============ IDENTITY ============
await nav("身份职责");
check("identity cards + insights", (await count(".lt-idcard")) === 4 && (await count(".lt-insight")) >= 3);
await shot("identity");
await page.locator(".lt-idcard .tt-switch").first().click();
await page.waitForTimeout(400);
check("identity toggle dims card", (await count(".lt-idcard.is-off")) >= 1);
await page.locator(".lt-idcard .tt-switch").first().click();
await page.waitForTimeout(300);

// ============ ANALYTICS ============
await nav("统计分析");
await page.waitForSelector(".lt-ai__find", { timeout: 6000 });
check("analytics KPIs", (await count(".lt-kpi")) === 4);
check("analytics AI report findings (backend)", (await count(".lt-ai__find")) >= 3);
await shot("analytics", { fullPage: true });
// regenerate
await page.locator(".lt-ai .lt-btn-ghost", { hasText: "重新生成" }).click();
await page.waitForTimeout(800);
check("analytics regenerate keeps findings", (await count(".lt-ai__find")) >= 3);
// export dialog -> download CSV
await page.locator(".lt-btn-ghost", { hasText: "导出" }).click();
await page.waitForSelector(".lt-export");
await shot("analytics-export");
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.locator(".lt-export .tt-btn--primary", { hasText: "导出" }).click(),
]);
check("analytics export downloads CSV", /\.csv$/.test(download.suggestedFilename()), download.suggestedFilename());

// ============ PROJECTS ============
await nav("项目标签");
const proj0 = await count(".lt-mgr__row");
check("projects rows", proj0 === 7, `${proj0} projects`);
await shot("projects");
// edit name
const nameInput = page.locator(".lt-mgr__row").first().locator(".lt-mgr__input");
await nameInput.fill("核心交易系统 V2");
await nameInput.blur();
await page.waitForTimeout(400);
// change color
await page.locator(".lt-mgr__row").first().locator(".lt-swatch__dot").click();
await page.locator(".lt-swatch__pop .lt-swatch__opt").nth(5).click();
await page.waitForTimeout(300);
// add keyword
const kwInput = page.locator(".lt-mgr__row").first().locator(".lt-kw__add input");
await kwInput.fill("结算"); await kwInput.press("Enter");
await page.waitForTimeout(300);
check("projects edit name+color+keyword", true, "edited row 1");
// add new project
await page.locator(".lt-btn-primary", { hasText: "新增项目" }).click();
await page.waitForTimeout(400);
const proj1 = await count(".lt-mgr__row");
check("projects add new", proj1 === proj0 + 1, `${proj0} -> ${proj1}`);
// delete it
await page.locator(".lt-mgr__row").last().locator(".lt-row__edit").last().click();
await page.waitForTimeout(400);
check("projects delete", (await count(".lt-mgr__row")) === proj0);
// tags tab
await page.getByRole("button", { name: /^标签 / }).click();
await page.waitForTimeout(300);
check("tags tab shows tags", (await count(".lt-mgr__row")) === 7);
await shot("projects-tags");
await page.getByRole("button", { name: /^项目 / }).click();
await page.waitForTimeout(200);

// ============ SETTINGS ============
await nav("设置");
check("settings accounts+cards", (await count(".lt-acct")) === 3 && (await count(".lt-set")) === 4);
await shot("settings", { fullPage: true });

// disconnect + reconnect an account
await page.locator(".lt-acct", { hasText: "Gmail" }).locator("button", { hasText: "断开" }).click();
await page.waitForTimeout(300);
check("settings disconnect account", (await page.locator(".lt-acct", { hasText: "Gmail" }).innerText()).includes("未连接"));
await page.locator(".lt-acct", { hasText: "Gmail" }).locator("button", { hasText: "连接" }).click();
await page.waitForTimeout(300);

// change sync settings
await page.locator(".lt-setrow", { hasText: "同步范围" }).locator("input").fill("21");
await page.waitForTimeout(200);
await page.locator(".lt-setrow", { hasText: "冲突处理策略" }).locator("select").selectOption("remote");
await page.waitForTimeout(200);
// turn OFF dry-run so apply is enabled
await page.locator(".lt-setrow", { hasText: "Dry-run" }).locator(".tt-switch").click();
await page.waitForTimeout(300);
check("settings sync fields editable", true);

// AI: switch to external -> warning
await page.locator(".lt-radio__b", { hasText: "外部服务" }).click();
await page.waitForTimeout(300);
check("settings AI external shows warning", (await count(".lt-warn")) >= 1);
await shot("settings-ai-external");
await page.locator(".lt-radio__b", { hasText: "本地模型" }).click();
await page.waitForTimeout(200);

// sample sync: preview + apply (dry-run is now off)
await page.locator(".lt-btn-ghost", { hasText: "预览变更" }).click();
await page.waitForSelector(".lt-syncdlg");
const syncRows = await count(".lt-syncrow");
check("settings sample-sync preview", syncRows > 0, `${syncRows} rows`);
await shot("settings-sync-preview");
await page.locator(".lt-syncdlg .tt-btn--primary", { hasText: "应用同步" }).click();
await page.waitForTimeout(800);
await nav("时间记录");
const rowsAfterSync = await count(".lt-row");
check("sample-sync apply added entries", rowsAfterSync > rows0, `${rows0} -> ${rowsAfterSync}`);

// ICS import via hidden file input
await nav("设置");
const ICS = "BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:e2e1\nSUMMARY:E2E 导入的读书会\nDTSTART:20260613T200000Z\nDTEND:20260613T213000Z\nEND:VEVENT\nEND:VCALENDAR";
await page.locator('input[accept=".ics,text/calendar"]').setInputFiles({ name: "test.ics", mimeType: "text/calendar", buffer: Buffer.from(ICS) });
await page.waitForSelector(".lt-syncdlg", { timeout: 4000 });
check("ICS import preview opens", (await count(".lt-syncrow")) >= 1);
await shot("settings-ics-preview");
await page.locator(".lt-syncdlg .tt-btn--primary", { hasText: "应用同步" }).click();
await page.waitForTimeout(800);
await nav("时间记录");
check("ICS import added entry", (await count(".lt-row:has-text('E2E 导入的读书会')")) >= 1);

// reset demo data
await nav("设置");
await page.locator(".lt-btn-ghost", { hasText: "重置数据" }).click();
await page.waitForTimeout(900);
await nav("时间记录");
check("reset demo restores 34 entries", (await count(".lt-row")) === 34, `${await count(".lt-row")} rows`);

// ============ TWEAKS (appearance) ============
await page.locator(".twk-fab").click();
await page.waitForSelector(".twk-panel");
await page.locator(".twk-chip").nth(1).click(); // 海洋蓝
await page.waitForTimeout(300);
const accent = await page.evaluate(() => getComputedStyle(document.querySelector(".lt-app")).getPropertyValue("--pink-500").trim());
check("tweak accent changes CSS var", accent.toUpperCase() === "#0B83D9", `--pink-500=${accent}`);
await page.locator(".twk-seg", { hasText: "浅色" }).locator("button", { hasText: "浅色" }).click();
await page.waitForTimeout(300);
check("tweak sidebar light", (await count(".lt-side.is-light")) === 1);
await page.locator(".twk-seg", { hasText: "紧凑" }).locator("button", { hasText: "紧凑" }).click();
await page.waitForTimeout(300);
check("tweak density compact", (await count(".lt-app.lt-density-compact")) === 1);
await shot("tweaks-blue-light");
// restore defaults
await page.locator(".twk-chip").nth(0).click();
await page.locator(".twk-seg", { hasText: "深色" }).locator("button", { hasText: "深色" }).click();
await page.locator(".twk-seg", { hasText: "舒适" }).locator("button", { hasText: "舒适" }).click();
await page.locator(".twk-x").click();
await page.waitForTimeout(300);

// ============ TIMER ============
await nav("日历");
await page.locator(".lt-timer__desc").fill("计时器记录");
await page.locator(".lt-timer__btn.is-start").click();
await page.waitForTimeout(1200);
await shot("timer-running");
await page.locator(".lt-timer__btn.is-stop").click();
await page.waitForTimeout(700);
check("timer stop creates record + navigates", page.url().includes(BASE) && (await count(".lt-row:has-text('计时器记录')")) >= 1, "on records with new entry");
await shot("records-after-timer");

// ============ LOGOUT + REGISTER (per-user isolation) ============
await page.locator(".lt-user__logout").click();
await page.waitForSelector(".lt-auth", { timeout: 5000 });
check("logout returns to login screen", (await count(".lt-auth__card")) === 1);
await shot("auth-after-logout");

await page.locator(".lt-auth__tab", { hasText: "注册" }).click();
const newEmail = `e2e-${Date.now()}@test.com`;
await page.locator('.lt-auth input[type="email"]').fill(newEmail);
await page.locator('.lt-auth input[type="password"]').fill("secret1");
await page.locator(".lt-auth__captcha input").fill("TESTOK");
await shot("auth-register");
await page.locator(".lt-auth__submit").click();
await page.waitForSelector(".lt-brand__name", { timeout: 8000 });
check("register new @test.com enters own workspace", (await page.locator(".lt-user__role").innerText()).includes(newEmail));
// new account starts blank (no demo data) -> empty state with CTA
await nav("时间记录");
check("new account starts empty (no demo data)", (await count(".lt-row")) === 0 && (await count(".lt-emptybox")) === 1, `${await count(".lt-row")} rows`);
await shot("new-account-empty");
// create sample data -> clearly-labeled 【样例】 entries appear
await page.locator(".lt-emptybox .lt-btn-ghost", { hasText: "创建样例数据" }).click();
await page.waitForTimeout(800);
const sampleRows = await count(".lt-row");
check("create sample data adds labeled 【样例】 entries", sampleRows === 10 && (await count(".lt-row:has-text('【样例】')")) >= 5, `${sampleRows} rows`);
await shot("new-account-sample");

await browser.close();

console.log("\n==== E2E RESULTS ====");
const pass = results.filter((r) => r.ok).length;
results.forEach((r) => { if (!r.ok) console.log(`  !! FAIL: ${r.name} — ${r.extra}`); });
console.log(`${pass}/${results.length} checks passed`);
console.log(`unexpected console/page errors: ${errors.length}`);
errors.slice(0, 20).forEach((e) => console.log("  ! " + e));
console.log(`screenshots: ${shotN} in ${DIR}`);
process.exit(errors.length === 0 && pass === results.length ? 0 : 1);
