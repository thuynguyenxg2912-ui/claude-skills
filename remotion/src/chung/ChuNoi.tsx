import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, mau } from "./theme";

// Pha vào/ra dùng chung cho mọi keyword: vào 7 frame, ra 5 frame
export const usePha = (tu: number, den: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vao = spring({ frame: f - tu, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const ra = interpolate(f, [den - 5, den], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const hien = f >= tu && f < den;
  return { f, vao, ra, hien };
};

const bong = "0 10px 30px rgba(0,0,0,0.35)";
const vien = "0 3px 0 rgba(0,0,0,0.25), 0 0 18px rgba(0,0,0,0.55)";

type ViTri = { top?: number; bottom?: number; can?: "trai" | "giua" };
const khungViTri = ({ top, bottom, can = "giua" }: ViTri): React.CSSProperties => ({
  position: "absolute",
  left: 86,
  right: 162,
  top,
  bottom,
  display: "flex",
  flexDirection: "column",
  alignItems: can === "giua" ? "center" : "flex-start",
  gap: 14,
  pointerEvents: "none",
});

// pop-clean: hộp vàng chữ xanh thẫm, có nhãn nhỏ phía trên
export const TheVang: React.FC<ViTri & { tu: number; den: number; chu: string; nhan?: string; co?: number }> = ({
  tu, den, chu, nhan, co = 86, ...vt
}) => {
  const { f, vao, ra, hien } = usePha(tu, den);
  if (!hien) return null;
  const nhanVao = interpolate(f - tu, [3, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={khungViTri(vt)}>
      {nhan ? (
        <div style={{ fontFamily, fontWeight: 700, fontSize: 38, color: mau.chu, background: mau.nen, padding: "8px 22px", borderRadius: 999, opacity: nhanVao * ra, translate: `0 ${(1 - nhanVao) * 16}px`, boxShadow: bong }}>
          {nhan}
        </div>
      ) : null}
      <div
        style={{
          fontFamily, fontWeight: 900, fontSize: co, lineHeight: 1.18, color: mau.nenDam, background: mau.nhan,
          padding: "14px 34px 18px", borderRadius: 22, textAlign: "center", boxShadow: bong,
          scale: String((0.9 + 0.1 * vao) * (0.96 + 0.04 * ra)), opacity: Math.min(1, vao * 1.4) * ra,
        }}
      >
        {chu}
      </div>
    </div>
  );
};

// highlight-sweep: chữ trắng lớn, vệt vàng quét qua phía sau
export const ChuQuet: React.FC<ViTri & { tu: number; den: number; dong: string[]; co?: number; mauVet?: string }> = ({
  tu, den, dong, co = 92, mauVet = mau.nhan, ...vt
}) => {
  const { f, ra, hien } = usePha(tu, den);
  if (!hien) return null;
  return (
    <div style={khungViTri(vt)}>
      {dong.map((d, i) => {
        const bd = tu + i * 6;
        const vao = interpolate(f, [bd, bd + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const quet = interpolate(f, [bd + 3, bd + 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
        return (
          <div key={i} style={{ position: "relative", opacity: vao * ra, translate: `0 ${(1 - vao) * 26}px` }}>
            <div style={{ position: "absolute", left: -14, right: -14, top: "38%", bottom: "4%", background: mauVet, borderRadius: 10, scale: `${quet} 1`, transformOrigin: "left center", opacity: 0.92 }} />
            <div style={{ position: "relative", fontFamily, fontWeight: 900, fontSize: co, lineHeight: 1.15, color: mau.chu, textShadow: vien, textAlign: "center", WebkitTextStroke: "2px rgba(6,26,48,0.55)", paintOrder: "stroke fill" }}>
              {d}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// number-emphasis: một hàng số liệu, mỗi ô vào theo mốc lời nói
export const HangSo: React.FC<ViTri & { den: number; o: { tu: number; so: string; don: string }[] }> = ({ den, o, ...vt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < o[0].tu || f >= den) return null;
  const ra = interpolate(f, [den - 5, den], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...khungViTri(vt), flexDirection: "row", justifyContent: "center", gap: 18 }}>
      {o.map((x, i) => {
        const v = spring({ frame: f - x.tu, fps, config: { damping: 13, stiffness: 170 } });
        const on = f >= x.tu;
        return (
          <div key={i} style={{ width: 250, padding: "18px 0 20px", borderRadius: 24, background: "rgba(6,26,48,0.82)", border: `3px solid ${on ? mau.nhan : "transparent"}`, textAlign: "center", opacity: on ? Math.min(1, v * 1.3) * ra : 0, scale: String(0.85 + 0.15 * v), boxShadow: bong }}>
            <div style={{ fontFamily, fontWeight: 900, fontSize: 104, lineHeight: 1, color: mau.nhan }}>{x.so}</div>
            <div style={{ fontFamily, fontWeight: 800, fontSize: 36, color: mau.chu, marginTop: 8 }}>{x.don}</div>
          </div>
        );
      })}
    </div>
  );
};

// Danh sách tích xanh: mỗi dòng hiện đúng lúc được nói tới
export const DanhSachTich: React.FC<ViTri & { den: number; dong: { tu: number; chu: string }[]; tieuDe?: string }> = ({ den, dong, tieuDe, ...vt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < dong[0].tu - 6 || f >= den) return null;
  const ra = interpolate(f, [den - 5, den], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nen = interpolate(f, [dong[0].tu - 6, dong[0].tu + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...khungViTri({ ...vt, can: "trai" }) }}>
      <div style={{ background: "rgba(6,26,48,0.86)", borderRadius: 28, padding: "26px 34px", opacity: nen * ra, boxShadow: bong, display: "flex", flexDirection: "column", gap: 16, borderLeft: `8px solid ${mau.nhan}` }}>
        {tieuDe ? <div style={{ fontFamily, fontWeight: 800, fontSize: 36, color: mau.phu, letterSpacing: 1 }}>{tieuDe}</div> : null}
        {dong.map((d, i) => {
          const v = spring({ frame: f - d.tu, fps, config: { damping: 15, stiffness: 190 } });
          const on = f >= d.tu;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: on ? v : 0.0, translate: `${(1 - v) * -30}px 0` }}>
              <svg width="54" height="54" viewBox="0 0 54 54">
                <circle cx="27" cy="27" r="25" fill={mau.nhan} />
                <path d="M15 28 L24 37 L40 19" fill="none" stroke={mau.nenDam} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - Math.min(1, v))} />
              </svg>
              <div style={{ fontFamily, fontWeight: 800, fontSize: 52, color: mau.chu }}>{d.chu}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
