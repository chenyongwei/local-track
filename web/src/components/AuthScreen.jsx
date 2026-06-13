/* LocalTrack — 登录 / 注册（@test.com + 验证码） */
import React, { useState, useEffect, useCallback } from "react";
import { useData } from "../DataContext.jsx";
import { api } from "../api.js";
import { Icons } from "../icons.jsx";

export function AuthScreen() {
  const { login, register } = useData();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("demo@test.com");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [captcha, setCaptcha] = useState(null); // { token, svg }
  const [captchaText, setCaptchaText] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const refreshCaptcha = useCallback(async () => {
    setCaptchaText("");
    try { setCaptcha(await api.captcha()); } catch { /* ignore */ }
  }, []);
  useEffect(() => { refreshCaptcha(); }, [refreshCaptcha]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setErr(""); setBusy(true);
    const creds = { email: email.trim(), password, captchaToken: captcha && captcha.token, captchaText: captchaText.trim() };
    try {
      if (mode === "login") await login(creds);
      else await register({ ...creds, name: name.trim() });
      // 成功后 DataProvider 会切换到应用界面
    } catch (e2) {
      setErr(e2.message || "操作失败");
      refreshCaptcha();
      setBusy(false);
    }
  };

  const switchMode = (m) => { if (m === mode) return; setMode(m); setErr(""); refreshCaptcha(); };

  return (
    <div className="lt-auth">
      <div className="lt-auth__card">
        <div className="lt-auth__brand">
          <div className="lt-auth__mark"><Icons.Clock width={24} height={24} strokeWidth={2.2} /></div>
          <div>
            <div className="lt-auth__name">LocalTrack</div>
            <div className="lt-auth__tag">本地时间投入分析</div>
          </div>
        </div>

        <div className="lt-auth__tabs">
          <button type="button" className={"lt-auth__tab" + (mode === "login" ? " is-on" : "")} onClick={() => switchMode("login")}>登录</button>
          <button type="button" className={"lt-auth__tab" + (mode === "register" ? " is-on" : "")} onClick={() => switchMode("register")}>注册</button>
        </div>

        <form className="lt-auth__form" onSubmit={submit}>
          <label className="lt-auth__field">
            <span>邮箱</span>
            <input className="lt-input" type="email" autoComplete="username" placeholder="you@test.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {mode === "register" && (
            <label className="lt-auth__field">
              <span>昵称（可选）</span>
              <input className="lt-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="如何称呼你" />
            </label>
          )}
          <label className="lt-auth__field">
            <span>密码</span>
            <input className="lt-input" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "register" ? "至少 6 位" : "密码"} />
          </label>
          <label className="lt-auth__field">
            <span>验证码</span>
            <div className="lt-auth__captcha">
              <span className="lt-auth__captchaimg" onClick={refreshCaptcha} title="点击刷新" role="img" aria-label="验证码图片"
                dangerouslySetInnerHTML={{ __html: captcha ? captcha.svg : "" }} />
              <input className="lt-input" value={captchaText} onChange={(e) => setCaptchaText(e.target.value)} placeholder="输入图中字符" autoComplete="off" />
              <button type="button" className="lt-ibtn lt-auth__refresh" onClick={refreshCaptcha} aria-label="刷新验证码"><Icons.Sync width={16} height={16} /></button>
            </div>
          </label>

          {err && <div className="lt-auth__err"><Icons.Alert width={15} height={15} />{err}</div>}

          <button className="lt-btn-primary lt-auth__submit" type="submit" disabled={busy}>
            {busy ? "请稍候…" : (mode === "login" ? "登录" : "注册并进入")}
          </button>
        </form>

        <div className="lt-auth__hint">
          仅支持 <strong>@test.com</strong> 邮箱 · 演示账户 <code>demo@test.com / demo1234</code>
        </div>
      </div>
    </div>
  );
}

export default AuthScreen;
