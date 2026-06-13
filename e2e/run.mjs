/* 端到端测试运行器：用临时数据库启动后端，跑 Playwright 用例，结束后清理。
   前置：已构建前端（npm run build）+ 已安装 Chromium（npx playwright install chromium）。*/
import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const dist = path.join(root, "web", "dist");
if (!fs.existsSync(dist)) {
  console.error("web/dist 不存在，请先运行 `npm run build`。");
  process.exit(2);
}

const PORT = process.env.E2E_PORT || 4181;
const dbPath = path.join(os.tmpdir(), `lt-e2e-${process.pid}-${Date.now()}.db`);
process.env.LT_DB_PATH = dbPath;
process.env.LT_TEST_MODE = "1"; // 验证码接受 TESTOK，便于自动化

const { start } = await import("../server/src/index.js");
const server = start(PORT);
await new Promise((r) => server.once("listening", r));

const child = spawn("node", ["e2e/localtrack.e2e.mjs"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, BASE: `http://localhost:${PORT}` },
});

const cleanup = () => {
  try { server.close(); } catch { /* ignore */ }
  for (const f of [dbPath, dbPath + "-wal", dbPath + "-shm"]) { try { fs.unlinkSync(f); } catch { /* ignore */ } }
};

child.on("exit", (code) => { cleanup(); process.exit(code ?? 1); });
process.on("SIGINT", () => { child.kill("SIGINT"); cleanup(); process.exit(130); });
