/* ============================================================
   Toggl Track 设计系统组件（React ESM 版）
   从 _ds_bundle.js 迁移为模块化组件，样式见 styles/ds-components.css。
   仅导出本应用使用到的组件。
   ============================================================ */
import React from "react";

const PALETTE = [
  "#0B83D9", "#9E5BD9", "#D94182", "#E36A00", "#BF7000", "#2DA608", "#06A893",
  "#C9806B", "#465BB3", "#990099", "#C7AF14", "#566614", "#D92B2B", "#525266",
];

/** 项目色点。可传 color / 调色板 index / 由 name 推导。 */
export function ProjectDot({ color, index, name, size = 10, style, ...rest }) {
  let c = color;
  if (!c && typeof index === "number") c = PALETTE[index % PALETTE.length];
  if (!c && name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    c = PALETTE[h % PALETTE.length];
  }
  if (!c) c = PALETTE[0];
  return (
    <span aria-hidden="true"
      style={{ display: "inline-block", width: size, height: size, borderRadius: 999, background: c, flex: "none", ...style }}
      {...rest} />
  );
}

/** 主操作按钮 —— 药丸形、加粗。 */
export function Button({ variant = "primary", size = "md", fullWidth = false, disabled = false, type = "button", className = "", children, ...rest }) {
  const cls = ["tt-btn", `tt-btn--${variant}`, `tt-btn--${size}`, fullWidth ? "tt-btn--full" : "", className].filter(Boolean).join(" ");
  return <button type={type} className={cls} disabled={disabled} {...rest}>{children != null && <span>{children}</span>}</button>;
}

/** 开关 —— 打开为品牌粉色。 */
export function Switch({ label, checked, defaultChecked, onChange, disabled = false, className = "", ...rest }) {
  const cls = ["tt-switch", disabled ? "tt-switch--disabled" : "", className].filter(Boolean).join(" ");
  return (
    <label className={cls}>
      <input type="checkbox" role="switch" checked={checked} defaultChecked={defaultChecked} onChange={onChange} disabled={disabled} {...rest} />
      <span className="tt-switch__track"><span className="tt-switch__thumb" /></span>
      {label && <span className="tt-switch__label">{label}</span>}
    </label>
  );
}

/** 居中模态框（含遮罩）。 */
export function Dialog({ open = true, title, onClose, footer, children, className = "" }) {
  if (!open) return null;
  return (
    <div className="tt-overlay" onClick={onClose}>
      <div className={["tt-dialog", className].filter(Boolean).join(" ")} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className="tt-dialog__head">
            <h2 className="tt-dialog__title">{title}</h2>
            {onClose && (
              <button className="tt-dialog__x" aria-label="Close" onClick={onClose} type="button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
            )}
          </div>
        )}
        <div className="tt-dialog__body">{children}</div>
        {footer && <div className="tt-dialog__foot">{footer}</div>}
      </div>
    </div>
  );
}
