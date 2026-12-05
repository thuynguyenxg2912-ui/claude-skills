// Video "Một tối cuối tuần ở Hội An mùa lễ hội đèn lồng" — vlog nói trước máy, dựng theo phong cách kênh mẫu
// @thaytranduc (phụ đề HOA condensed, keyword kem-cam, tiêu đề kim loại xanh) + bộ PC01–PC40.
// Nguồn: public/nguon/hoi-an-den-long/ — c1..c8.mp4 (bản 1080×1920 30fps không tiếng, từ 8 clip DJI người dùng gửi),
// lam-viec.mp4 + giong.wav = clip 6 (lời nói) đã cắt chỗ ngập ngừng theo GIU (scripts trong commit), nhac-nen.wav tự tổng hợp.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { NenPunch, type HieuUngNen } from "../keyword-mix/KeywordMix";
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmMau, type DiemAmMau } from "../keyword-mix/am-mau";
import { PhuDeHoa, TuNhan } from "../GoiDienTuVan/phong-cach-tran-duc";
import loiNoi from "./loi-noi.json";

export const FPS = 30;
const NGUON = "nguon/hoi-an-den-long/";

// Các đoạn giữ lại của clip 6 (giây nguồn). Phải khớp với cat-giong.py.
export const GIU: [number, number][] = (loiNoi.giu as number[][]).map(([a, b]) => [a, b] as [number, number]);
const DAI_GIU = GIU.map(([a, b]) => b - a);
export const TONG_FRAME = Math.round(DAI_GIU.reduce((x, y) => x + y, 0) * FPS);
// giây nguồn → frame đầu ra
const o = (s: number) => {
  let truoc = 0;
  for (let i = 0; i < GIU.length; i++) {
    const [a, b] = GIU[i];
    if (s < a) return Math.round(truoc * FPS);
    if (s <= b) return Math.round((truoc + s - a) * FPS);
    truoc += b - a;
  }
  return Math.round(truoc * FPS);
};

const MAT: [number, number] = [0.5, 0.33];
const Y_PHU_DE = 1290;
const Y_KEYWORD = 1210;

// ---------- cảnh trám (giây nguồn của lời nói → clip nào, bắt đầu từ giây nào của clip) ----------
const BROLL: { clip: string; tu: number; den: number; tuClip: number; zoom?: [number, number] }[] = [
  { clip: "c2", tu: 0, den: 3.5, tuClip: 0.4, zoom: [1.12, 1.02] }, // hook: đèn lồng hình người
  { clip: "c1", tu: 8.76, den: 12.36, tuClip: 0.2 }, // HAILAF — lễ hội đèn lồng quốc tế
  { clip: "c3", tu: 14.46, den: 17.24, tuClip: 0.2 }, // phố đèn lồng — chạm vào di sản
  { clip: "c4", tu: 17.24, den: 19.84, tuClip: 0.5 }, // nhà vàng, đèn lồng — sắc màu
  { clip: "c7", tu: 32.42, den: 35.68, tuClip: 1.0 }, // đông người xem biểu diễn — rất nhiều lễ hội
  { clip: "c5", tu: 35.68, den: 40.84, tuClip: 0.3 }, // quán trang trí Giáng sinh
  { clip: "c3", tu: 44.18, den: 47.42, tuClip: 10.4 }, // khách quốc tế trên phố
  { clip: "c8", tu: 47.42, den: 49.82, tuClip: 3.0 }, // khách trong nước, đông vui
  { clip: "c4", tu: 58.7, den: 61.2, tuClip: 4.6 }, // che người lạ đi sát máy; phố đèn lồng — nơi dừng chân cuối năm
];

const CanhTram: React.FC<{ clip: string; tuClip: number; dai: number; zoom?: [number, number] }> = ({ clip, tuClip, dai, zoom = [1, 1.06] }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dai], zoom, { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Video src={staticFile(NGUON + clip + ".mp4")} trimBefore={Math.round(tuClip * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// ---------- keyword theo lời (giây nguồn) ----------
type Cue =
  | { loai: "nhan"; tu: number; den: number; tren?: string; chinh: string; kieu?: "kem" | "kimloai"; co?: number; y?: number; am?: string }
  | { loai: "pc"; ma: string; tu: number; den: number; chu: { chinh: string; phu?: string; nhan?: string; nho?: string[] }; y: number; am?: string };

const CUE: Cue[] = [
  // tiêu đề chỉ trong 10 giây đầu
  { loai: "nhan", tu: 0.46, den: 3.5, tren: "Chỉ mất", chinh: "30 phút\ntừ Đà Nẵng", co: 120, y: 330, am: "title.major" },
  { loai: "pc", ma: "PC15", tu: 4.66, den: 7.6, chu: { chinh: "Phố cổ Hội An", phu: "Tối cuối tuần" }, y: 1150, am: "keyword.pop" },
  { loai: "nhan", tu: 10.84, den: 12.36, tren: "Lễ hội đèn lồng quốc tế", chinh: "2026", kieu: "kimloai", co: 190, y: 300, am: "title.major" },
  // thân bài
  { loai: "nhan", tu: 17.24, den: 19.84, tren: "Mang đầy", chinh: "Di sản", co: 140 },
  { loai: "pc", ma: "PC11", tu: 21.84, den: 24.08, chu: { nhan: "Nhiều người hỏi Thuý", chinh: "Về miền Trung có buồn không?" }, y: 1150, am: "ui.panel" },
  { loai: "nhan", tu: 25.48, den: 27.26, tren: "Chia sẻ thật là", chinh: "Không hề!", co: 150 },
  { loai: "nhan", tu: 29.6, den: 32.4, tren: "Cứ 1–2 tháng", chinh: "Một lễ hội", co: 130 },
  { loai: "nhan", tu: 36.24, den: 37.84, tren: "Lễ hội chào đón", chinh: "Năm mới", co: 140 },
  { loai: "nhan", tu: 38.22, den: 40.84, tren: "Lễ hội chào", chinh: "Giáng sinh", co: 140 },
  { loai: "nhan", tu: 46.52, den: 49.06, tren: "Khách quốc tế", chinh: "Và trong nước", co: 100 },
  { loai: "nhan", tu: 56.26, den: 58.12, tren: "Không chỉ du lịch", chinh: "Nghỉ dưỡng", co: 140, am: "result.positive" },
  { loai: "nhan", tu: 65.42, den: 67.34, tren: "Đà Nẵng luôn", chinh: "Chào đón\nmọi người", kieu: "kimloai", co: 116, am: "title.major" },
];

// đẩy cận trên phần nói trước máy, xen khung thường (~4–6 s đổi một lần)
const NHIP: [number, number, number][] = [
  [3.52, 5.66, 1.1], [12.44, 14.46, 1.14], [24.08, 27.26, 1.16], [27.26, 32.42, 1.06],
  [40.84, 44.18, 1.12], [53.3, 58.12, 1.14], [62.28, 65.42, 1.1], [65.42, 67.34, 1.2],
];
const HIEU_UNG: HieuUngNen[] = NHIP.filter(([, , z]) => z > 1).map(([a, b, z]) => ({ tu: o(a), den: o(b), zoom: z, mat: MAT, dich: [0.5, 0.32] as [number, number] }));

type Cum = { chu: string; tu: number; den: number };
const PHU_DE: Cum[] = loiNoi.phuDe;
const NHAN_PHU_DE = ["Hội", "An", "An.", "Đà", "Nẵng", "Nẵng.", "Nẵng,", "Thuý", "2026", "2026.", "30", "phút", "đèn", "lồng"];
// phụ đề chỉ hiện phần không trùng keyword (khung keyword đã có dòng nhỏ riêng, giống kênh mẫu)
const catKhoiKeyword = (p: Cum): Cum[] => {
  let doan: Cum[] = [p];
  for (const c of CUE) {
    doan = doan.flatMap((d) => (c.den <= d.tu || c.tu >= d.den ? [d] : [
      { ...d, den: c.tu }, { ...d, tu: c.den },
    ].filter((x) => x.den - x.tu >= 0.35)));
  }
  return doan;
};

const LopTren: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 560, background: "linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 960, background: "linear-gradient(0deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
  </AbsoluteFill>
);

export const HoiAnDenLong: React.FC<{ nhac?: boolean }> = ({ nhac = true }) => {
  const diemAm: DiemAmMau[] = [
    { tai: 1, suKien: "hook.open" },
    ...BROLL.filter((b) => b.tu > 0).map((b): DiemAmMau => ({ tai: o(b.tu) - 1, suKien: "broll.cut", them: -5 })),
    ...CUE.map((c): DiemAmMau => ({ tai: o(c.tu) + 3, suKien: c.am ?? "keyword.pop" })),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <NenPunch hieuUng={HIEU_UNG}>
        <Video src={staticFile(NGUON + "lam-viec.mp4")} muted />
      </NenPunch>
      {BROLL.map((b, i) => (
        <Sequence key={`b${i}`} from={o(b.tu)} durationInFrames={o(b.den) - o(b.tu)} name={`Trám ${b.clip}`}>
          <CanhTram clip={b.clip} tuClip={b.tuClip} dai={o(b.den) - o(b.tu)} zoom={b.zoom} />
        </Sequence>
      ))}
      <LopTren />

      {PHU_DE.flatMap(catKhoiKeyword).map((p, i) => (
        <Sequence key={`p${i}`} from={o(p.tu)} durationInFrames={Math.max(1, o(p.den) - o(p.tu))} name={`PĐ ${p.chu}`}>
          <PhuDeHoa chu={p.chu} y={Y_PHU_DE} nhan={NHAN_PHU_DE} />
        </Sequence>
      ))}

      {CUE.map((c, i) => {
        const tu = o(c.tu);
        const dai = o(c.den) - tu;
        if (c.loai === "nhan")
          return (
            <Sequence key={`k${i}`} from={tu} durationInFrames={dai} name={`Keyword ${c.chinh}`}>
              <TuNhan tren={c.tren} chinh={c.chinh} kieu={c.kieu} co={c.co} soFrame={dai} y={c.y ?? Y_KEYWORD} />
            </Sequence>
          );
        const P = layPhongCach(c.ma).C;
        return (
          <Sequence key={`k${i}`} from={tu} durationInFrames={dai} name={`${c.ma} ${c.chu.chinh}`}>
            <P chu={c.chu} soFrame={dai} y={c.y} />
          </Sequence>
        );
      })}

      {/* Âm thanh: giọng đã lọc, nhạc nền thấp hơn giọng ~13 dB, SFX ở điểm cắt và chữ */}
      <Audio src={staticFile(NGUON + "giong.wav")} />
      {nhac ? (
        <Audio src={staticFile(NGUON + "nhac-nen.wav")}
          volume={(f) => 10 ** (-13 / 20) * interpolate(f, [0, 15, TONG_FRAME - 45, TONG_FRAME], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ) : null}
      <AmMau diem={diemAm} fps={FPS} amLuongDb={-4} />
    </AbsoluteFill>
  );
};

// Bản không nhạc (để thêm nhạc trong app TikTok)
export const HoiAnDenLongKhongNhac: React.FC = () => <HoiAnDenLong nhac={false} />;
