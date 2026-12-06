// Video "Tòa apartment 9 phòng studio — mỗi tháng thu gần 85 triệu, chủ nhà còn lại bao nhiêu?" (Đà Nẵng, 06/12/2026).
// Thứ tự theo kịch bản người dùng gửi; lời thoại giữ như lúc nói (vài câu khác kịch bản một chút).
// Nói trước máy: c9, c10, c17, c11, c13, c18 — đã trang điểm tự nhiên (scripts/mau/trang-diem-tu-nhien.py).
// Chỉ có giọng (máy quay phòng / phố): c6, c14, c16, c8 → trám cảnh đúng thứ đang nói (tram.json, sinh từ scripts/apartment-9/cat-giong.py).
// Âm thanh: giọng tách Demucs htdemucs → RNNoise (bỏ tiếng xe, phố, công trình), cảnh trám tắt tiếng gốc, nhạc nền tự tổng hợp.
// Phong cách kênh mẫu @thaytranduc + PC09, PC15, PC22, PC28, PC33, PC39, PC11, PC34. Tiêu đề lớn chỉ trong 10 giây đầu.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { NenPunch, type HieuUngNen } from "../keyword-mix/KeywordMix";
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmMau, type DiemAmMau } from "../keyword-mix/am-mau";
import { PhuDeHoa, TuNhan } from "../GoiDienTuVan/phong-cach-tran-duc";
import loiNoi from "./loi-noi.json";
import tram from "./tram.json";

export const FPS = 30;
const NGUON = "nguon/apartment-9/";
export const TONG_FRAME = Math.round(loiNoi.tong * FPS);
const o = (s: number) => Math.round(s * FPS);
// giây đầu ra = đầu đoạn thứ d (theo cat-giong.py) + r giây
const s = (d: number, r: number) => loiNoi.doan[d].tu + r;
const HET = loiNoi.tong;

// Vị trí mặt đo bằng Face Landmarker trên cN-on.mp4 (đỉnh trán → cằm, px): c9 1226–1394 · c10 1009–1232 · c17 602–994
// · c11 974–1216 · c13 868–1056 · c18 838–1141 → chữ đặt tránh vùng này; đẩy cận giữ mặt tại chỗ.
const MAT_C9: [number, number] = [0.55, 0.68];
const MAT_C10: [number, number] = [0.62, 0.58];
const MAT_C11: [number, number] = [0.73, 0.57];
const MAT_C13: [number, number] = [0.55, 0.5];
const MAT_C18: [number, number] = [0.54, 0.52];
// phụ đề: đoạn mở đầu (c9) mặt ở thấp → phụ đề xuống dưới cằm
const yPhuDe = (t: number) => (t < loiNoi.doan[1].tu ? 1465 : 1300);
const Y_KEYWORD = 1180;

const CanhTram: React.FC<{ ten: string; dai: number; zoom?: [number, number] }> = ({ ten, dai, zoom = [1, 1.05] }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dai], zoom, { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Video src={staticFile(NGUON + "tram/" + ten + ".mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

type ChuPC = { chinh: string; phu?: string; nhan?: string; so?: number; donVi?: string; nho?: string[] };
type Cue =
  | { loai: "nhan"; tu: number; den: number; tren?: string; chinh: string; kieu?: "kem" | "kimloai"; co?: number; y?: number; am?: string }
  | { loai: "pc"; ma: string; tu: number; den: number; chu: ChuPC; y: number; am?: string; giu?: boolean };

const CUE: Cue[] = [
  // ---- 10 giây đầu: tiêu đề lớn ----
  { loai: "nhan", tu: 0.1, den: s(0, 2.3), tren: "Tòa apartment", chinh: "9 phòng\nstudio", kieu: "kimloai", co: 150, y: 300, am: "title.major" },
  { loai: "nhan", tu: s(0, 2.3), den: s(0, 4.7), tren: "Mỗi tháng thu gần", chinh: "85 triệu", co: 165, y: 300, am: "number.reveal" },
  { loai: "pc", ma: "PC09", tu: s(0, 4.7), den: s(1, 0), chu: { chinh: "Còn lại?", phu: "thực tế chủ nhà nhận bao nhiêu" }, y: 330, am: "warning" },
  { loai: "nhan", tu: s(1, 0.9), den: s(1, 2.85), tren: "Đã vận hành từ", chinh: "Đầu 2024", kieu: "kimloai", co: 150, y: 300, am: "title.major" },
  // ---- thân bài ----
  { loai: "nhan", tu: 11.7, den: 13.6, tren: "Thuý chia sẻ", chinh: "Con số\nthực tế", co: 130, y: 600, am: "keyword.pop" },
  { loai: "nhan", tu: 19.3, den: 21.0, tren: "Các phòng", chinh: "Đầy đủ\nnội thất", co: 130 },
  { loai: "nhan", tu: 22.9, den: 25.4, tren: "Khách thuê lưu trú", chinh: "Ngắn & dài\nngày", co: 120 },
  { loai: "pc", ma: "PC22", tu: 26.9, den: 34.4, chu: { phu: "Phần bếp", chinh: "Đầy đủ công năng", nho: ["Bếp · Tủ lạnh", "Lò vi sóng", "Máy giặt"] }, y: 960, am: "list.item" },
  { loai: "pc", ma: "PC15", tu: 35.5, den: 38.4, chu: { chinh: "Vị trí khá tốt", phu: "giao thông thuận tiện" }, y: 1120, am: "keyword.pop" },
  { loai: "nhan", tu: 38.45, den: 41.6, tren: "Vỉa hè", chinh: "Tận dụng\nkinh doanh", co: 125, am: "result.positive" },
  { loai: "pc", ma: "PC09", tu: 45.4, den: 48.15, chu: { chinh: "Tiếng ồn", phu: "từ công trình xung quanh" }, y: 1000, am: "warning" },
  { loai: "nhan", tu: 49.1, den: 52.15, tren: "Giá thuê hiện tại", chinh: "Thấp hơn\nmặt bằng chung", co: 100 },
  { loai: "pc", ma: "PC39", tu: s(7, 0.05), den: s(7, 2.1), chu: { chinh: "Bài toán", phu: "kinh doanh thực tế ra sao?" }, y: 1060, am: "keyword.highlight" },
  { loai: "nhan", tu: 56.5, den: 59.75, tren: "Giá thuê mỗi phòng / tháng", chinh: "7,5 – 9,5\ntriệu", co: 140, am: "number.reveal" },
  { loai: "nhan", tu: 59.85, den: 65.9, tren: "Doanh thu đủ 9 phòng / tháng", chinh: "67,5 – 85,5\ntriệu", kieu: "kimloai", co: 125, am: "number.reveal" },
  { loai: "nhan", tu: 66.1, den: 68.5, tren: "Khi các phòng", chinh: "Có khách\nđủ tháng", co: 115 },
  { loai: "nhan", tu: 68.6, den: 72.75, tren: "Mùa cao điểm", chinh: "Tháng 1 – 8", co: 140, am: "keyword.pop" },
  { loai: "nhan", tu: 72.8, den: 76.75, tren: "Chi phí vận hành có thể lên", chinh: "12 – 14\ntriệu / tháng", co: 115, am: "number.reveal" },
  { loai: "pc", ma: "PC22", tu: 79.3, den: 85.85, chu: { phu: "Chi phí", chinh: "Vận hành", nho: ["Sale · Dọn phòng", "Kỹ thuật · Quản lý", "Dọn dẹp · Giặt sấy"] }, y: 940, am: "list.item" },
  { loai: "nhan", tu: 85.9, den: 88.25, tren: "Khoảng", chinh: "11 triệu\n/ tháng", kieu: "kimloai", co: 140, am: "number.reveal" },
  { loai: "nhan", tu: 88.3, den: 90.9, tren: "Chưa bao gồm", chinh: "Điện nước", co: 140, am: "warning" },
  { loai: "pc", ma: "PC33", tu: 92.6, den: 100.35, chu: { chinh: "Không chỉ nhìn", nho: ["Doanh thu", "Tỷ lệ lấp đầy", "Chi phí vận hành", "Yếu tố giá thuê"] }, y: 1290, am: "list.item" },
  { loai: "nhan", tu: 101.2, den: 104.75, tren: "Không đơn giản là", chinh: "Mua rồi\nchờ tiền về", co: 110, y: 1170, am: "warning" },
  { loai: "pc", ma: "PC15", tu: 104.85, den: 106.45, chu: { chinh: "Vị trí tốt", phu: "là một lợi thế" }, y: 1120, am: "keyword.pop" },
  { loai: "pc", ma: "PC28", tu: 106.5, den: 113.8, chu: { phu: "Hiệu quả", chinh: "kinh doanh", nho: ["Chất lượng khách", "Chi phí vận hành", "Khả năng lấp đầy", "Yếu tố xung quanh"] }, y: 1140, am: "list.item" },
  { loai: "pc", ma: "PC22", tu: 117.35, den: 123.15, chu: { phu: "Thuý khuyên", chinh: "Trước khi quyết định", nho: ["Khảo sát thực địa", "Tìm hiểu vận hành", "Kiểm tra dòng tiền"] }, y: 1200, am: "list.item" },
  { loai: "nhan", tu: 124.75, den: 126.6, tren: "BĐS tốt không chỉ", chinh: "Vị trí đẹp", co: 135, y: 1215 },
  { loai: "nhan", tu: 126.65, den: 129.9, tren: "Mà phải", chinh: "Khai thác\nhiệu quả", kieu: "kimloai", co: 125, y: 1215, am: "result.positive" },
  { loai: "pc", ma: "PC11", tu: 130.1, den: 135.5, chu: { nhan: "Anh chị quan tâm BĐS dòng tiền Đà Nẵng?", chinh: "Comment bên dưới để Thuý hỗ trợ nhé" }, y: 1540, am: "ui.panel", giu: true },
  { loai: "pc", ma: "PC34", tu: 135.55, den: HET, chu: { chinh: "Nguyễn Thuý", phu: "BĐS dòng tiền Đà Nẵng", nhan: "Theo dõi" }, y: 1260, am: "cta.reveal" },
];

// đẩy cận phần nói trước máy cho đỡ đều
const NHIP: [number, number, number, [number, number]][] = [
  [s(0, 4.7), s(1, 0), 1.1, MAT_C9], [13.6, 17.1, 1.14, MAT_C10], [94.8, 100.35, 1.12, MAT_C11], [106.5, 113.8, 1.12, MAT_C13],
  [117.35, 123.15, 1.15, MAT_C18], [126.6, 129.9, 1.1, MAT_C18], [130.1, 135.5, 1.08, MAT_C18],
];
// mặt giữ nguyên vị trí khi phóng (dich = mat) để chữ đã đặt tránh mặt vẫn không đè lên
const HIEU_UNG: HieuUngNen[] = NHIP.map(([a, b, z, m]) => ({ tu: o(a), den: o(b), zoom: z, mat: m, dich: m }));

type Cum = { chu: string; tu: number; den: number };
const PHU_DE: Cum[] = loiNoi.phuDe;
const NHAN_PHU_DE = ["9", "studio", "85", "triệu", "2024", "Thuý", "7,5", "9,5", "67,5", "85,5", "12", "14", "11", "1", "8", "lấp", "đầy", "doanh", "thu", "Đà", "Nẵng", "dòng", "tiền"];
const catKhoiKeyword = (p: Cum): Cum[] => {
  let doan: Cum[] = [p];
  for (const c of CUE) {
    if (c.loai === "nhan" && (c.y ?? Y_KEYWORD) < 800) continue;
    if (c.loai === "pc" && (c.giu || c.y < 600)) continue;
    doan = doan.flatMap((d) => (c.den <= d.tu || c.tu >= d.den ? [d] : [
      { ...d, den: c.tu }, { ...d, tu: c.den },
    ].filter((x) => x.den - x.tu >= 0.35)));
  }
  return doan;
};

const LopTren: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 960, background: "linear-gradient(0deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
  </AbsoluteFill>
);

export const Apartment9: React.FC<{ nhac?: boolean }> = ({ nhac = true }) => {
  const diemAm: DiemAmMau[] = [
    { tai: 1, suKien: "hook.open" },
    ...tram.filter((b) => b.tu > 0.05).map((b): DiemAmMau => ({ tai: o(b.tu) - 1, suKien: "broll.cut", them: -8 })),
    ...CUE.map((c): DiemAmMau => ({ tai: o(c.tu) + 3, suKien: c.am ?? "keyword.pop" })),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <NenPunch hieuUng={HIEU_UNG}>
        <Video src={staticFile(NGUON + "lam-viec.mp4")} muted />
      </NenPunch>
      {tram.map((b, i) => (
        <Sequence key={`b${i}`} from={o(b.tu)} durationInFrames={o(b.den) - o(b.tu)} name={`Trám ${b.ten}`}>
          <CanhTram ten={b.ten} dai={o(b.den) - o(b.tu)} />
        </Sequence>
      ))}
      <LopTren />

      {PHU_DE.flatMap(catKhoiKeyword).map((p, i) => (
        <Sequence key={`p${i}`} from={o(p.tu)} durationInFrames={Math.max(1, o(p.den) - o(p.tu))} name={`PĐ ${p.chu}`}>
          <PhuDeHoa chu={p.chu} y={yPhuDe(p.tu)} nhan={NHAN_PHU_DE} />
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

      {/* Âm thanh: chỉ giọng đã tách, cảnh trám tắt tiếng gốc, nhạc nền thấp hơn giọng ~13 dB */}
      <Audio src={staticFile(NGUON + "giong.wav")} />
      {nhac ? (
        <Audio src={staticFile(NGUON + "nhac-nen.wav")}
          volume={(f) => 10 ** (-13 / 20)
            * interpolate(f, [0, 15, TONG_FRAME - 20, TONG_FRAME], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ) : null}
      <AmMau diem={diemAm} fps={FPS} amLuongDb={-4} />
    </AbsoluteFill>
  );
};

export const Apartment9KhongNhac: React.FC = () => <Apartment9 nhac={false} />;
