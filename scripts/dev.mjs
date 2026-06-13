/* 同时启动后端与前端开发服务器（零依赖，替代 concurrently）。*/
import { spawn } from "node:child_process";

const procs = [
  { name: "server", color: "\x1b[34m", cmd: "npm", args: ["-w", "server", "run", "dev"] },
  { name: "web",    color: "\x1b[35m", cmd: "npm", args: ["-w", "web", "run", "dev"] },
];

const children = [];
const RESET = "\x1b[0m";

function prefix(name, color, chunk) {
  const tag = `${color}[${name}]${RESET} `;
  return chunk.toString().split(/\r?\n/).filter(Boolean).map((l) => tag + l).join("\n") + "\n";
}

for (const p of procs) {
  const child = spawn(p.cmd, p.args, { stdio: ["inherit", "pipe", "pipe"], shell: process.platform === "win32" });
  child.stdout.on("data", (d) => process.stdout.write(prefix(p.name, p.color, d)));
  child.stderr.on("data", (d) => process.stderr.write(prefix(p.name, p.color, d)));
  child.on("exit", (code) => {
    process.stdout.write(prefix(p.name, p.color, `exited with code ${code}`));
    shutdown();
  });
  children.push(child);
}

function shutdown() {
  for (const c of children) { try { c.kill("SIGTERM"); } catch { /* ignore */ } }
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
