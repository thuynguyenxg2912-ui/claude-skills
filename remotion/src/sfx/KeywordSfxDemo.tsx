import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, mau } from "../chung/theme";
import { SfxTrack } from "./SfxTrack";
import { cues, DEMO_FPS, moc } from "./demo-cues";

export { DEMO_FPS };
export const DEMO_FRAMES = 24 * DEMO_FPS;

// Demo dọc 1080×1920, 24 s: keyword pop, chữ trượt, danh sách, tiêu đề, chuyển cảnh, CTA, logo.
// Mỗi mốc hình khai 1 lần ở đây; cue âm thanh lấy ĐÚNG mốc này (frame đạt điểm nhấn) → hình và tiếng dùng chung một nguồn.
const pop = (f: number, tu: number, fps: number) => spring({ frame: f - tu, fps, config: { damping: 13, stiffness: 180, mass: 0.7 } });
const trong = (f: number, a: number, b: number) => f >= a && f < b;

export const KeywordSfxDemo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phan2 = f >= moc.chuyenCanh;
  const quet = interpolate(f, [moc.chuyenCanh - 6, moc.chuyenCanh + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: phan2 ? "#0E3B5C" : mau.nenDam, fontFamily, alignItems: "center" }}>
      {/* PHẦN 1 */}
      {!phan2 ? (
        <>
          {trong(f, moc.tieuDe, moc.chuyenCanh) ? (
            <div style={{ marginTop: 300, fontSize: 124, fontWeight: 900, color: mau.nhan, textAlign: "center", lineHeight: 1.15, scale: String(0.85 + 0.15 * pop(f, moc.tieuDe, fps)), opacity: Math.min(1, pop(f, moc.tieuDe, fps) * 1.4) }}>
              HIỂU
              <br />
              BẢN THÂN
            </div>
          ) : null}
          <div style={{ marginTop: 90, display: "flex", flexDirection: "column", gap: 30, width: 760 }}>
            {[
              [moc.diemManh, "ĐIỂM MẠNH"],
              [moc.soThich, "SỞ THÍCH"],
              [moc.tinhCach, "TÍNH CÁCH"],
            ].map(([tu, chu]) => {
              const v = pop(f, tu as number, fps);
              return (
                <div key={chu} style={{ display: "flex", alignItems: "center", gap: 26, opacity: f >= (tu as number) ? v : 0, translate: `${(1 - v) * -50}px 0` }}>
                  <div style={{ width: 64, height: 64, borderRadius: 32, background: mau.nhan, color: mau.nenDam, fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
                  <div style={{ fontSize: 84, fontWeight: 900, color: mau.chu }}>{chu}</div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* PHẦN 2 */}
          <div style={{ marginTop: 260, width: 800, padding: "40px 46px", borderRadius: 30, background: "#F7F3EA", color: mau.nenDam, translate: `${interpolate(f, [moc.taiLieu, moc.taiLieu + 8], [900, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })}px 0`, rotate: "-2deg", boxShadow: "0 18px 40px rgba(0,0,0,0.35)" }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: "#6B7B8C" }}>BÀI TRẮC NGHIỆM</div>
            <div style={{ position: "relative", marginTop: 16, fontSize: 60, fontWeight: 900, lineHeight: 1.2, whiteSpace: "nowrap" }}>
              <span style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: -8, right: -8, top: "45%", bottom: "0%", background: mau.nhan, borderRadius: 8, scale: `${interpolate(f, [moc.highlight, moc.highlight + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} 1`, transformOrigin: "left" }} />
                <span style={{ position: "relative" }}>Sở thích nghề nghiệp</span>
              </span>
            </div>
          </div>
          {f >= moc.ketQua ? (
            <div style={{ marginTop: 110, fontSize: 96, fontWeight: 900, color: mau.nenDam, background: mau.nhan, padding: "18px 40px", borderRadius: 26, textAlign: "center", lineHeight: 1.15, scale: String(0.85 + 0.15 * pop(f, moc.ketQua, fps)), opacity: Math.min(1, pop(f, moc.ketQua, fps) * 1.4) }}>
              CHỌN HƯỚNG
              <br />
              PHÙ HỢP
            </div>
          ) : null}
          {f >= moc.cta ? (
            <div style={{ position: "absolute", bottom: 460, fontSize: 56, fontWeight: 800, color: mau.chu, border: `4px solid ${mau.nhan}`, padding: "18px 40px", borderRadius: 999, opacity: pop(f, moc.cta, fps), scale: String(0.9 + 0.1 * pop(f, moc.cta, fps)) }}>
              Nhắn tin để được tư vấn →
            </div>
          ) : null}
          {f >= moc.logo ? (
            <AbsoluteFill style={{ backgroundColor: `rgba(6,26,48,${interpolate(f, [moc.logo, moc.logo + 8], [0, 0.94], { extrapolateRight: "clamp" })})`, alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 110, fontWeight: 900, color: mau.nhan, opacity: pop(f, moc.logo, fps), scale: String(0.8 + 0.2 * pop(f, moc.logo, fps)) }}>LOGO</div>
              <div style={{ fontSize: 40, fontWeight: 700, color: mau.chu, opacity: pop(f, moc.logo + 6, fps) }}>Thư viện SFX · Remotion</div>
            </AbsoluteFill>
          ) : null}
        </>
      )}
      {/* vệt quét chuyển cảnh */}
      {quet > 0 && quet < 1 ? <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "70%", left: `${interpolate(quet, [0, 1], [-140, 140])}%`, background: `linear-gradient(90deg, transparent, ${mau.nhan} 30%, #fff 50%, ${mau.nhan} 70%, transparent)`, rotate: "12deg" }} /> : null}
      <div style={{ position: "absolute", bottom: 120, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.55)" }}>Demo SFX · chưa có giọng nói trong bản mix</div>
      <SfxTrack cues={cues} config={{ sfxDensity: "balanced", seed: "keyword-demo", debugSfxCues: true }} />
    </AbsoluteFill>
  );
};
