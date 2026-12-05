// Video "Săn sale hàng hiệu giảm tới 80% trong resort 5 sao — Đà Nẵng Holiday Mega Sale 2026 (Furama Resort)".
// Nói trước máy, dựng theo phong cách kênh mẫu @thaytranduc (phụ đề HOA condensed, keyword kem-cam, tiêu đề kim loại xanh)
// + bộ PC01–PC40 (PC15 ghim vị trí, PC05 số lớn, PC11 bong bóng tin nhắn).
// Nguồn: public/nguon/furama-sale/ — c1..c12.mp4 (bản 1080×1920 30fps không tiếng từ 12 clip DJI người dùng gửi),
// lam-viec.mp4 + giong.wav = lời nói ghép từ c1, c8, c9, c10 (scripts/furama-sale/cat-giong.py), giọng đã tách khỏi tiếng
// hội trường (Demucs → RNNoise). bien.mp4 = flycam đường ven biển Võ Nguyên Giáp (người dùng gửi thêm, 576×1024 phóng lên). Đoạn 2 của kịch bản không có lời quay → cảnh trám + chữ (7,6–13,1 s).
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { NenPunch, type HieuUngNen } from "../keyword-mix/KeywordMix";
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmMau, type DiemAmMau } from "../keyword-mix/am-mau";
import { PhuDeHoa, TuNhan } from "../GoiDienTuVan/phong-cach-tran-duc";
import loiNoi from "./loi-noi.json";

export const FPS = 30;
const NGUON = "nguon/furama-sale/";
export const TONG_FRAME = Math.round(loiNoi.tong * FPS);
const o = (s: number) => Math.round(s * FPS); // mọi mốc dưới đây là giây ĐẦU RA

const MAT: [number, number] = [0.5, 0.36];
const Y_PHU_DE = 1290;
const Y_KEYWORD = 1210;

// ---------- cảnh trám ----------
// Mỗi cảnh trám là 1 file cắt sẵn ở nguon/furama-sale/tram/ (scripts/furama-sale/lam-tram.py, danh sách ở tram.json):
// đã chống rung, cảnh cầm tay chạy chậm 0,5× từ bản gốc 60 fps, tránh chỗ máy quay tự đứng hình; phát từ khung 0.
const BROLL: { ten: string; tu: number; den: number; zoom?: [number, number] }[] = [
  { ten: "t01-hook-c2", tu: 0, den: 2.44, zoom: [1.1, 1.02] }, // hook: hội trường đông nghịt
  // đoạn 2 kịch bản (không lời): băng rôn, hội trường, giày ALDO, PRANO
  { ten: "t02-bang-ron-c4", tu: 7.6, den: 9.0 },
  { ten: "t03-hoi-truong-c2", tu: 9.0, den: 10.6 },
  { ten: "t04-aldo-c5", tu: 10.6, den: 11.9 },
  { ten: "t05-prano-c12", tu: 11.9, den: 13.1 },
  { ten: "t06-krik-c11", tu: 16.02, den: 19.55 }, // kết hợp mua sắm và nghỉ dưỡng
  { ten: "t07-bien", tu: 23.27, den: 26.73, zoom: [1.0, 1.05] }, // flycam đường ven biển Võ Nguyên Giáp — cung đường tỷ đô
  { ten: "t08-hoi-truong-c3", tu: 26.73, den: 30.14 }, // nhiều lễ hội đến cuối năm
  { ten: "t09-san-sale-c2", tu: 33.69, den: 36.34 }, // tranh thủ ra săn sale
  { ten: "t10-bien", tu: 37.34, den: 39.8, zoom: [1.05, 1.0] }, // không gian nghỉ dưỡng trên cung đường tỷ đô
];

// zoom chậm, rất nhẹ (mặc định 1 → 1,03) để không thêm cảm giác rung
const CanhTram: React.FC<{ ten: string; dai: number; zoom?: [number, number] }> = ({ ten, dai, zoom = [1, 1.03] }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dai], zoom, { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Video src={staticFile(NGUON + "tram/" + ten + ".mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// ---------- keyword (giây đầu ra) ----------
type Cue =
  | { loai: "nhan"; tu: number; den: number; tren?: string; chinh: string; kieu?: "kem" | "kimloai"; co?: number; y?: number; am?: string }
  | { loai: "pc"; ma: string; tu: number; den: number; chu: { chinh: string; phu?: string; nhan?: string; so?: number; donVi?: string }; y: number; am?: string };

const CUE: Cue[] = [
  // tiêu đề chỉ trong 10 giây đầu
  { loai: "nhan", tu: 0.1, den: 3.9, tren: "Săn hàng hiệu", chinh: "Giảm tới\n80%", co: 150, y: 330, am: "title.major" },
  { loai: "nhan", tu: 3.9, den: 7.6, tren: "Ngay trong", chinh: "Resort 5 sao", kieu: "kimloai", co: 130, am: "keyword.pop" },
  { loai: "nhan", tu: 7.62, den: 10.0, tren: "Đà Nẵng Holiday", chinh: "Mega Sale\n2026", kieu: "kimloai", co: 140, y: 300, am: "title.major" },
  { loai: "pc", ma: "PC15", tu: 9.0, den: 10.6, chu: { chinh: "Furama Resort", phu: "Đà Nẵng" }, y: 1150, am: "keyword.pop" },
  { loai: "pc", ma: "PC05", tu: 10.6, den: 11.9, chu: { chinh: "300", nhan: "Hơn", so: 300, donVi: "+", phu: "thương hiệu lớn" }, y: 900, am: "keyword.pop" },
  { loai: "nhan", tu: 11.9, den: 13.1, tren: "Vào cửa", chinh: "Miễn phí", co: 150, am: "result.positive" },
  // thân bài
  { loai: "nhan", tu: 14.08, den: 16.02, tren: "Không chỉ", chinh: "Hàng hiệu\ngiá hời", co: 120 },
  { loai: "nhan", tu: 17.82, den: 19.55, tren: "Mua sắm +", chinh: "Nghỉ dưỡng", co: 140 },
  { loai: "nhan", tu: 20.89, den: 23.27, tren: "Nhiều nơi", chinh: "Rét buốt,\nô nhiễm", co: 120 },
  { loai: "pc", ma: "PC15", tu: 23.4, den: 26.73, chu: { chinh: "Cung đường tỷ đô", phu: "Nắng vẫn đẹp" }, y: 1150, am: "keyword.pop" },
  { loai: "nhan", tu: 27.0, den: 30.14, tren: "Lễ hội liên tục", chinh: "Đến cuối năm", co: 120 },
  { loai: "nhan", tu: 31.37, den: 33.6, tren: "Chỉ đến hết", chinh: "6/12", kieu: "kimloai", co: 210, am: "title.major" },
  { loai: "nhan", tu: 35.11, den: 36.34, tren: "Tranh thủ", chinh: "Săn sale nhé", co: 130 },
  { loai: "nhan", tu: 37.34, den: 39.8, tren: "Không gian nghỉ dưỡng", chinh: "Cung đường\ntỷ đô", kieu: "kimloai", co: 120, am: "title.major" },
  { loai: "pc", ma: "PC11", tu: 39.8, den: 43.34, chu: { nhan: "Anh chị quan tâm?", chinh: "Comment bên dưới để nhận thông tin" }, y: 1150, am: "ui.panel" },
];

// đẩy cận phần nói trước máy, xen khung thường (~3–5 s đổi một lần)
const NHIP: [number, number, number][] = [
  [2.44, 5.04, 1.1], [13.1, 16.02, 1.12], [20.89, 23.27, 1.16], [30.14, 31.37, 1.08], [31.37, 33.69, 1.18],
  [41.18, 43.34, 1.2],
];
const HIEU_UNG: HieuUngNen[] = NHIP.map(([a, b, z]) => ({ tu: o(a), den: o(b), zoom: z, mat: MAT, dich: [0.5, 0.34] as [number, number] }));

type Cum = { chu: string; tu: number; den: number };
const PHU_DE: Cum[] = loiNoi.phuDe;
const NHAN_PHU_DE = ["80%", "Đà", "Nẵng", "Nẵng.", "Thuý", "sale", "sale.", "hời", "tỷ", "đô", "12", "6", "resort", "5", "sao"];
const catKhoiKeyword = (p: Cum): Cum[] => {
  let doan: Cum[] = [p];
  for (const c of CUE) {
    if (c.loai === "nhan" && (c.y ?? Y_KEYWORD) < 800) continue; // tiêu đề phía trên không đè phụ đề
    doan = doan.flatMap((d) => (c.den <= d.tu || c.tu >= d.den ? [d] : [
      { ...d, den: c.tu }, { ...d, tu: c.den },
    ].filter((x) => x.den - x.tu >= 0.35)));
  }
  return doan;
};

const LopTren: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 960, background: "linear-gradient(0deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
  </AbsoluteFill>
);

export const FuramaMegaSale: React.FC<{ nhac?: boolean }> = ({ nhac = true }) => {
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
        <Sequence key={`b${i}`} from={o(b.tu)} durationInFrames={o(b.den) - o(b.tu)} name={`Trám ${b.ten}`}>
          <CanhTram ten={b.ten} dai={o(b.den) - o(b.tu)} zoom={b.zoom} />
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

      {/* Âm thanh: chỉ giọng đã tách (bỏ tiếng hội trường), nhạc nền thấp hơn giọng ~13 dB (đoạn câm nâng lên), SFX */}
      <Audio src={staticFile(NGUON + "giong.wav")} />
      {nhac ? (
        <Audio src={staticFile(NGUON + "nhac-nen.wav")}
          volume={(f) => 10 ** (interpolate(f, [o(7.4), o(7.8), o(12.9), o(13.3)], [-13, -5, -5, -13], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) / 20)
            * interpolate(f, [0, 15, TONG_FRAME - 45, TONG_FRAME], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ) : null}
      <AmMau diem={diemAm} fps={FPS} amLuongDb={-4} />
    </AbsoluteFill>
  );
};

export const FuramaMegaSaleKhongNhac: React.FC = () => <FuramaMegaSale nhac={false} />;
