/* ============================================================
   LocalTrack — 认证与验证码（零外部依赖，基于 node:crypto）
   - 密码：scrypt 加盐哈希
   - 会话：随机不透明 token
   - 验证码：服务端生成文本 + SVG；HMAC 签名 token，无状态校验
   ============================================================ */
import crypto from "node:crypto";

// ---- 密码 ----
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(pw), salt, 64);
  return salt.toString("hex") + ":" + hash.toString("hex");
}
export function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [s, h] = stored.split(":");
  const hash = Buffer.from(h, "hex");
  const test = crypto.scryptSync(String(pw), Buffer.from(s, "hex"), 64);
  return hash.length === test.length && crypto.timingSafeEqual(hash, test);
}

// ---- 会话 token ----
export const newToken = () => crypto.randomBytes(24).toString("hex");

// ---- 邮箱校验：仅允许 @test.com ----
export const TEST_DOMAIN = "test.com";
export const emailValid = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || "").trim());
export const emailAllowed = (e) => emailValid(e) && /@test\.com$/i.test(String(e).trim());

// ---- 验证码 ----
const CAPTCHA_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // 去除易混字符 0O1IL
const CAPTCHA_TTL = 5 * 60 * 1000;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[rnd(0, arr.length - 1)];
const hmac = (secret, data) => crypto.createHmac("sha256", secret).update(data).digest("hex");

export function genCaptchaText(n = 5) {
  let t = "";
  for (let i = 0; i < n; i++) t += CAPTCHA_CHARS[rnd(0, CAPTCHA_CHARS.length - 1)];
  return t;
}

// 文本不离开服务端：返回签名 token（HMAC(secret, answer|exp)）+ 失真 SVG
export function issueCaptcha(secret) {
  const text = genCaptchaText();
  const exp = Date.now() + CAPTCHA_TTL;
  const token = `${exp}.${hmac(secret, text.toLowerCase() + "|" + exp)}`;
  return { token, svg: captchaSvg(text), answer: text };
}

export function verifyCaptcha(secret, token, input, { testMode = false } = {}) {
  // 测试模式下接受魔法值，便于自动化测试（生产不接受）
  if (testMode && String(input || "").toUpperCase() === "TESTOK") return true;
  if (!token || !input) return false;
  const [expS, mac] = String(token).split(".");
  const exp = Number(expS);
  if (!exp || Date.now() > exp) return false;
  const expected = hmac(secret, String(input).toLowerCase() + "|" + exp);
  const a = Buffer.from(mac || "", "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function captchaSvg(text) {
  const W = 168, H = 56;
  const colors = ["#2C1338", "#B14FA6", "#0A6FB5", "#1D6E05", "#473F52", "#CE5FBF"];
  let body = "";
  for (let i = 0; i < 5; i++) {
    body += `<line x1="${rnd(0, W)}" y1="${rnd(0, H)}" x2="${rnd(0, W)}" y2="${rnd(0, H)}" stroke="${pick(colors)}" stroke-width="1" opacity="0.35"/>`;
  }
  const step = W / (text.length + 1);
  for (let i = 0; i < text.length; i++) {
    const x = step * (i + 1), y = H / 2 + rnd(-4, 4), rot = rnd(-30, 30), fs = rnd(26, 34);
    body += `<text x="${x}" y="${y}" font-family="'JetBrains Mono',monospace" font-size="${fs}" font-weight="700" fill="${pick(colors)}" text-anchor="middle" dominant-baseline="central" transform="rotate(${rot} ${x} ${y})">${text[i]}</text>`;
  }
  for (let i = 0; i < 26; i++) {
    body += `<circle cx="${rnd(0, W)}" cy="${rnd(0, H)}" r="${rnd(1, 2)}" fill="${pick(colors)}" opacity="0.4"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="验证码"><rect width="${W}" height="${H}" rx="8" fill="#FCECFB"/>${body}</svg>`;
}

// ---- Cookie 解析（避免引入 cookie-parser）----
export function parseCookies(header) {
  const out = {};
  String(header || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i > -1) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
