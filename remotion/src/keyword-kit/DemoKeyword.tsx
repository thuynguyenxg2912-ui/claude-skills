import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { KeywordPopup } from "./KeywordPopup";
import { cueAmKeyword } from "./am-thanh";
import { SfxTrack } from "../sfx/SfxTrack";
import type { SfxCue } from "../sfx/ke-hoach";

// Demo dọc 24 s: 6 cụm chữ, 1 họ font (Be Vietnam Pro), 3 kiểu chữ cùng tông (T01 navy, T15 dải vàng, T19 gạch chân),
// một màu nhấn chung. Nội dung minh hoạ trung tính — CHƯA đồng bộ với giọng nói thật.
export const DEMO_KK_FPS = 30;
const MAU_NHAN = "#FFC83D";

type Cum = { id: string; presetId: string; styleId: string; tu: number; dai: number; text: Record<string, string>; event?: SfxCue["event"]; neo?: "giua" | "tren" | "duoi" };
export const CUM: Cum[] = [
  { id: "mo-dau", presetId: "P01", styleId: "T01", tu: 10, dai: 110, text: { eyebrow: "HƯỚNG NGHIỆP", headline: "HIỂU ĐIỂM MẠNH", support: "Bắt đầu từ điều bạn làm tốt" }, event: "title.major" },
  { id: "tu-khoa", presetId: "P07", styleId: "T15", tu: 125, dai: 105, text: { eyebrow: "TẬP TRUNG VÀO", headline: "SỞ THÍCH THẬT", support: "Không phải điều người khác chọn thay bạn" } },
  { id: "ba-buoc", presetId: "P12", styleId: "T01", tu: 235, dai: 135, text: { headline: "LỘ TRÌNH 3 BƯỚC", "step-1": "01  HIỂU MÌNH", "step-2": "02  KHÁM PHÁ", "step-3": "03  LỰA CHỌN" }, event: "list.item" },
  { id: "con-so", presetId: "P06", styleId: "T19", tu: 375, dai: 100, text: { eyebrow: "MỖI BƯỚC", headline: "2", unit: "TUẦN", support: "Thời gian gợi ý · điều chỉnh theo từng bạn" }, event: "number.reveal" },
  { id: "ket-qua", presetId: "P19", styleId: "T19", tu: 480, dai: 115, text: { eyebrow: "KẾT QUẢ", headline: "HƯỚNG ĐI RÕ RÀNG", support: "Cần đánh giá năng lực và điều kiện thực tế" }, event: "result.positive" },
  { id: "cta", presetId: "P17", styleId: "T15", tu: 600, dai: 115, text: { eyebrow: "BƯỚC TIẾP THEO", headline: "ĐẶT LỊCH TƯ VẤN", support: "Nhắn tin để nhận lịch trống trong tuần" }, event: "cta.reveal" },
];
export const DEMO_KK_FRAMES = 24 * DEMO_KK_FPS;

export const cuesDemoKeyword: SfxCue[] = CUM.map((c) =>
  cueAmKeyword({ id: c.id, presetId: c.presetId, batDauFrame: c.tu, fps: DEMO_KK_FPS, durationInFrames: c.dai, event: c.event, priority: 3 }),
).filter((c): c is SfxCue => c !== null);

const Nen: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const g = interpolate(f, [0, durationInFrames], [0, 40]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${160 + g}deg, #0E2238 0%, #14314A 55%, #0B1A2B 100%)` }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" }} />
    </AbsoluteFill>
  );
};

export const DemoKeyword: React.FC = () => (
  <AbsoluteFill>
    <Nen />
    {CUM.map((c) => (
      <Sequence key={c.id} from={c.tu} durationInFrames={c.dai} name={`${c.presetId} ${c.id}`}>
        <KeywordPopup presetId={c.presetId} styleId={c.styleId} textByRole={c.text} durationInFrames={c.dai} transparent nenDo={false} accent={MAU_NHAN} neo={c.neo} />
      </Sequence>
    ))}
    <div style={{ position: "absolute", bottom: 110, width: "100%", textAlign: "center", color: "rgba(255,255,255,0.45)", fontSize: 28, fontFamily: "sans-serif" }}>
      Demo Keyword kit · nội dung minh hoạ · chưa đồng bộ giọng nói
    </div>
    <SfxTrack cues={cuesDemoKeyword} config={{ sfxDensity: "balanced", seed: "demo-keyword-kit" }} />
  </AbsoluteFill>
);
