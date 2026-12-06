// Video "Sun Costa Residence — cách biển Mỹ Khê 3 phút đi bộ, tiến độ thực tế tháng 12/2026".
// Nói trước máy + đoạn chỉ có giọng (c2, c16: máy không quay người nói) → trám cảnh công trình đúng thứ đang nói.
// Phong cách kênh mẫu @thaytranduc (phụ đề HOA condensed, keyword kem → cam, tiêu đề kim loại xanh) + PC05, PC15, PC39, PC11.
// Nguồn: public/nguon/sun-costa/ — 16 clip DJI người dùng gửi (Drive), lam-viec.mp4 + giong.wav ghép từ c4, c5, c2, c8, c16, c15
// (scripts/sun-costa/cat-giong.py), giọng tách bằng Demucs → RNNoise; cảnh trám cắt sẵn ở tram/ (scripts/sun-costa/lam-tram.py).
// 6 ảnh phối cảnh trong thư mục là của dự án "Sun Saphia Residence" (khác dự án) → KHÔNG dùng.
// v2: mở đầu bằng flycam biển Mỹ Khê người dùng gửi (mo-dau.mov), ảnh bảng giá (bang-gia.jpg) ở đoạn "sold out bảng hàng",
// bỏ khoảng câm "thời điểm nhận nhà" (không có lần quay), bong bóng comment hiện ngay lúc Thuý đang nói lời kêu gọi.
// v3: thêm 2 đoạn ghi âm người dùng gửi: "Thuý nghĩ…" (trám biển đông người: flycam mo-dau + tiktok.mp4 trong Drive) và
// "Hãy comment xuống bên dưới…" (kết video). Không còn đoạn câm.
// v4: câu kêu gọi thay bằng bản trọn câu trong clip mới c18 (…nghỉ dưỡng, vừa tạo dòng tiền cho thuê lưu trú, thì hãy comment…).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { NenPunch, type HieuUngNen } from "../keyword-mix/KeywordMix";
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmMau, type DiemAmMau } from "../keyword-mix/am-mau";
import { PhuDeHoa, TuNhan } from "../GoiDienTuVan/phong-cach-tran-duc";
import loiNoi from "./loi-noi.json";
import tram from "./tram.json";

export const FPS = 30;
const NGUON = "nguon/sun-costa/";
export const TONG_FRAME = Math.round(loiNoi.tong * FPS);
const o = (s: number) => Math.round(s * FPS);
// giây đầu ra = đầu đoạn thứ d (theo cat-giong.py) + r giây
const s = (d: number, r: number) => loiNoi.doan[d].tu + r;
const DAI_TRAM: Record<string, number> = Object.fromEntries(tram.map((t) => [t.ten, t.dai]));

const MAT: [number, number] = [0.5, 0.36];
const Y_PHU_DE = 1290;
const Y_KEYWORD = 1210;

// ---------- cảnh trám: [tên, đoạn, từ r, đến r] ----------
const B: [string, number, number, number][] = [
  ["t01-flycam-my-khe", 0, 0, 2.6], // "Chỉ cách biển Mỹ Khê đúng 3 phút" — flycam người dùng gửi
  ["t02-thap-c6", 0, 3.9, 99], // "tòa tháp 25 tầng đang chuẩn bị bàn giao"
  ["t03-cat-noc-c10", 1, 1.85, 3.67], // "tới nay đã cất nóc xong xuôi"
  ["t04-du-an-c3", 1, 5.53, 7.17], // "dự án Sun Costa Residence"
  ["t05-nga-tu-c7", 1, 7.17, 9.09], // "đường Vương Thừa Vũ giao với Hồ Nghinh"
  // đoạn chỉ có giọng
  ["t06-hai-thap-c11", 2, 0, 3.8], // "cả hai tòa tháp cao 25 tầng"
  ["t07-can-cau-c1", 2, 3.8, 5.58], // "tổng thầu CENTRAL thi công"
  ["t08-phan-tho-c2", 2, 5.58, 99], // "hoàn tất phần thô sau lễ cất nóc"
  ["t09-cong-truong-c11", 3, 0, 1.85], // "công trường đang đẩy mạnh"
  ["t10-lap-kinh-c6", 3, 1.85, 3.41], // "hoàn thiện mặt ngoài, lắp kính"
  ["t11-mat-kinh-c11", 3, 3.41, 99], // "thi công nội thất liền tường"
  ["t12-ban-giao-c2", 4, 0, 99], // "kịp lộ trình bàn giao"
  ["t14-can-ho-bien-c13", 5, 7.96, 10.66], // "căn hộ mặt biển có thời hạn"
  // ghi âm "Thuý nghĩ…" (chỉ có giọng) → biển Mỹ Khê đông người
  ["t21-flycam-du-o-c-modau", 6, 0, 4.62], // "…không chỉ là sự uy tín của chủ đầu tư"
  ["t22-nhan-nha-c2", 6, 4.62, 6.12], // "mà là thời điểm nhận nhà"
  ["t23-bien-dong-nguoi-tiktok", 6, 6.12, 8.36], // "tâm điểm du lịch Mỹ Khê"
  ["t24-dam-dong-tiktok", 6, 8.36, 99], // "khách quốc tế lưu trú kín phòng quanh năm"
  ["t17-flycam-bai-bien", 7, 0, 1.6], // "quỹ đất mặt biển khan hiếm" — flycam bãi biển
  ["t18-thap-pho-c11", 7, 1.6, 3.74], // "dự án đáng tiền"
  ["t19-thap-troi-c1", 7, 3.74, 99],
  // kêu gọi (c18, chỉ có giọng)
  ["t27-flycam-duong-bien", 8, 0, 3.32], // "sở hữu căn hộ bên cung đường biển tỷ đô"
  ["t28-flycam-dua", 8, 3.32, 4.86], // "vừa có thể nghỉ dưỡng"
  ["t29-thap-kinh-c10", 8, 4.86, 6.64], // "vừa tạo dòng tiền cho thuê lưu trú"
  ["t25-bien-pho-tiktok", 8, 6.64, 9.24], // "thì hãy comment xuống bên dưới"
  ["t26-thap-cao-c13", 8, 9.24, 99], // "lựa chọn dòng sản phẩm ưng ý nhất" // "sản sinh dòng tiền đều đặn"
];
const BROLL = B.map(([ten, d, a, b]) => {
  const tu = s(d, a);
  const den = Math.min(b === 99 ? loiNoi.doan[d].den : s(d, b), tu + DAI_TRAM[ten]);
  return { ten, tu, den };
});

const CanhTram: React.FC<{ ten: string; dai: number; zoom?: [number, number] }> = ({ ten, dai, zoom = [1, 1.04] }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dai], zoom, { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Video src={staticFile(NGUON + "tram/" + ten + ".mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// ---------- ảnh bảng giá (đoạn "sold out bảng hàng sau 2 tuần mở bán") ----------
// Ảnh ngang 1537×1023 → thẻ kính trên nền chính ảnh đó làm mờ (khuôn "thẻ số liệu kính mờ" của kênh mẫu), trôi zoom nhẹ.
const ANH_TU = s(5, 5.4);
const ANH_DEN = s(5, 7.74);
const AnhBangGia: React.FC<{ dai: number }> = ({ dai }) => {
  const f = useCurrentFrame();
  const vao = spring({ frame: f, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const z = interpolate(f, [0, dai], [1, 1.06]);
  const anh = staticFile(NGUON + "bang-gia.jpg");
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f14" }}>
      <Img src={anh} style={{ position: "absolute", inset: -60, width: "calc(100% + 120px)", height: "calc(100% + 120px)", objectFit: "cover", filter: "blur(34px) brightness(0.45)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 470, transform: `translateY(${(1 - vao) * 80}px) scale(${(0.9 + 0.1 * vao) * z})`, opacity: vao,
        borderRadius: 26, overflow: "hidden", border: "3px solid rgba(255,255,255,0.55)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <Img src={anh} style={{ width: "100%", display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- keyword ----------
type Cue =
  | { loai: "nhan"; tu: number; den: number; tren?: string; chinh: string; kieu?: "kem" | "kimloai"; co?: number; y?: number; am?: string }
  | { loai: "pc"; ma: string; tu: number; den: number; chu: { chinh: string; phu?: string; nhan?: string; so?: number; donVi?: string }; y: number; am?: string; giu?: boolean };

const CUE: Cue[] = [
  // tiêu đề lớn chỉ trong 10 giây đầu
  { loai: "nhan", tu: 0.1, den: s(0, 2.6), tren: "Cách biển Mỹ Khê", chinh: "3 phút\nđi bộ", co: 150, y: 330, am: "title.major" },
  { loai: "nhan", tu: s(0, 2.6), den: s(1, 0), tren: "Tòa tháp dòng tiền", chinh: "25 tầng", kieu: "kimloai", co: 170, y: 330, am: "title.major" },
  { loai: "nhan", tu: s(1, 0.1), den: s(1, 1.85), tren: "Khởi công", chinh: "5/2025", kieu: "kimloai", co: 170, y: 330, am: "keyword.pop" },
  { loai: "nhan", tu: s(1, 1.85), den: s(1, 3.67), tren: "Tới nay", chinh: "Đã cất nóc", co: 140, y: 330, am: "result.positive" },
  // thân bài
  { loai: "nhan", tu: s(1, 5.53), den: s(1, 7.17), tren: "Dự án", chinh: "Sun Costa\nResidence", kieu: "kimloai", co: 120, am: "title.major" },
  { loai: "pc", ma: "PC15", tu: s(1, 7.17), den: s(1, 9.09), chu: { chinh: "Vương Thừa Vũ – Hồ Nghinh", phu: "Mỹ Khê · Đà Nẵng" }, y: 1150, am: "keyword.pop" },
  { loai: "nhan", tu: s(2, 1.9), den: s(2, 3.8), tren: "2 tòa tháp", chinh: "25 tầng", co: 150 },
  { loai: "nhan", tu: s(2, 3.8), den: s(2, 5.58), tren: "Tổng thầu", chinh: "CENTRAL", kieu: "kimloai", co: 150, am: "title.major" },
  { loai: "nhan", tu: s(2, 5.58), den: s(2, 8.4), tren: "Cất nóc tháng 8", chinh: "Xong phần thô", co: 100, am: "result.positive" },
  { loai: "nhan", tu: s(3, 1.85), den: s(3, 3.41), tren: "Hoàn thiện mặt ngoài", chinh: "Lắp kính", co: 140 },
  { loai: "nhan", tu: s(3, 3.41), den: s(3, 5.0), tren: "Thi công", chinh: "Nội thất\nliền tường", co: 120 },
  { loai: "nhan", tu: s(4, 0.1), den: s(4, 2.83), tren: "Kịp lộ trình", chinh: "Bàn giao", kieu: "kimloai", co: 150, am: "title.major" },
  { loai: "pc", ma: "PC15", tu: s(5, 0.2), den: s(5, 3.1), chu: { chinh: "Biển Mỹ Khê", phu: "3 phút đi bộ" }, y: 1150, am: "keyword.pop" },
  { loai: "pc", ma: "PC05", tu: s(5, 3.3), den: s(5, 5.4), chu: { chinh: "42", nhan: "Sở hữu còn", so: 42, donVi: "năm", phu: "loại hình có thời hạn" }, y: 900, am: "number.reveal" },
  { loai: "nhan", tu: s(5, 5.4), den: s(5, 7.74), tren: "Sau 2 tuần mở bán", chinh: "Sold out", kieu: "kimloai", co: 160, am: "result.positive" },
  { loai: "nhan", tu: s(5, 7.96), den: s(5, 10.66), tren: "Căn hộ mặt biển", chinh: "Có thời hạn", co: 130 },
  { loai: "pc", ma: "PC39", tu: s(5, 10.7), den: s(6, 0) - 0.05, chu: { chinh: "Tiềm năng?", phu: "có còn với nhà đầu tư" }, y: 1150, am: "keyword.pop" },
  { loai: "nhan", tu: s(6, 4.62), den: s(6, 6.12), tren: "Điều khách quan tâm nhất", chinh: "Thời điểm\nnhận nhà", kieu: "kimloai", co: 130, am: "title.major" },
  { loai: "nhan", tu: s(6, 6.12), den: s(6, 8.36), tren: "Tâm điểm du lịch", chinh: "Mỹ Khê", co: 170, am: "keyword.pop" },
  { loai: "nhan", tu: s(6, 8.36), den: s(7, 0) - 0.05, tren: "Khách quốc tế", chinh: "Kín phòng\nquanh năm", co: 130, am: "result.positive" },
  { loai: "nhan", tu: s(7, 0.05), den: s(7, 1.6), tren: "Quỹ đất mặt biển", chinh: "Khan hiếm", co: 140 },
  { loai: "nhan", tu: s(7, 3.74), den: s(7, 5.97), tren: "Sản sinh", chinh: "Dòng tiền\nđều đặn", kieu: "kimloai", co: 130, am: "result.positive" },
  { loai: "nhan", tu: s(8, 1.5), den: s(8, 3.32), tren: "Cung đường biển", chinh: "Tỷ đô", kieu: "kimloai", co: 170, am: "title.major" },
  { loai: "nhan", tu: s(8, 3.32), den: s(8, 4.86), tren: "Vừa", chinh: "Nghỉ dưỡng", co: 140 },
  { loai: "nhan", tu: s(8, 4.86), den: s(8, 6.6), tren: "Vừa tạo dòng tiền", chinh: "Cho thuê\nlưu trú", kieu: "kimloai", co: 130, am: "result.positive" },
  { loai: "pc", ma: "PC11", tu: s(8, 6.64), den: loiNoi.tong, chu: { nhan: "Anh chị quan tâm?", chinh: "Comment xuống bên dưới để Thuý hỗ trợ chọn căn ưng ý" }, y: 1560, am: "ui.panel", giu: true },
];

// đẩy cận phần nói trước máy
const NHIP: [number, number, number][] = [
  [s(1, 3.67), s(1, 5.53), 1.12], [s(1, 9.09), s(2, 0), 1.16], [s(5, 0), s(5, 3.3), 1.08], [s(5, 3.3), s(5, 5.4), 1.16],
  [s(5, 10.66), s(6, 0), 1.2],
];
const HIEU_UNG: HieuUngNen[] = NHIP.map(([a, b, z]) => ({ tu: o(a), den: o(b), zoom: z, mat: MAT, dich: [0.5, 0.34] as [number, number] }));

type Cum = { chu: string; tu: number; den: number };
const PHU_DE: Cum[] = loiNoi.phuDe;
const NHAN_PHU_DE = ["Mỹ", "Khê", "3", "25", "5/2025", "12/2026", "CENTRAL", "Sun", "Costa", "Residence", "42", "sold", "out", "2", "tuần", "Thuý", "dòng", "tiền", "nóc", "bàn", "giao"];
const catKhoiKeyword = (p: Cum): Cum[] => {
  let doan: Cum[] = [p];
  for (const c of CUE) {
    if (c.loai === "nhan" && (c.y ?? Y_KEYWORD) < 800) continue;
    if (c.loai === "pc" && c.giu) continue; // đặt dưới phụ đề → giữ phụ đề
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


export const SunCosta: React.FC<{ nhac?: boolean }> = ({ nhac = true }) => {
  const diemAm: DiemAmMau[] = [
    { tai: 1, suKien: "hook.open" },
    ...BROLL.filter((b) => b.tu > 0).map((b): DiemAmMau => ({ tai: o(b.tu) - 1, suKien: "broll.cut", them: -6 })),
    { tai: o(ANH_TU) - 1, suKien: "photo.cut" },
    ...CUE.map((c): DiemAmMau => ({ tai: o(c.tu) + 3, suKien: c.am ?? "keyword.pop" })),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <NenPunch hieuUng={HIEU_UNG}>
        <Video src={staticFile(NGUON + "lam-viec.mp4")} muted />
      </NenPunch>
      {BROLL.map((b, i) => (
        <Sequence key={`b${i}`} from={o(b.tu)} durationInFrames={o(b.den) - o(b.tu)} name={`Trám ${b.ten}`}>
          <CanhTram ten={b.ten} dai={o(b.den) - o(b.tu)} />
        </Sequence>
      ))}
      <Sequence from={o(ANH_TU)} durationInFrames={o(ANH_DEN) - o(ANH_TU)} name="Ảnh bảng giá">
        <AnhBangGia dai={o(ANH_DEN) - o(ANH_TU)} />
      </Sequence>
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

      {/* Âm thanh: chỉ giọng đã tách (bỏ tiếng xe, gió, phố), cảnh trám tắt tiếng gốc, nhạc nền thấp hơn giọng ~13 dB */}
      <Audio src={staticFile(NGUON + "giong.wav")} />
      {nhac ? (
        <Audio src={staticFile(NGUON + "nhac-nen.wav")}
          volume={(f) => 10 ** (-13 / 20)
            * interpolate(f, [0, 15, TONG_FRAME - 12, TONG_FRAME], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ) : null}
      <AmMau diem={diemAm} fps={FPS} amLuongDb={-4} />
    </AbsoluteFill>
  );
};

export const SunCostaKhongNhac: React.FC = () => <SunCosta nhac={false} />;
