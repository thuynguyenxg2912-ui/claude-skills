// Thành phần chữ theo phong cách kênh mẫu @thaytranduc (xem docs/kenh-mau/thaytranduc/README.md):
// phụ đề HOA condensed nghiêng · keyword đen đậm nghiêng dải kem→cam · tiêu đề kim loại xanh · thẻ kính mờ.
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as taiBarlow } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as taiMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as taiBvp } from "@remotion/google-fonts/BeVietnamPro";

const SUB = ["vietnamese", "latin", "latin-ext"] as const;
export const barlow = taiBarlow("italic", { weights: ["600", "700"], subsets: [...SUB] }).fontFamily;
export const mont = taiMont("italic", { weights: ["900"], subsets: [...SUB] }).fontFamily;
export const bvp = taiBvp("normal", { weights: ["500", "700", "800"], subsets: [...SUB] }).fontFamily;

const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BONG = "0 2px 3px rgba(0,0,0,0.85), 0 4px 18px rgba(0,0,0,0.55)";
// giữ dấu tiếng Việt khi tô dải màu (nới hộp phía trên rồi bù margin âm)
const toMau = (grad: string): React.CSSProperties => ({
  backgroundImage: grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  padding: "0.3em 0.14em 0.1em", margin: "-0.3em -0.14em -0.1em",
});
export const KEM_CAM = "linear-gradient(180deg, #FFF1D2 0%, #FFD9A0 45%, #F5A35C 100%)";
export const KIM_LOAI = "linear-gradient(180deg, #E9FBFF 0%, #7FE3FF 28%, #1E8BFF 55%, #0A4FC8 72%, #6FD8FF 100%)";

// ---------- 1. Phụ đề nhỏ chữ HOA chạy theo lời ----------
export const PhuDeHoa: React.FC<{ chu: string; y: number; nhan?: string[] }> = ({ chu, y, nhan = [] }) => {
  const f = useCurrentFrame();
  const vao = interpolate(f, [0, 3], [0, 1], kep);
  const tu = chu.split(" ");
  return (
    <div style={{ position: "absolute", top: y, left: 80, right: 80, textAlign: "center", opacity: vao }}>
      <span style={{ fontFamily: barlow, fontStyle: "italic", fontWeight: 600, fontSize: 50, letterSpacing: 1, lineHeight: 1.15, color: "#FFFFFF", textTransform: "uppercase", textShadow: BONG }}>
        {tu.map((t, i) => (
          <span key={i} style={{ color: nhan.includes(t) ? "#5EE0D0" : undefined }}>{t}{i < tu.length - 1 ? " " : ""}</span>
        ))}
      </span>
    </div>
  );
};

// ---------- 2. Keyword: dòng nhỏ phía trên + chữ lớn đậm nghiêng ----------
export const TuNhan: React.FC<{ tren?: string; chinh: string; soFrame: number; y: number; kieu?: "kem" | "kimloai"; co?: number }> = ({ tren, chinh, soFrame, y, kieu = "kem", co = 128 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nay = spring({ frame: f - 2, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
  const ra = interpolate(f, [soFrame - 5, soFrame], [1, 0], kep);
  const coRa = interpolate(f, [soFrame - 5, soFrame], [1, 0.9], kep);
  const quet = interpolate(f, [4, 22], [-30, 130], kep); // vệt sáng quét qua chữ kim loại
  const dong = chinh.split("\n");
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: ra, scale: String(coRa) }}>
      {tren ? (
        <div style={{ fontFamily: barlow, fontStyle: "italic", fontWeight: 600, fontSize: 46, letterSpacing: 1, color: "#FFFFFF", textTransform: "uppercase", textShadow: BONG, opacity: interpolate(f, [0, 4], [0, 1], kep), marginBottom: 4 }}>{tren}</div>
      ) : null}
      {dong.map((d, i) => (
        <div key={i} style={{
          position: "relative", fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: co, lineHeight: 1.02, letterSpacing: kieu === "kimloai" ? 3 : 0,
          textTransform: "uppercase", whiteSpace: "nowrap",
          scale: String(0.55 + 0.45 * nay), opacity: interpolate(f, [1 + i * 2, 5 + i * 2], [0, 1], kep),
          filter: `drop-shadow(0 6px 6px rgba(0,0,0,0.55))${kieu === "kimloai" ? " drop-shadow(0 0 18px rgba(60,170,255,0.45))" : ""}`,
        }}>
          <span style={toMau(kieu === "kimloai" ? KIM_LOAI : KEM_CAM)}>{d}</span>
          {kieu === "kimloai" ? (
            <span style={{ position: "absolute", inset: 0, ...toMau(`linear-gradient(100deg, transparent ${quet - 12}%, rgba(255,255,255,0.95) ${quet}%, transparent ${quet + 12}%)`) }}>{d}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
};

// ---------- 3. Thẻ kính mờ (đồ họa thông tin) ----------
export type The = { tu: number; nhan: string; chinh: string; bieuTuong?: string; mau?: "ngoc" | "dao" };
export const TheKinh: React.FC<{ the: The; rong?: number }> = ({ the, rong = 440 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [the.tu, the.tu + 9], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{
      width: rong, padding: "26px 30px 28px", borderRadius: 30, boxSizing: "border-box",
      background: "rgba(20,24,30,0.42)", backdropFilter: "blur(16px)", border: "2px solid rgba(255,255,255,0.75)",
      boxShadow: "0 10px 30px rgba(0,0,0,0.35)", textAlign: "center",
      opacity: t, translate: `0 ${(1 - t) * 40}px`, filter: `blur(${(1 - t) * 6}px)`,
    }}>
      {the.bieuTuong ? <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 10 }}>{the.bieuTuong}</div> : null}
      <div style={{ fontFamily: bvp, fontWeight: 500, fontSize: 42, color: "#FFFFFF", lineHeight: 1.25 }}>{the.nhan}</div>
      <div style={{ fontFamily: bvp, fontWeight: 800, fontSize: 66, lineHeight: 1.2, marginTop: 6, ...toMau(the.mau === "dao" ? "linear-gradient(180deg,#FFD7B0,#F59A5C)" : "linear-gradient(180deg,#B8FFF0,#3FD1B8)") }}>{the.chinh}</div>
    </div>
  );
};

export const NhomThe: React.FC<{ the: The[]; y: number; soFrame: number; hang?: boolean; rong?: number; tieuDe?: { tu: number; chu: string } }> = ({ the, y, soFrame, hang = false, rong, tieuDe }) => {
  const f = useCurrentFrame();
  const ra = interpolate(f, [soFrame - 6, soFrame], [1, 0], kep);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: ra }}>
      {tieuDe ? (
        <div style={{ fontFamily: barlow, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: "#FFFFFF", textTransform: "uppercase", letterSpacing: 1, textShadow: BONG, opacity: interpolate(f, [tieuDe.tu, tieuDe.tu + 5], [0, 1], kep) }}>{tieuDe.chu}</div>
      ) : null}
      <div style={{ display: "flex", flexDirection: hang ? "row" : "column", gap: 22, alignItems: "center" }}>
        {the.map((t, i) => <TheKinh key={i} the={t} rong={rong} />)}
      </div>
    </div>
  );
};
