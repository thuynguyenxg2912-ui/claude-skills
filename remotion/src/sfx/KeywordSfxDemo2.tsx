import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, mau } from "../chung/theme";
import { SfxTrack } from "./SfxTrack";
import { cues2, moc2, TRUOT } from "./demo2-cues";

export { DEMO2_FPS, DEMO2_FRAMES } from "./demo2-cues";

// Demo dọc 24 s dùng kho gộp (bộ 40 + bộ 60): chữ trượt, keyword bật, danh sách, hồ sơ lật trang, kết luận, CTA.
// Chưa có giọng nói trong bản mix — chưa kiểm tra che lấp giọng.
const pop = (f: number, tu: number, fps: number) => spring({ frame: f - tu, fps, config: { damping: 13, stiffness: 180, mass: 0.7 } });
const truot = (f: number, tu: number, tuX: number) =>
  interpolate(f, [tu, tu + TRUOT], [tuX, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

export const KeywordSfxDemo2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phan2 = f >= moc2.chuyen;
  const quet = interpolate(f, [moc2.chuyen - 6, moc2.chuyen + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: phan2 ? "#10324F" : mau.nenDam, fontFamily, alignItems: "center" }}>
      {!phan2 ? (
        <>
          {f >= moc2.tieuDe ? (
            <div style={{ marginTop: 250, fontSize: 132, fontWeight: 900, color: mau.nhan, translate: `${truot(f, moc2.tieuDe, -1100)}px 0` }}>CHỌN NGHỀ</div>
          ) : null}
          <div style={{ marginTop: 50, display: "flex", gap: 22 }}>
            {[
              [moc2.kw1, "ĐAM MÊ"],
              [moc2.kw2, "NĂNG LỰC"],
              [moc2.kw3, "CƠ HỘI"],
            ].map(([tu, chu]) => {
              const v = pop(f, tu as number, fps);
              return (
                <div key={chu} style={{ fontSize: 50, fontWeight: 900, color: mau.nenDam, background: mau.chu, padding: "14px 26px", borderRadius: 18, opacity: f >= (tu as number) ? Math.min(1, v * 1.4) : 0, scale: String(0.8 + 0.2 * v) }}>
                  {chu}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 120, display: "flex", flexDirection: "column", gap: 28, width: 820 }}>
            {[
              [moc2.buoc1, "1", "Hiểu mình"],
              [moc2.buoc2, "2", "Tìm hiểu ngành"],
              [moc2.buoc3, "3", "Trải nghiệm thật"],
            ].map(([tu, so, chu]) => {
              const v = pop(f, tu as number, fps);
              return (
                <div key={so} style={{ display: "flex", alignItems: "center", gap: 26, opacity: f >= (tu as number) ? v : 0, translate: `${(1 - v) * -60}px 0` }}>
                  <div style={{ width: 76, height: 76, borderRadius: 38, background: mau.nhan, color: mau.nenDam, fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{so}</div>
                  <div style={{ fontSize: 72, fontWeight: 800, color: mau.chu }}>{chu}</div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* hồ sơ trượt vào, các trang lật theo */}
          <div style={{ marginTop: 240, position: "relative", width: 760, height: 520, translate: `${truot(f, moc2.hoSo, 1000)}px 0` }}>
            {[2, 1, 0].map((k) => {
              const lat = interpolate(f, [moc2.hoSo + TRUOT + k * 5, moc2.hoSo + TRUOT + k * 5 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 26, background: k === 0 ? "#F7F3EA" : "#E9E2D2", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", translate: `${k * 14 + lat * 6}px ${k * 14}px`, rotate: `${-2 + k * 1.5 - lat * 3}deg` }} />
              );
            })}
            <div style={{ position: "absolute", inset: 0, padding: "46px 50px", color: mau.nenDam }}>
              <div style={{ fontSize: 40, fontWeight: 700, color: "#6B7B8C" }}>HỒ SƠ ĐỊNH HƯỚNG</div>
              <div style={{ fontSize: 64, fontWeight: 900, marginTop: 14, lineHeight: 1.25 }}>
                Điểm mạnh
                <br />
                Sở thích
                <br />
                Tính cách
              </div>
            </div>
          </div>
          {f >= moc2.ketQua ? (
            <div style={{ marginTop: 90, fontSize: 92, fontWeight: 900, color: mau.nenDam, background: mau.nhan, padding: "16px 40px", borderRadius: 26, textAlign: "center", lineHeight: 1.15, scale: String(0.85 + 0.15 * pop(f, moc2.ketQua, fps)), opacity: Math.min(1, pop(f, moc2.ketQua, fps) * 1.4) }}>
              HƯỚNG ĐI
              <br />
              RÕ RÀNG
            </div>
          ) : null}
          {f >= moc2.cta ? (
            <div style={{ position: "absolute", bottom: 440, fontSize: 54, fontWeight: 800, color: mau.chu, border: `4px solid ${mau.nhan}`, padding: "18px 40px", borderRadius: 999, opacity: pop(f, moc2.cta, fps), scale: String(0.9 + 0.1 * pop(f, moc2.cta, fps)) }}>
              Đặt lịch tư vấn →
            </div>
          ) : null}
        </>
      )}
      {quet > 0 && quet < 1 ? <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "70%", left: `${interpolate(quet, [0, 1], [-140, 140])}%`, background: `linear-gradient(90deg, transparent, ${mau.nhan} 30%, #fff 50%, ${mau.nhan} 70%, transparent)`, rotate: "12deg" }} /> : null}
      <div style={{ position: "absolute", bottom: 120, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.55)" }}>Demo SFX kho gộp · chưa có giọng nói trong bản mix</div>
      <SfxTrack cues={cues2} config={{ sfxDensity: "balanced", seed: "keyword-demo-2" }} />
    </AbsoluteFill>
  );
};
