import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, mau } from "./theme";

// Phụ đề tô sáng từng từ. `tu` lấy từ public/phu-de/<ten>.json (do PHIEN-AM.bat sinh ra),
// đã quy đổi sang timeline ĐẦU RA (ms). `nhom` = đoạn/clip — trang phụ đề không vắt qua hai đoạn.
export type TuPhuDe = { text: string; startMs: number; endMs: number; nhom?: string };
type Trang = { tu: TuPhuDe[]; batDau: number; ketThuc: number };

const vietHoa = (s: string) => {
  const c = s.trim().charAt(0);
  return c !== c.toLowerCase() && c === c.toUpperCase();
};

// Ngắt ở dấu câu, khoảng lặng, dòng dài; không tách tên riêng viết hoa liền nhau
export const gomTrang = (ds: TuPhuDe[], toiDaKyTu = 34, toiDaTu = 8): Trang[] => {
  const trang: Trang[] = [];
  let cur: TuPhuDe[] = [];
  const day = () => {
    if (cur.length) trang.push({ tu: cur, batDau: cur[0].startMs, ketThuc: cur[cur.length - 1].endMs });
    cur = [];
  };
  for (const w of ds) {
    const truoc = cur[cur.length - 1];
    const soKyTu = cur.reduce((s, x) => s + x.text.length, 0);
    const tenRieng = !!truoc && vietHoa(w.text) && vietHoa(truoc.text) && !/[.,!?]$/.test(truoc.text.trim());
    if (truoc && (truoc.nhom !== w.nhom || w.startMs - truoc.endMs > 450 || (!tenRieng && (soKyTu + w.text.length > toiDaKyTu || cur.length >= toiDaTu)))) day();
    cur.push(w);
    if (/[.,!?]$/.test(w.text.trim()) && (cur.length >= 2 || soKyTu > 12)) day();
  }
  day();
  return trang.map((t, i) => ({ ...t, ketThuc: Math.min(trang[i + 1]?.batDau ?? t.ketThuc + 400, t.ketThuc + 400) }));
};

export const PhuDe: React.FC<{ tu: TuPhuDe[]; bottom?: number }> = ({ tu, bottom = 400 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tatCa = useMemo(() => gomTrang(tu), [tu]);
  const ms = (f / fps) * 1000;
  const t = tatCa.find((x) => ms >= x.batDau && ms < x.ketThuc);
  if (!t) return null;
  const vao = interpolate(ms - t.batDau, [0, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 86, right: 162, bottom, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 58, lineHeight: 1.32, textAlign: "center", background: "rgba(6,26,48,0.62)", padding: "10px 26px 14px", borderRadius: 18, opacity: vao, scale: String(0.96 + 0.04 * vao) }}>
        {t.tu.map((w, i) => {
          const dangNoi = ms >= w.startMs && ms < (t.tu[i + 1]?.startMs ?? t.ketThuc);
          return (
            <span key={i} style={{ color: dangNoi ? mau.nhan : ms >= w.startMs ? mau.chu : "rgba(255,255,255,0.72)", whiteSpace: "pre-wrap" }}>
              {i === 0 ? w.text.trimStart() : w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
