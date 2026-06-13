/* @ds-bundle: {"format":3,"namespace":"TogglTrackDesignSystem_348856","components":[{"name":"Avatar","sourcePath":"components/core/Avatar.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Tag","sourcePath":"components/core/Tag.jsx"},{"name":"Card","sourcePath":"components/data/Card.jsx"},{"name":"ProjectDot","sourcePath":"components/data/ProjectDot.jsx"},{"name":"TimeEntryRow","sourcePath":"components/data/TimeEntryRow.jsx"},{"name":"Timer","sourcePath":"components/data/Timer.jsx"},{"name":"Dialog","sourcePath":"components/feedback/Dialog.jsx"},{"name":"Tooltip","sourcePath":"components/feedback/Tooltip.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"}],"sourceHashes":{"components/core/Avatar.jsx":"17e14f0adc42","components/core/Badge.jsx":"1310fca96e72","components/core/Button.jsx":"df1da1cf9839","components/core/IconButton.jsx":"480553a99fb1","components/core/Tag.jsx":"96e222783826","components/data/Card.jsx":"2bc20c125b1c","components/data/ProjectDot.jsx":"787e36c998cf","components/data/TimeEntryRow.jsx":"0f3c96d97c6b","components/data/Timer.jsx":"c5c9d23d1dd6","components/feedback/Dialog.jsx":"74f7eac92660","components/feedback/Tooltip.jsx":"eb9d9cadb263","components/forms/Checkbox.jsx":"697356246e88","components/forms/Input.jsx":"db55a798ed61","components/forms/Select.jsx":"f8e22d06e887","components/forms/Switch.jsx":"42d2e6b20ff3"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.TogglTrackDesignSystem_348856 = window.TogglTrackDesignSystem_348856 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-avatar{
  display:inline-flex;align-items:center;justify-content:center;
  font-family:var(--font-body);font-weight:var(--weight-bold);
  border-radius:var(--radius-pill);overflow:hidden;flex:none;
  color:var(--plum-900);background:var(--pink-300);
  user-select:none;
}
.tt-avatar img{width:100%;height:100%;object-fit:cover;}
.tt-avatar--sm{width:28px;height:28px;font-size:var(--text-xs);}
.tt-avatar--md{width:36px;height:36px;font-size:var(--text-sm);}
.tt-avatar--lg{width:48px;height:48px;font-size:var(--text-md);}
.tt-avatar__ring{box-shadow:0 0 0 2px var(--surface-card),0 0 0 4px var(--pink-400);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "avatar");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}
const PALETTE = ["#0B83D9", "#9E5BD9", "#D94182", "#E36A00", "#2DA608", "#06A893", "#465BB3"];
function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
}
function colorFor(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = h * 31 + name.charCodeAt(i) >>> 0;
  return PALETTE[h % PALETTE.length];
}

/** Circular user avatar — image, or auto-colored initials fallback. */
function Avatar({
  name = "",
  src,
  size = "md",
  ring = false,
  className = "",
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-avatar", `tt-avatar--${size}`, ring ? "tt-avatar__ring" : "", className].filter(Boolean).join(" ");
  const bg = src ? undefined : colorFor(name);
  const fg = src ? undefined : "#fff";
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls,
    style: {
      background: bg,
      color: fg
    },
    title: name
  }, rest), src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: name
  }) : initials(name));
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-badge{
  display:inline-flex;align-items:center;justify-content:center;
  font-family:var(--font-body);font-weight:var(--weight-bold);
  font-size:var(--text-2xs);letter-spacing:var(--tracking-wide);
  text-transform:uppercase;padding:3px 8px;border-radius:var(--radius-sm);
  line-height:1.1;
}
.tt-badge--neutral{background:var(--surface-subtle);color:var(--text-secondary);}
.tt-badge--success{background:var(--green-100);color:#1d7a06;}
.tt-badge--info{background:var(--blue-100);color:#0a5a96;}
.tt-badge--warning{background:var(--orange-100);color:#a64d00;}
.tt-badge--danger{background:var(--red-100);color:#9e1f1f;}
.tt-badge--brand{background:var(--pink-100);color:var(--pink-700);}
.tt-badge--count{
  min-width:18px;height:18px;padding:0 5px;border-radius:var(--radius-pill);
  font-size:var(--text-2xs);text-transform:none;letter-spacing:0;
  background:var(--color-primary);color:var(--color-on-primary);
}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "badge");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Small status / count label. */
function Badge({
  tone = "neutral",
  count = false,
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-badge", count ? "tt-badge--count" : `tt-badge--${tone}`, className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  font-family:var(--font-body);font-weight:var(--weight-bold);
  border:1px solid transparent;border-radius:var(--radius-pill);
  cursor:pointer;white-space:nowrap;text-decoration:none;
  transition:background var(--dur-base) var(--ease-out),
    color var(--dur-base) var(--ease-out),
    border-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}
.tt-btn:focus-visible{outline:none;box-shadow:var(--shadow-focus);}
.tt-btn:active{transform:translateY(1px);}
.tt-btn--sm{font-size:var(--text-sm);padding:7px 16px;}
.tt-btn--md{font-size:var(--text-base);padding:10px 22px;}
.tt-btn--lg{font-size:var(--text-md);padding:14px 30px;}
.tt-btn--full{width:100%;}

.tt-btn--primary{background:var(--color-primary);color:var(--color-on-primary);}
.tt-btn--primary:hover{background:var(--color-primary-hover);}
.tt-btn--primary:active{background:var(--color-primary-press);}

.tt-btn--secondary{background:var(--surface-card);color:var(--text-primary);border-color:var(--border-default);}
.tt-btn--secondary:hover{background:var(--surface-hover);border-color:var(--border-strong);}

.tt-btn--ghost{background:transparent;color:var(--text-primary);}
.tt-btn--ghost:hover{background:var(--surface-hover);}

.tt-btn--dark{background:var(--plum-900);color:var(--white);}
.tt-btn--dark:hover{background:var(--plum-800);}

.tt-btn--danger{background:var(--status-danger);color:var(--white);}
.tt-btn--danger:hover{filter:brightness(0.92);}

.tt-btn:disabled,.tt-btn[aria-disabled="true"]{
  opacity:.5;cursor:not-allowed;pointer-events:none;transform:none;
}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "button");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/**
 * Toggl Track primary action button — pill-shaped, bold.
 */
function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  iconLeft = null,
  iconRight = null,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-btn", `tt-btn--${variant}`, `tt-btn--${size}`, fullWidth ? "tt-btn--full" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    className: cls,
    disabled: disabled
  }, rest), iconLeft, children != null && /*#__PURE__*/React.createElement("span", null, children), iconRight);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-iconbtn{
  display:inline-flex;align-items:center;justify-content:center;
  border:1px solid transparent;border-radius:var(--radius-md);
  cursor:pointer;color:var(--text-secondary);background:transparent;
  transition:background var(--dur-base) var(--ease-out),
    color var(--dur-base) var(--ease-out),box-shadow var(--dur-base) var(--ease-out);
}
.tt-iconbtn:hover{background:var(--surface-hover);color:var(--text-primary);}
.tt-iconbtn:focus-visible{outline:none;box-shadow:var(--shadow-focus);}
.tt-iconbtn:active{transform:translateY(1px);}
.tt-iconbtn--sm{width:30px;height:30px;}
.tt-iconbtn--md{width:38px;height:38px;}
.tt-iconbtn--lg{width:46px;height:46px;}
.tt-iconbtn--solid{background:var(--color-primary);color:var(--color-on-primary);}
.tt-iconbtn--solid:hover{background:var(--color-primary-hover);color:var(--color-on-primary);}
.tt-iconbtn--round{border-radius:var(--radius-pill);}
.tt-iconbtn:disabled{opacity:.45;cursor:not-allowed;pointer-events:none;}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "iconbutton");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Square/round icon-only button for toolbars and rows. */
function IconButton({
  size = "md",
  solid = false,
  round = false,
  label,
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-iconbtn", `tt-iconbtn--${size}`, solid ? "tt-iconbtn--solid" : "", round ? "tt-iconbtn--round" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    className: cls,
    "aria-label": label,
    title: label
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/core/Tag.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-tag{
  display:inline-flex;align-items:center;gap:6px;
  font-family:var(--font-body);font-size:var(--text-sm);font-weight:var(--weight-semibold);
  padding:4px 12px;border-radius:var(--radius-pill);
  background:var(--surface-subtle);color:var(--text-secondary);
  border:1px solid transparent;line-height:1.2;white-space:nowrap;
}
.tt-tag--brand{background:var(--pink-100);color:var(--pink-700);}
.tt-tag--outline{background:transparent;border-color:var(--border-default);color:var(--text-secondary);}
.tt-tag__dot{width:9px;height:9px;border-radius:var(--radius-pill);flex:none;}
.tt-tag__x{
  display:inline-flex;cursor:pointer;border:0;background:none;padding:0;margin-left:2px;
  color:currentColor;opacity:.6;font-size:13px;line-height:1;
}
.tt-tag__x:hover{opacity:1;}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "tag");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Pill chip for projects, filters and labels — optional color dot + dismiss. */
function Tag({
  variant = "default",
  color,
  onRemove,
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-tag", `tt-tag--${variant}`, className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), color && /*#__PURE__*/React.createElement("span", {
    className: "tt-tag__dot",
    style: {
      background: color
    }
  }), children, onRemove && /*#__PURE__*/React.createElement("button", {
    className: "tt-tag__x",
    "aria-label": "Remove",
    onClick: onRemove
  }, "\u2715"));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Tag.jsx", error: String((e && e.message) || e) }); }

// components/data/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-card{
  background:var(--surface-card);border-radius:var(--radius-xl);
  border:1px solid var(--border-subtle);
  transition:box-shadow var(--dur-base) var(--ease-out),transform var(--dur-base) var(--ease-out),border-color var(--dur-base) var(--ease-out);
}
.tt-card--flat{box-shadow:none;}
.tt-card--raised{box-shadow:var(--shadow-md);border-color:transparent;}
.tt-card--interactive{cursor:pointer;}
.tt-card--interactive:hover{box-shadow:var(--shadow-lg);transform:translateY(-2px);border-color:transparent;}
.tt-card--pad-sm{padding:var(--space-4);}
.tt-card--pad-md{padding:var(--space-6);}
.tt-card--pad-lg{padding:var(--space-8);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "card");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Rounded surface container. */
function Card({
  elevation = "flat",
  padding = "md",
  interactive = false,
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const cls = ["tt-card", `tt-card--${elevation}`, `tt-card--pad-${padding}`, interactive ? "tt-card--interactive" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/Card.jsx", error: String((e && e.message) || e) }); }

// components/data/ProjectDot.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const PALETTE = ["#0B83D9", "#9E5BD9", "#D94182", "#E36A00", "#BF7000", "#2DA608", "#06A893", "#C9806B", "#465BB3", "#990099", "#C7AF14", "#566614", "#D92B2B", "#525266"];

/**
 * Colored project dot. Pass an explicit `color`, a palette `index` (0-13),
 * or a `name` to derive one deterministically.
 */
function ProjectDot({
  color,
  index,
  name,
  size = 10,
  style,
  ...rest
}) {
  let c = color;
  if (!c && typeof index === "number") c = PALETTE[index % PALETTE.length];
  if (!c && name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = h * 31 + name.charCodeAt(i) >>> 0;
    c = PALETTE[h % PALETTE.length];
  }
  if (!c) c = PALETTE[0];
  return /*#__PURE__*/React.createElement("span", _extends({
    "aria-hidden": "true",
    style: {
      display: "inline-block",
      width: size,
      height: size,
      borderRadius: "999px",
      background: c,
      flex: "none",
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { ProjectDot });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/ProjectDot.jsx", error: String((e && e.message) || e) }); }

// components/data/TimeEntryRow.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-entry{
  display:flex;align-items:center;gap:14px;font-family:var(--font-body);
  padding:12px 16px;background:var(--surface-card);
  border-bottom:1px solid var(--border-subtle);
  transition:background var(--dur-fast) var(--ease-out);
}
.tt-entry:hover{background:var(--gray-50);}
.tt-entry__main{flex:1;min-width:0;}
.tt-entry__desc{
  font-size:var(--text-base);font-weight:var(--weight-medium);color:var(--text-primary);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.tt-entry__desc--empty{color:var(--text-tertiary);font-style:italic;font-weight:var(--weight-regular);}
.tt-entry__meta{display:flex;align-items:center;gap:7px;margin-top:3px;}
.tt-entry__proj{font-size:var(--text-sm);font-weight:var(--weight-semibold);}
.tt-entry__tags{display:flex;align-items:center;gap:6px;color:var(--text-tertiary);font-size:var(--text-xs);}
.tt-entry__count{
  font-size:var(--text-xs);font-weight:var(--weight-bold);color:var(--text-secondary);
  background:var(--surface-subtle);border-radius:var(--radius-pill);padding:2px 8px;
}
.tt-entry__bill{display:inline-flex;color:var(--billable);}
.tt-entry__dur{
  font-family:var(--font-mono);font-variant-numeric:tabular-nums;
  font-size:var(--text-base);font-weight:var(--weight-semibold);color:var(--text-primary);
}
.tt-entry__play{
  width:34px;height:34px;border-radius:var(--radius-pill);border:0;background:transparent;cursor:pointer;
  display:inline-flex;align-items:center;justify-content:center;color:var(--gray-400);
  transition:background var(--dur-fast) var(--ease-out),color var(--dur-fast) var(--ease-out);
}
.tt-entry__play:hover{background:var(--pink-100);color:var(--color-primary);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "timeentryrow");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** One row in the time-entries list. */
function TimeEntryRow({
  description,
  project,
  tags = [],
  count = 1,
  billable = false,
  duration,
  onResume,
  className = "",
  ...rest
}) {
  ensureStyles();
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ["tt-entry", className].filter(Boolean).join(" ")
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "tt-entry__main"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tt-entry__desc" + (description ? "" : " tt-entry__desc--empty")
  }, count > 1 && /*#__PURE__*/React.createElement("span", {
    className: "tt-entry__count",
    style: {
      marginRight: 8
    }
  }, count), description || "(no description)"), /*#__PURE__*/React.createElement("div", {
    className: "tt-entry__meta"
  }, project && /*#__PURE__*/React.createElement("span", {
    className: "tt-entry__proj",
    style: {
      color: project.color
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.ProjectDot, {
    color: project.color,
    style: {
      marginRight: 6
    }
  }), project.name), tags.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "tt-entry__tags"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: "1.4",
    fill: "currentColor"
  })), tags.join(", ")))), billable && /*#__PURE__*/React.createElement("span", {
    className: "tt-entry__bill",
    title: "Billable"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "18",
    height: "18",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "1",
    x2: "12",
    y2: "23"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "tt-entry__dur"
  }, duration), /*#__PURE__*/React.createElement("button", {
    className: "tt-entry__play",
    "aria-label": "Resume",
    onClick: onResume,
    type: "button"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8 5v14l11-7z"
  }))));
}
Object.assign(__ds_scope, { TimeEntryRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/TimeEntryRow.jsx", error: String((e && e.message) || e) }); }

// components/data/Timer.jsx
try { (() => {
const CSS = `
.tt-timer{
  display:flex;align-items:center;gap:12px;font-family:var(--font-body);
  background:var(--surface-card);border:1px solid var(--border-subtle);
  border-radius:var(--radius-lg);padding:8px 8px 8px 18px;box-shadow:var(--shadow-sm);
}
.tt-timer__desc{
  border:0;outline:none;background:none;flex:1;min-width:0;
  font-family:var(--font-body);font-size:var(--text-md);font-weight:var(--weight-medium);
  color:var(--text-primary);
}
.tt-timer__desc::placeholder{color:var(--text-tertiary);font-weight:var(--weight-regular);}
.tt-timer__proj{
  display:inline-flex;align-items:center;gap:7px;cursor:pointer;
  font-size:var(--text-sm);font-weight:var(--weight-semibold);color:var(--text-secondary);
  padding:6px 10px;border-radius:var(--radius-md);white-space:nowrap;
}
.tt-timer__proj:hover{background:var(--surface-hover);}
.tt-timer__dur{
  font-family:var(--font-mono);font-variant-numeric:tabular-nums;
  font-size:var(--text-lg);font-weight:var(--weight-bold);color:var(--text-primary);
  min-width:96px;text-align:right;letter-spacing:-0.01em;
}
.tt-timer__btn{
  width:48px;height:48px;border-radius:var(--radius-pill);border:0;cursor:pointer;flex:none;
  display:inline-flex;align-items:center;justify-content:center;color:#fff;
  transition:background var(--dur-base) var(--ease-out),transform var(--dur-fast) var(--ease-out);
}
.tt-timer__btn--start{background:var(--color-primary);color:var(--color-on-primary);}
.tt-timer__btn--start:hover{background:var(--color-primary-hover);}
.tt-timer__btn--stop{background:var(--status-danger);}
.tt-timer__btn--stop:hover{filter:brightness(.93);}
.tt-timer__btn:active{transform:scale(.94);}
.tt-timer--running{border-color:var(--pink-300);box-shadow:0 0 0 3px var(--pink-100);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "timer");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}
function fmt(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor(s % 3600 / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

/**
 * The Toggl Track timer bar: description input, project chip, live duration,
 * and a pink Start / red Stop button. Self-counts while running.
 */
function Timer({
  running = false,
  description = "",
  project = null,
  elapsed = 0,
  onStart,
  onStop,
  onDescriptionChange,
  onProjectClick,
  className = ""
}) {
  ensureStyles();
  const [secs, setSecs] = React.useState(elapsed);
  React.useEffect(() => {
    setSecs(elapsed);
  }, [elapsed]);
  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  return /*#__PURE__*/React.createElement("div", {
    className: ["tt-timer", running ? "tt-timer--running" : "", className].filter(Boolean).join(" ")
  }, /*#__PURE__*/React.createElement("input", {
    className: "tt-timer__desc",
    placeholder: "What are you working on?",
    value: description,
    onChange: e => onDescriptionChange && onDescriptionChange(e.target.value)
  }), /*#__PURE__*/React.createElement("button", {
    className: "tt-timer__proj",
    onClick: onProjectClick,
    type: "button"
  }, project ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(__ds_scope.ProjectDot, {
    color: project.color
  }), " ", project.name) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      lineHeight: 1
    }
  }, "\uFF0B"), " Project")), /*#__PURE__*/React.createElement("span", {
    className: "tt-timer__dur"
  }, fmt(running ? secs : elapsed)), running ? /*#__PURE__*/React.createElement("button", {
    className: "tt-timer__btn tt-timer__btn--stop",
    onClick: onStop,
    "aria-label": "Stop timer",
    type: "button"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "6",
    y: "6",
    width: "12",
    height: "12",
    rx: "2"
  }))) : /*#__PURE__*/React.createElement("button", {
    className: "tt-timer__btn tt-timer__btn--start",
    onClick: onStart,
    "aria-label": "Start timer",
    type: "button"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "18",
    height: "18",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8 5v14l11-7z"
  }))));
}
Object.assign(__ds_scope, { Timer });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/Timer.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Dialog.jsx
try { (() => {
const CSS = `
.tt-overlay{
  position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;
  background:rgba(28,10,38,.55);padding:24px;
  animation:tt-fade var(--dur-base) var(--ease-out);
}
.tt-dialog{
  background:var(--surface-card);border-radius:var(--radius-2xl);box-shadow:var(--shadow-xl);
  width:100%;max-width:480px;max-height:90vh;overflow:auto;
  font-family:var(--font-body);
  animation:tt-pop var(--dur-slow) var(--ease-out);
}
.tt-dialog__head{display:flex;align-items:flex-start;gap:16px;padding:24px 24px 0;}
.tt-dialog__title{flex:1;font-family:var(--font-display);font-size:var(--text-lg);font-weight:var(--weight-bold);color:var(--text-primary);margin:0;}
.tt-dialog__x{
  border:0;background:none;cursor:pointer;color:var(--text-tertiary);
  width:32px;height:32px;border-radius:var(--radius-md);display:inline-flex;align-items:center;justify-content:center;flex:none;
}
.tt-dialog__x:hover{background:var(--surface-hover);color:var(--text-primary);}
.tt-dialog__body{padding:12px 24px 20px;color:var(--text-secondary);font-size:var(--text-base);line-height:var(--leading-normal);}
.tt-dialog__foot{display:flex;justify-content:flex-end;gap:10px;padding:0 24px 24px;}
@keyframes tt-fade{from{opacity:0}to{opacity:1}}
@keyframes tt-pop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.tt-overlay,.tt-dialog{animation:none}}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "dialog");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Centered modal dialog with overlay. */
function Dialog({
  open = true,
  title,
  onClose,
  footer,
  children,
  className = ""
}) {
  ensureStyles();
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "tt-overlay",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: ["tt-dialog", className].filter(Boolean).join(" "),
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title,
    onClick: e => e.stopPropagation()
  }, title && /*#__PURE__*/React.createElement("div", {
    className: "tt-dialog__head"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "tt-dialog__title"
  }, title), onClose && /*#__PURE__*/React.createElement("button", {
    className: "tt-dialog__x",
    "aria-label": "Close",
    onClick: onClose,
    type: "button"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "18",
    height: "18",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 6L6 18M6 6l12 12"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "tt-dialog__body"
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    className: "tt-dialog__foot"
  }, footer)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Tooltip.jsx
try { (() => {
const CSS = `
.tt-tip{position:relative;display:inline-flex;}
.tt-tip__bubble{
  position:absolute;z-index:50;left:50%;transform:translateX(-50%) translateY(4px);
  bottom:calc(100% + 8px);
  background:var(--plum-900);color:#fff;font-family:var(--font-body);
  font-size:var(--text-xs);font-weight:var(--weight-medium);line-height:1.3;
  padding:6px 10px;border-radius:var(--radius-sm);white-space:nowrap;
  box-shadow:var(--shadow-md);opacity:0;pointer-events:none;
  transition:opacity var(--dur-base) var(--ease-out),transform var(--dur-base) var(--ease-out);
}
.tt-tip__bubble::after{
  content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);
  border:5px solid transparent;border-top-color:var(--plum-900);
}
.tt-tip:hover .tt-tip__bubble,.tt-tip:focus-within .tt-tip__bubble{
  opacity:1;transform:translateX(-50%) translateY(0);
}
.tt-tip__bubble--bottom{bottom:auto;top:calc(100% + 8px);}
.tt-tip__bubble--bottom::after{top:auto;bottom:100%;border-top-color:transparent;border-bottom-color:var(--plum-900);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "tooltip");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Hover/focus tooltip — wraps a trigger element. */
function Tooltip({
  label,
  placement = "top",
  children,
  className = ""
}) {
  ensureStyles();
  return /*#__PURE__*/React.createElement("span", {
    className: ["tt-tip", className].filter(Boolean).join(" ")
  }, children, /*#__PURE__*/React.createElement("span", {
    className: "tt-tip__bubble" + (placement === "bottom" ? " tt-tip__bubble--bottom" : ""),
    role: "tooltip"
  }, label));
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Tooltip.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-check{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-body);cursor:pointer;user-select:none;}
.tt-check input{position:absolute;opacity:0;width:0;height:0;}
.tt-check__box{
  width:20px;height:20px;border-radius:var(--radius-sm);flex:none;
  border:2px solid var(--border-strong);background:var(--surface-card);
  display:inline-flex;align-items:center;justify-content:center;color:#fff;
  transition:background var(--dur-fast) var(--ease-out),border-color var(--dur-fast) var(--ease-out);
}
.tt-check__box svg{opacity:0;transform:scale(.6);transition:all var(--dur-fast) var(--ease-out);}
.tt-check input:checked + .tt-check__box{background:var(--color-primary);border-color:var(--color-primary);}
.tt-check input:checked + .tt-check__box svg{opacity:1;transform:scale(1);}
.tt-check input:focus-visible + .tt-check__box{box-shadow:var(--shadow-focus);}
.tt-check__label{font-size:var(--text-base);color:var(--text-primary);}
.tt-check--disabled{opacity:.5;cursor:not-allowed;}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "checkbox");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Checkbox with the brand pink fill + check glyph. */
function Checkbox({
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  className = "",
  ...rest
}) {
  ensureStyles();
  return /*#__PURE__*/React.createElement("label", {
    className: ["tt-check", disabled ? "tt-check--disabled" : "", className].filter(Boolean).join(" ")
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    checked: checked,
    defaultChecked: defaultChecked,
    onChange: onChange,
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "tt-check__box"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "13",
    height: "13",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "3.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 13l4 4L19 7"
  }))), label && /*#__PURE__*/React.createElement("span", {
    className: "tt-check__label"
  }, label));
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-field{display:flex;flex-direction:column;gap:6px;font-family:var(--font-body);}
.tt-field__label{font-size:var(--text-sm);font-weight:var(--weight-semibold);color:var(--text-primary);}
.tt-field__hint{font-size:var(--text-xs);color:var(--text-tertiary);}
.tt-field__err{font-size:var(--text-xs);color:var(--status-danger);font-weight:var(--weight-medium);}
.tt-input{
  display:flex;align-items:center;gap:8px;
  background:var(--surface-card);border:1px solid var(--border-default);
  border-radius:var(--radius-md);padding:0 12px;height:42px;
  transition:border-color var(--dur-base) var(--ease-out),box-shadow var(--dur-base) var(--ease-out);
}
.tt-input:hover{border-color:var(--border-strong);}
.tt-input:focus-within{border-color:var(--border-focus);box-shadow:var(--shadow-focus);}
.tt-input--err{border-color:var(--status-danger);}
.tt-input--err:focus-within{box-shadow:0 0 0 3px var(--red-100);}
.tt-input input{
  border:0;outline:none;background:none;width:100%;
  font-family:var(--font-body);font-size:var(--text-base);color:var(--text-primary);
}
.tt-input input::placeholder{color:var(--text-tertiary);}
.tt-input__icon{display:inline-flex;color:var(--text-tertiary);flex:none;}
.tt-input--disabled{background:var(--surface-subtle);opacity:.7;pointer-events:none;}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "input");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Labeled text input with optional icon, hint and error. */
function Input({
  label,
  hint,
  error,
  iconLeft,
  iconRight,
  disabled = false,
  id,
  className = "",
  ...rest
}) {
  ensureStyles();
  const fieldId = id || (label ? `tt-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    className: ["tt-field", className].filter(Boolean).join(" ")
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "tt-field__label",
    htmlFor: fieldId
  }, label), /*#__PURE__*/React.createElement("div", {
    className: ["tt-input", error ? "tt-input--err" : "", disabled ? "tt-input--disabled" : ""].filter(Boolean).join(" ")
  }, iconLeft && /*#__PURE__*/React.createElement("span", {
    className: "tt-input__icon"
  }, iconLeft), /*#__PURE__*/React.createElement("input", _extends({
    id: fieldId,
    disabled: disabled
  }, rest)), iconRight && /*#__PURE__*/React.createElement("span", {
    className: "tt-input__icon"
  }, iconRight)), error ? /*#__PURE__*/React.createElement("span", {
    className: "tt-field__err"
  }, error) : hint ? /*#__PURE__*/React.createElement("span", {
    className: "tt-field__hint"
  }, hint) : null);
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-select{display:flex;flex-direction:column;gap:6px;font-family:var(--font-body);}
.tt-select__label{font-size:var(--text-sm);font-weight:var(--weight-semibold);color:var(--text-primary);}
.tt-select__wrap{position:relative;display:flex;align-items:center;}
.tt-select select{
  appearance:none;width:100%;height:42px;padding:0 38px 0 12px;
  font-family:var(--font-body);font-size:var(--text-base);color:var(--text-primary);
  background:var(--surface-card);border:1px solid var(--border-default);
  border-radius:var(--radius-md);cursor:pointer;
  transition:border-color var(--dur-base) var(--ease-out),box-shadow var(--dur-base) var(--ease-out);
}
.tt-select select:hover{border-color:var(--border-strong);}
.tt-select select:focus{outline:none;border-color:var(--border-focus);box-shadow:var(--shadow-focus);}
.tt-select__chev{position:absolute;right:12px;pointer-events:none;color:var(--text-tertiary);}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "select");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Labeled native select with a custom chevron. */
function Select({
  label,
  options = [],
  id,
  className = "",
  children,
  ...rest
}) {
  ensureStyles();
  const fieldId = id || (label ? `tt-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    className: ["tt-select", className].filter(Boolean).join(" ")
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "tt-select__label",
    htmlFor: fieldId
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "tt-select__wrap"
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: fieldId
  }, rest), children || options.map(o => {
    const value = typeof o === "string" ? o : o.value;
    const text = typeof o === "string" ? o : o.label;
    return /*#__PURE__*/React.createElement("option", {
      key: value,
      value: value
    }, text);
  })), /*#__PURE__*/React.createElement("svg", {
    className: "tt-select__chev",
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M6 9l6 6 6-6"
  }))));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.tt-switch{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-body);cursor:pointer;user-select:none;}
.tt-switch input{position:absolute;opacity:0;width:0;height:0;}
.tt-switch__track{
  width:42px;height:24px;border-radius:var(--radius-pill);flex:none;
  background:var(--gray-300);position:relative;
  transition:background var(--dur-base) var(--ease-out);
}
.tt-switch__thumb{
  position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:var(--radius-pill);
  background:#fff;box-shadow:var(--shadow-sm);
  transition:transform var(--dur-base) var(--ease-out);
}
.tt-switch input:checked + .tt-switch__track{background:var(--color-primary);}
.tt-switch input:checked + .tt-switch__track .tt-switch__thumb{transform:translateX(18px);}
.tt-switch input:focus-visible + .tt-switch__track{box-shadow:var(--shadow-focus);}
.tt-switch__label{font-size:var(--text-base);color:var(--text-primary);}
.tt-switch--disabled{opacity:.5;cursor:not-allowed;}
`;
let injected = false;
function ensureStyles() {
  if (injected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.setAttribute("data-tt", "switch");
  el.textContent = CSS;
  document.head.appendChild(el);
  injected = true;
}

/** Toggle switch — pink when on. */
function Switch({
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  className = "",
  ...rest
}) {
  ensureStyles();
  return /*#__PURE__*/React.createElement("label", {
    className: ["tt-switch", disabled ? "tt-switch--disabled" : "", className].filter(Boolean).join(" ")
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    role: "switch",
    checked: checked,
    defaultChecked: defaultChecked,
    onChange: onChange,
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "tt-switch__track"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tt-switch__thumb"
  })), label && /*#__PURE__*/React.createElement("span", {
    className: "tt-switch__label"
  }, label));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.ProjectDot = __ds_scope.ProjectDot;

__ds_ns.TimeEntryRow = __ds_scope.TimeEntryRow;

__ds_ns.Timer = __ds_scope.Timer;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Tooltip = __ds_scope.Tooltip;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

})();
