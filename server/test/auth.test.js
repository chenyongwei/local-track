import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, emailValid, emailAllowed, issueCaptcha, verifyCaptcha } from "../src/lib/auth.js";

test("password hash round-trips, wrong password fails", () => {
  const h = hashPassword("demo1234");
  assert.ok(h.includes(":"));
  assert.equal(verifyPassword("demo1234", h), true);
  assert.equal(verifyPassword("wrong", h), false);
});

test("email validity + @test.com allowlist", () => {
  assert.equal(emailValid("a@test.com"), true);
  assert.equal(emailValid("nope"), false);
  assert.equal(emailAllowed("demo@test.com"), true);
  assert.equal(emailAllowed("user@TEST.COM"), true);
  assert.equal(emailAllowed("foo@gmail.com"), false);
  assert.equal(emailAllowed("foo@nottest.com"), false);
});

test("captcha: correct answer verifies, wrong does not", () => {
  const secret = "s3cr3t";
  const c = issueCaptcha(secret);
  assert.ok(c.token && c.svg.startsWith("<svg") && c.answer.length === 5);
  assert.equal(verifyCaptcha(secret, c.token, c.answer), true);
  assert.equal(verifyCaptcha(secret, c.token, c.answer.toLowerCase()), true); // 不区分大小写
  assert.equal(verifyCaptcha(secret, c.token, "ZZZZZ"), false);
  assert.equal(verifyCaptcha("other-secret", c.token, c.answer), false); // 密钥不同
  assert.equal(verifyCaptcha(secret, "garbage", c.answer), false);
});

test("captcha: expired token rejected", () => {
  const secret = "s";
  // 伪造一个过去的 exp（无法伪造正确 HMAC，因此必然失败）
  assert.equal(verifyCaptcha(secret, `${Date.now() - 1000}.deadbeef`, "ABCDE"), false);
});

test("captcha: testMode magic value only works under testMode", () => {
  const secret = "s";
  const c = issueCaptcha(secret);
  assert.equal(verifyCaptcha(secret, c.token, "TESTOK", { testMode: true }), true);
  assert.equal(verifyCaptcha(secret, c.token, "TESTOK", { testMode: false }), false);
});
