/* LocalTrack — 图标集（Lucide 风格圆角线性图标）*/
import React from "react";

const I = (paths, props) => (p) =>
  React.createElement(
    "svg",
    Object.assign(
      { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" },
      props, p
    ),
    paths.map((d, i) =>
      typeof d === "string"
        ? React.createElement("path", { key: i, d })
        : React.createElement(d.t, Object.assign({ key: i }, d)))
  );

export const Icons = {
  Calendar: I(["M8 2v4", "M16 2v4", "M3 10h18", { t: "rect", x: 3, y: 4, width: 18, height: 18, rx: 2 }]),
  List: I(["M8 6h13", "M8 12h13", "M8 18h13", "M3 6h.01", "M3 12h.01", "M3 18h.01"]),
  Target: I([{ t: "circle", cx: 12, cy: 12, r: 9 }, { t: "circle", cx: 12, cy: 12, r: 5 }, { t: "circle", cx: 12, cy: 12, r: 1 }]),
  Compass: I([{ t: "circle", cx: 12, cy: 12, r: 9 }, "M16.2 7.8l-2.9 6.3-6.3 2.9 2.9-6.3 6.3-2.9z"]),
  Chart: I(["M3 3v18h18", "M7 15l3-4 3 3 4-6"]),
  Folder: I(["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]),
  Settings: I([{ t: "circle", cx: 12, cy: 12, r: 3 }, "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 8 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.6 15a1.65 1.65 0 0 0-1.51-1H2a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 3.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 8 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.2.5.66.86 1.21.99H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]),
  Plus: I(["M12 5v14", "M5 12h14"]),
  Search: I([{ t: "circle", cx: 11, cy: 11, r: 7 }, "M21 21l-4.3-4.3"]),
  Chevron: I(["M9 18l6-6-6-6"]),
  ChevL: I(["M15 18l-6-6 6-6"]),
  ChevR: I(["M9 18l6-6-6-6"]),
  ChevD: I(["M6 9l6 6 6-6"]),
  Tag: I(["M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z", { t: "circle", cx: 7, cy: 7, r: 1 }]),
  Sync: I(["M21 2v6h-6", "M3 22v-6h6", "M3.5 9a9 9 0 0 1 14.85-3.36L21 8", "M20.5 15a9 9 0 0 1-14.85 3.36L3 16"]),
  Sparkle: I(["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z", "M19 15l.7 1.9L21.6 18l-1.9.7L19 21l-.7-1.9L16.4 18l1.9-.7z"]),
  Check: I(["M20 6L9 17l-5-5"]),
  Alert: I(["M12 9v4", "M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"]),
  Trend: I(["M23 6l-9.5 9.5-5-5L1 18", "M17 6h6v6"]),
  Play: I([{ t: "path", d: "M8 5v14l11-7z", fill: "currentColor", stroke: "none" }]),
  Edit: I(["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"]),
  Trash: I(["M3 6h18", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"]),
  Clock: I([{ t: "circle", cx: 12, cy: 12, r: 9 }, "M12 7v5l3 2"]),
  Download: I(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"]),
  Upload: I(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"]),
  Filter: I(["M22 3H2l8 9.46V19l4 2v-8.54z"]),
  Dot: I([{ t: "circle", cx: 12, cy: 12, r: 4, fill: "currentColor", stroke: "none" }]),
  Brain: I(["M12 5a3 3 0 0 0-5.9.8A3 3 0 0 0 4 11a3 3 0 0 0 1 4 3 3 0 0 0 5 1.5", "M12 5a3 3 0 0 1 5.9.8A3 3 0 0 1 20 11a3 3 0 0 1-1 4 3 3 0 0 1-5 1.5", "M12 5v14"]),
  X: I(["M18 6 6 18", "M6 6l12 12"]),
  Logout: I(["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"]),
  Grid: I([{ t: "rect", x: 3, y: 3, width: 7, height: 7, rx: 1 }, { t: "rect", x: 14, y: 3, width: 7, height: 7, rx: 1 }, { t: "rect", x: 14, y: 14, width: 7, height: 7, rx: 1 }, { t: "rect", x: 3, y: 14, width: 7, height: 7, rx: 1 }]),
};

export default Icons;
