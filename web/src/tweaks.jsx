/* ============================================================
   LocalTrack — 外观 Tweaks 面板（强调色 / 侧边栏 / 信息密度）
   从设计稿 tweaks-panel.jsx 迁移；去除宿主 postMessage 协议，
   改为应用内浮动面板，配置经设置持久化。
   ============================================================ */
import React, { useState } from "react";

const STYLE = `
.twk-fab{position:fixed;right:18px;bottom:18px;z-index:2147483645;width:42px;height:42px;
  border-radius:50%;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;
  background:var(--pink-500);color:var(--plum-900);box-shadow:0 6px 20px rgba(229,124,216,.45);
  transition:transform .15s var(--ease-out),background .15s}
.twk-fab:hover{background:var(--pink-600);transform:translateY(-1px)}
.twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
  max-height:calc(100vh - 32px);display:flex;flex-direction:column;
  background:rgba(250,249,247,.86);color:#29261b;
  -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
  border:.5px solid rgba(255,255,255,.6);border-radius:14px;
  box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
  font:11.5px/1.4 var(--font-body);overflow:hidden}
.twk-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 8px 10px 14px;user-select:none}
.twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
.twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
  width:22px;height:22px;border-radius:6px;cursor:pointer;font-size:13px;line-height:1}
.twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
.twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;overflow-y:auto;min-height:0}
.twk-row{display:flex;flex-direction:column;gap:5px}
.twk-lbl{display:flex;justify-content:space-between;align-items:baseline;color:rgba(41,38,27,.72)}
.twk-lbl>span:first-child{font-weight:500}
.twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:rgba(41,38,27,.45);padding:10px 0 0}
.twk-sect:first-child{padding-top:0}
.twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;background:rgba(0,0,0,.06);user-select:none}
.twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;background:rgba(255,255,255,.9);
  box-shadow:0 1px 2px rgba(0,0,0,.12);transition:left .15s var(--ease-out),width .15s}
.twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;background:transparent;color:inherit;
  font:inherit;font-weight:500;min-height:22px;border-radius:6px;cursor:pointer;padding:4px 6px;line-height:1.2}
.twk-chips{display:flex;gap:6px}
.twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;padding:0;border:0;border-radius:6px;
  overflow:hidden;cursor:pointer;box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
  transition:transform .12s var(--ease-out),box-shadow .12s}
.twk-chip:hover{transform:translateY(-1px);box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
.twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),0 2px 6px rgba(0,0,0,.15)}
.twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

function isLight(hex) {
  const h = String(hex).replace("#", "");
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, "0");
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}

function Section({ label }) { return <div className="twk-sect">{label}</div>; }

function ColorTweak({ label, value, options, onChange }) {
  return (
    <div className="twk-row">
      <div className="twk-lbl"><span>{label}</span></div>
      <div className="twk-chips" role="radiogroup">
        {options.map((c) => {
          const on = String(c).toLowerCase() === String(value).toLowerCase();
          return (
            <button key={c} type="button" className="twk-chip" role="radio" aria-checked={on}
              data-on={on ? "1" : "0"} title={c} style={{ background: c }} onClick={() => onChange(c)}>
              {on && (
                <svg viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M3 7.2 5.8 10 11 4.2" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                    stroke={isLight(c) ? "rgba(0,0,0,.78)" : "#fff"} />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RadioTweak({ label, value, options, onChange }) {
  const idx = Math.max(0, options.indexOf(value));
  const n = options.length;
  return (
    <div className="twk-row">
      <div className="twk-lbl"><span>{label}</span></div>
      <div className="twk-seg" role="radiogroup">
        <div className="twk-seg-thumb" style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`, width: `calc((100% - 4px) / ${n})` }} />
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={o === value} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
    </div>
  );
}

export function Tweaks({ tweaks, setTweak, accents }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{STYLE}</style>
      {!open && (
        <button className="twk-fab" aria-label="外观设置" title="外观" onClick={() => setOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
          </svg>
        </button>
      )}
      {open && (
        <div className="twk-panel">
          <div className="twk-hd">
            <b>外观 Tweaks</b>
            <button className="twk-x" aria-label="关闭" onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="twk-body">
            <Section label="外观" />
            <ColorTweak label="强调色" value={tweaks.accent} options={accents} onChange={(v) => setTweak("accent", v)} />
            <RadioTweak label="侧边栏" value={tweaks.sidebar} options={["深色", "浅色"]} onChange={(v) => setTweak("sidebar", v)} />
            <RadioTweak label="信息密度" value={tweaks.density} options={["舒适", "紧凑"]} onChange={(v) => setTweak("density", v)} />
          </div>
        </div>
      )}
    </>
  );
}

export default Tweaks;
