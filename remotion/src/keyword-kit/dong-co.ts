import type React from "react";
import type { KLayer, KPreset, KStyle } from "./dang-ky";
import { VAI_CHINH } from "./dang-ky";
import { hoFont, weightThat } from "./font";

// Động cơ chuyển động — chuyển từ engine.ts khởi đầu của gói, sửa:
//  - thời gian lấy theo độ dài cue THẬT (không theo durationMs cố định của preset) → không mất phần thoát
//  - co delay/entrance khi cue ngắn để dòng cuối vẫn kịp hiện và đứng yên cho người đọc
//  - cường độ chuyển động subtle/balanced/rich; chữ phụ luôn chuyển động nhẹ hơn chữ chính
//  - viền chữ tỉ lệ theo cỡ chữ (1,4 px cố định quá mảnh ở 1080p)
// Tất cả là hàm thuần của thời gian (ms, cục bộ trong Sequence) — không timer, không CSS animation.

export type CuongDo = "subtle" | "balanced" | "rich";
const HE_SO: Record<CuongDo, number> = { subtle: 0.4, balanced: 1, rich: 1.3 };
const kep = (x: number) => Math.min(1, Math.max(0, x));
export const laChinh = (l: KLayer) => VAI_CHINH.has(l.role) || l.vaiTro === "chinh";

export const DOC_TOI_THIEU_MS = 700; // chữ cuối phải đứng yên ít nhất chừng này trước khi thoát

// Co mốc thời gian khi cue ngắn hơn nhịp tự nhiên của preset
export const coThoiGian = (p: KPreset, dauMs: number) => {
  const cuoi = Math.max(...p.layers.map((l) => l.delayMs + l.entranceMs));
  const can = cuoi + DOC_TOI_THIEU_MS + p.exitMs;
  const k = dauMs >= can ? 1 : Math.max(0.35, (dauMs - p.exitMs - DOC_TOI_THIEU_MS) / cuoi);
  const exitMs = Math.min(p.exitMs, dauMs * 0.2);
  return { k, exitMs, du: dauMs >= can };
};

export type HopLop = { x: number; y: number; w: number; h: number; fontSize: number };

export const kieuLop = (
  l: KLayer, s: KStyle, tMs: number, dauMs: number, co: { k: number; exitMs: number }, cuongDo: CuongDo, hop: HopLop, nenSang: boolean,
): React.CSSProperties => {
  const chinh = laChinh(l);
  const bienDo = HE_SO[cuongDo] * (chinh ? 1 : 0.5);
  const delay = l.delayMs * co.k;
  const vao = Math.max(120, l.entranceMs * co.k);
  const p = kep((tMs - delay) / vao);
  const e = 1 - Math.pow(1 - p, 3);
  const ra = kep((dauMs - tMs) / co.exitMs);
  const treatment = l.treatment ?? s.treatment;
  let transform = "";
  let clipPath: string | undefined;
  let filter: string | undefined;
  const dong = cuongDo === "subtle" && ["blur", "tilt"].includes(l.motion) ? "fade" : l.motion;
  switch (dong) {
    case "pop": transform = `scale(${1 - 0.12 * bienDo * (1 - e) + 0.025 * bienDo * Math.sin(p * Math.PI)})`; break;
    case "slide-left": transform = `translateX(${-45 * bienDo * (1 - e)}px)`; break;
    case "slide-right": transform = `translateX(${45 * bienDo * (1 - e)}px)`; break;
    case "rise": transform = `translateY(${35 * bienDo * (1 - e)}px)`; break;
    case "wipe-left": clipPath = `inset(-10% ${(1 - e) * 100}% -10% 0)`; break;
    case "clip-up": clipPath = `inset(${(1 - e) * 100}% 0 -10% 0)`; transform = `translateY(${15 * bienDo * (1 - e)}px)`; break;
    case "blur": filter = `blur(${7 * bienDo * (1 - e)}px)`; break;
    case "tilt": transform = `rotate(${-5 * bienDo * (1 - e)}deg) scale(${1 - 0.07 * bienDo * (1 - e)})`; break;
  }
  const fam = l.fontFamily ?? (chinh ? s.fontFamily : "Be Vietnam Pro");
  const nghieng = chinh && treatment === "italic";
  const w = weightThat(fam, l.fontWeight ?? (chinh ? s.weight : 400), nghieng);
  const mauPhu = ["highlight", "square"].includes(treatment) ? "#F8F3E8" : s.color;
  const st: React.CSSProperties = {
    position: "absolute", left: hop.x, top: hop.y, width: hop.w, height: hop.h, boxSizing: "border-box",
    display: "flex", alignItems: "center",
    justifyContent: l.align === "left" ? "flex-start" : l.align === "right" ? "flex-end" : "center",
    textAlign: l.align, whiteSpace: "pre", // dòng đã ngắt sẵn khi đo (bo-cuc.ts) — không để trình duyệt ngắt lại
    fontFamily: hoFont(fam), fontSize: hop.fontSize, fontWeight: w, fontStyle: nghieng ? "italic" : "normal",
    lineHeight: s.lineHeight, letterSpacing: `${chinh ? s.trackingEm : 0.025}em`,
    color: chinh ? s.color : mauPhu,
    opacity: e * ra, transform, clipPath, filter, overflow: "visible",
    padding: `${hop.fontSize * 0.12}px ${hop.fontSize * 0.2}px`, borderRadius: hop.fontSize * 0.22,
  };
  if (!chinh && nenSang) st.color = "#26354A";
  if (l.vaiTro === "chinh" && !VAI_CHINH.has(l.role)) st.color = s.accent; // đơn vị, số chương
  const vien = Math.max(2, hop.fontSize * 0.035);
  if (chinh) {
    if (treatment === "outline" || treatment === "outline-accent") {
      st.WebkitTextStroke = `${vien}px ${treatment === "outline-accent" ? s.accent : s.color}`;
      st.color = "transparent";
    }
    if (treatment === "shadow") st.textShadow = `${hop.fontSize * 0.05}px ${hop.fontSize * 0.065}px 0 rgba(0,0,0,.42)`;
    if (treatment === "depth") st.textShadow = [1, 2, 3, 4].map((i) => `${i}px ${i}px 0 #876747`).join(",");
    if (treatment === "glow") st.textShadow = `0 0 ${hop.fontSize * 0.26}px ${s.accent}66`;
    if (treatment === "gradient") {
      st.backgroundImage = `linear-gradient(110deg,${s.color},${s.accent})`;
      st.backgroundClip = "text";
      st.WebkitBackgroundClip = "text";
      st.color = "transparent";
    }
    if (treatment === "highlight" || treatment === "square") {
      st.background = s.accent;
      st.borderRadius = treatment === "square" ? 0 : hop.fontSize * 0.26;
    }
    if (treatment === "border") st.border = `${Math.max(2, hop.fontSize * 0.04)}px solid ${s.accent}`;
    if (treatment === "underline" || l.motion === "underline")
      st.textDecoration = `underline ${s.accent} ${Math.max(2, hop.fontSize * 0.08 * e)}px`;
  }
  if (l.outline) {
    st.WebkitTextStroke = `${vien}px ${s.color}`;
    st.color = "transparent";
  }
  return st;
};

// Trang trí: toạ độ thiết kế 900×900 → quy đổi qua hàm doiX/doiY của bố cục thực tế
export const trangTri = (
  p: KPreset, s: KStyle, tMs: number, dauMs: number, exitMs: number, doiX: (x: number) => number, doiY: (y: number) => number, ti: number,
): React.CSSProperties[] => {
  const q = kep(tMs / 450);
  const base: React.CSSProperties = { position: "absolute", background: s.accent, opacity: q * 0.8 * kep((dauMs - tMs) / exitMs) };
  const b = (x: number, y: number, w: number, h: number, them: React.CSSProperties = {}): React.CSSProperties => ({
    ...base, left: doiX(x), top: doiY(y), width: w > 10 ? doiX(x + w) - doiX(x) : w * ti,
    height: h > 10 ? Math.max(2, doiY(y + h) - doiY(y)) : Math.max(2, h * ti), ...them,
  });
  switch (p.decoration) {
    case "side-bar": return [b(67, 330, 5, 180)];
    case "corner": return [b(735, 225, 70, 3), b(802, 225, 3, 65)];
    case "pill": return [b(370, 195, 160, 5, { borderRadius: 8 })];
    case "band": return [b(100, 335, 700, 3), b(100, 507, 700, 3)];
    case "rule": return [b(110, 503, 680 * q, 3)];
    case "column": return [b(363, 260, 2, 230)];
    case "frame": return [b(102, 218, 696, 440, { background: "transparent", border: `2px solid ${s.accent}`, borderRadius: 20 })];
    case "double-rule": return [b(100, 200, 90 * q, 4), b(710, 675, 90 * q, 4)];
    case "footer": return [b(400, 665, 100 * q, 4, { borderRadius: 8 })];
    default: return [];
  }
};
