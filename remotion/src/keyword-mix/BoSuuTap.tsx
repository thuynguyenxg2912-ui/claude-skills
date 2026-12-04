import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AmKeyword, type DiemAm } from "./am-keyword";
import { TAT_CA_PHONG_CACH as PHONG_CACH } from "./danh-muc";

// Bộ sưu tập toàn bộ phong cách keyword (PC01–PC40): mỗi mẫu 2,5 giây trên ảnh nền tối, nhãn mã + tên ở dưới.
// Dùng để chọn mẫu: xem video này rồi gọi theo mã (VD "dùng PC05 cho con số").
export const BST_FPS = 30;
const MOI = 75;
export const BST_FRAMES = PHONG_CACH.length * MOI;
// nenMau={false}: đặt ảnh của bạn vào public/anh-nen/1.jpg … 5.jpg
const NEN = ["1", "2", "3", "4", "5"];

const Nen: React.FC<{ ten: string }> = ({ ten }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`anh-nen/${ten}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(interpolate(f, [0, MOI], [1.08, 1.0])) }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.7))" }} />
    </AbsoluteFill>
  );
};

// âm hiện đại to rõ, đặt lúc chữ chính chạm (frame 4 của mỗi mẫu)
const diem: DiemAm[] = PHONG_CACH.map((p, i) => ({ tai: i * MOI + 4, suKien: p.suKien }));

// nền màu chuyển sắc, không cần ảnh (dùng khi chia sẻ bộ keyword sang máy khác)
const NEN_MAU = ["#1B2A4A, #0B1020", "#2A1B3D, #0D0A18", "#13312B, #07120F", "#3A2410, #120A04", "#1E1E2E, #050508"];
const NenMau: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${40 + Math.sin(f / 20) * 6}%, ${NEN_MAU[i % NEN_MAU.length]})` }} />;
};

export const BoSuuTapPhongCach: React.FC<{ nenMau?: boolean }> = ({ nenMau = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {PHONG_CACH.map((p, i) => (
      <Sequence key={p.id} from={i * MOI} durationInFrames={MOI} name={`${p.id} ${p.ten}`}>
        {nenMau ? <NenMau i={i} /> : <Nen ten={NEN[i % NEN.length]} />}
        <p.C chu={p.mauThu} soFrame={MOI} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 260, textAlign: "center", fontFamily: "sans-serif" }}>
          <div style={{ display: "inline-block", padding: "10px 28px", borderRadius: 999, background: "rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.3)", color: "#FFF", fontSize: 40, fontWeight: 700 }}>
            {p.id} · {p.ten}
          </div>
          <div style={{ marginTop: 12, color: "rgba(255,255,255,0.75)", fontSize: 30 }}>{p.dungKhi}</div>
        </div>
      </Sequence>
    ))}
    <AmKeyword diem={diem} fps={BST_FPS} />
  </AbsoluteFill>
);
