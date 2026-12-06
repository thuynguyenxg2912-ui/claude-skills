// Video "Gọi điện tư vấn khách đầu tư căn hộ biển" — dựng theo phong cách kênh mẫu @thaytranduc
// + bộ chữ PC01–PC40. Nguồn: public/nguon/goi-dien-tu-van/ (lam-viec.mp4 = bản 1080×1920 30fps không tiếng,
// giong.wav = giọng đã lọc + chuẩn −16 LUFS, nhac-nen-easy-lemon.wav = "Easy Lemon" Kevin MacLeod CC BY 4.0, chuẩn −16 LUFS).
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { NenPunch, type HieuUngNen } from "../keyword-mix/KeywordMix";
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmMau, type DiemAmMau } from "../keyword-mix/am-mau";
import { NhomThe, PhuDeHoa, TuNhan, barlow, bvp } from "./phong-cach-tran-duc";
import loiNoi from "./loi-noi.json";

export const FPS = 30;
const NGUON = "nguon/goi-dien-tu-van/";
// Đoạn mở (teaser): câu đắt nhất, nguồn 69,85–76,25 s → đầu ra 0–192 frame. Sau đó phát video từ đầu.
const HOOK_TU = 69.85;
const HOOK_DAI = 192;
const THAN_DAI = Math.round(92.75 * FPS);
export const TONG_FRAME = HOOK_DAI + THAN_DAI;
const o = (giayNguon: number) => HOOK_DAI + Math.round(giayNguon * FPS); // giây nguồn (thân bài) → frame đầu ra
const oH = (giayNguon: number) => Math.round((giayNguon - HOOK_TU) * FPS); // giây nguồn (teaser) → frame đầu ra

const MAT: [number, number] = [0.5, 0.43]; // toạ độ mặt trong khung (đo trên khung hình)
const Y_PHU_DE = 1290;
const Y_KEYWORD = 1235;

// ---------- keyword theo lời (giây nguồn) ----------
type Cue =
  | { loai: "nhan"; tu: number; den: number; tren?: string; chinh: string; kieu?: "kem" | "kimloai"; co?: number; am?: string }
  | { loai: "pc"; ma: string; tu: number; den: number; chu: { chinh: string; phu?: string; nho?: string[] }; y: number; am?: string }
  | { loai: "the"; tu: number; den: number; render: (tuF: number) => React.ReactNode; diem: number[] };

const CUE: Cue[] = [
  { loai: "nhan", tu: 1.65, den: 4.5, tren: "Bãi tắm y hệt như bên", chinh: "InterCon", kieu: "kimloai", am: "title.major" },
  { loai: "nhan", tu: 7.0, den: 10.9, tren: "Đi vào khai thác khoảng", chinh: "5 năm" },
  { loai: "nhan", tu: 14.5, den: 18.4, tren: "Đầu tháng 10 vừa", chinh: "Cải tạo\nbãi tắm", co: 112 },
  { loai: "nhan", tu: 23.3, den: 25.15, tren: "Tiêu chuẩn", chinh: "6 sao", kieu: "kimloai", co: 150, am: "title.major" },
  { loai: "nhan", tu: 25.6, den: 28.7, tren: "Sử dụng", chinh: "Chung bãi tắm", co: 104 },
  {
    // Cảnh trám đồ họa BEM (thông tin tra Google: BIM Estates Management — kipland.vn, trang dự án Aria Bay)
    loai: "the", tu: 30.29, den: 40.6, diem: [30.29, 33.38, 35.45, 37.46],
    render: (b) => <TramBem b={b} dai={o(40.6) - b} />,
  },
  { loai: "nhan", tu: 40.66, den: 45.0, tren: "Khách hàng có quyền", chinh: "Quản lý\nvận hành", co: 112 },
  { loai: "nhan", tu: 52.09, den: 57.9, tren: "Mô hình như Cocobay, FLC", chinh: "Condotel", co: 140 },
  { loai: "pc", ma: "PC25", tu: 58.5, den: 65.0, chu: { chinh: "CAM KẾT", phu: "KHÔNG ĂN THUA" }, y: 1150, am: "keyword.slide" },
  { loai: "pc", ma: "PC33", tu: 69.9, den: 76.3, chu: { chinh: "Chủ đầu tư chuyển đổi", nho: ["Cam kết vận hành", "Giao lại cho khách"] }, y: 1130, am: "list.item" },
  {
    loai: "the", tu: 78.36, den: 84.4, diem: [79.67, 81.68, 82.83],
    render: (b) => (
      <NhomThe y={1100} soFrame={o(84.4) - b} hang rong={470}
        tieuDe={{ tu: o(79.67) - b, chu: "Có thể thuê bên thứ 3" }}
        the={[
          { tu: o(81.68) - b, bieuTuong: "📅", nhan: "Một là", chinh: "Theo tháng", mau: "ngoc" },
          { tu: o(82.83) - b, bieuTuong: "🌙", nhan: "Hai là", chinh: "Theo đêm", mau: "dao" },
        ]} />
    ),
  },
  { loai: "nhan", tu: 86.78, den: 89.0, tren: "Đông khách, khai thác", chinh: "Linh hoạt", co: 136 },
  { loai: "nhan", tu: 89.44, den: 92.6, tren: "Hình thức nào cũng", chinh: "Khai thác tốt", co: 116, am: "result.positive" },
];

// Đẩy cận thay cho cắt cảnh (~6 s một lần), xen khung thường
const NHIP: [number, number, number][] = [
  [0, 9.26, 1], [9.26, 14.5, 1.14], [14.5, 19.48, 1], [19.48, 25.18, 1.12], [25.18, 30.29, 1.2], [30.29, 40.66, 1],
  [40.66, 45.14, 1.16], [45.14, 49.12, 1], [49.12, 52.09, 1.1], [52.09, 58.02, 1], [58.02, 65.0, 1.18], [65.0, 69.58, 1],
  [69.58, 76.42, 1.14], [76.42, 78.36, 1.08], [78.36, 84.5, 1], [84.5, 89.02, 1.15], [89.02, 92.75, 1.22],
];
const HIEU_UNG: HieuUngNen[] = [
  { tu: 0, den: HOOK_DAI, zoom: 1.2, mat: MAT, dich: [0.5, 0.42], toi: 0.12 },
  ...NHIP.filter(([, , z]) => z > 1).map(([a, b, z]) => ({ tu: o(a), den: o(b), zoom: z, mat: MAT, dich: [0.5, 0.4] as [number, number] })),
];

// Cảnh trám (B-roll) — đoạn cắt sẵn 9:16 30fps ở public/nguon/goi-dien-tu-van/broll/ từ video TikTok người dùng chọn.
// Giữ giọng nói, chỉ thay hình; ghi nguồn nhỏ ở góc trên.
const BROLL: { file: string; tu: number; den: number; nguon: string }[] = [
  { file: "b1-intercon.mp4", tu: 1.65, den: 4.5, nguon: "@hal0ngchill" },
  { file: "b2-intercon-bai.mp4", tu: 8.94, den: 11.0, nguon: "@hal0ngchill" },
  { file: "b3-cai-tao.mp4", tu: 14.5, den: 18.46, nguon: "@xuantruongbdshalong" },
  { file: "b4-sailing.mp4", tu: 18.46, den: 25.15, nguon: "@minhtruong_master_realty" },
  { file: "b5-bai-chung.mp4", tu: 25.6, den: 28.7, nguon: "@xuantruongbdshalong" },
];
const CanhTram: React.FC<{ file: string; nguon: string; dai: number }> = ({ file, nguon, dai }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dai], [1, 1.06], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(z) }}>
        <Video src={staticFile(NGUON + "broll/" + file)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 170, right: 40, fontFamily: "sans-serif", fontSize: 26, color: "rgba(255,255,255,0.85)", textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}>Video: TikTok {nguon}</div>
    </AbsoluteFill>
  );
};

const TramBem: React.FC<{ b: number; dai: number }> = ({ b, dai }) => {
  const f = useCurrentFrame();
  const mo = interpolate(f, [0, 8, dai - 6, dai], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bem = o(33.38) - b;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backdropFilter: "blur(22px)", backgroundColor: "rgba(6,10,16,0.45)", opacity: mo }} />
      <Sequence from={0} durationInFrames={dai} layout="none">
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", opacity: interpolate(f, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * mo, fontFamily: barlow, fontStyle: "italic", fontWeight: 600, fontSize: 50, color: "#FFFFFF", textTransform: "uppercase", letterSpacing: 1, textShadow: "0 2px 6px rgba(0,0,0,0.8)" }}>Đơn vị quản lý của chủ đầu tư</div>
      </Sequence>
      <Sequence from={bem} durationInFrames={dai - bem} layout="none">
        <TuNhan y={310} soFrame={dai - bem} chinh="BEM" kieu="kimloai" co={210} />
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: bvp, fontWeight: 700, fontSize: 46, color: "#DDF6FF", opacity: interpolate(f - bem, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * mo, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>BIM Estates Management</div>
      </Sequence>
      <NhomThe y={880} soFrame={dai} rong={780} the={[
        { tu: o(35.45) - b, bieuTuong: "🏢", nhan: "Quản lý hạng mục của tòa nhà", chinh: "Tiện ích chung", mau: "ngoc" },
        { tu: o(37.46) - b, bieuTuong: "🔑", nhan: "Căn hộ của mình", chinh: "Giao lại cho khách", mau: "dao" },
      ]} />
      <div style={{ position: "absolute", top: 1610, left: 0, right: 0, textAlign: "center", fontFamily: "sans-serif", fontSize: 26, color: "rgba(255,255,255,0.75)", opacity: mo }}>Nguồn: thông tin dự án Aria Bay (kipland.vn)</div>
    </AbsoluteFill>
  );
};

type Cum = { chu: string; tu: number; den: number };
const PHU_DE = (loiNoi as { phuDe: Cum[] }).phuDe;
const NHAN_PHU_DE = ["InterCon", "À", "La", "Carte", "5", "10", "6", "sao", "Sailing", "Club", "BEM", "condotel", "Cocobay", "FLC", "3", "tháng", "đêm"];

// ẩn phụ đề khi keyword/thẻ đang hiện (khung keyword đã có dòng nhỏ riêng, giống kênh mẫu)
const dangCoKeyword = (s: number) => CUE.some((c) => s >= c.tu && s < c.den);

const LopTren: React.FC = () => {
  // dải tối trên (đèn trần sáng) và dưới (nút TikTok) để chữ đọc rõ
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 520, background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 900, background: "linear-gradient(0deg, rgba(0,0,0,0.55), rgba(0,0,0,0))" }} />
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const ra = interpolate(f, [HOOK_DAI - 6, HOOK_DAI], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: ra }}>
      <TuNhan y={250} soFrame={HOOK_DAI} tren="Chủ đầu tư" chinh={"Không cam kết\nvận hành nữa"} co={104} />
    </AbsoluteFill>
  );
};

export const GoiDienTuVan: React.FC = () => {
  // âm lấy từ bộ sfx-mau (video mẫu người dùng gửi); đỉnh âm trùng đúng frame chữ/cảnh chạm
  const diemAm: DiemAmMau[] = [
    { tai: 2, suKien: "hook.open" },
    { tai: HOOK_DAI - 3, suKien: "transition.section" },
    ...BROLL.map((b): DiemAmMau => ({ tai: o(b.tu) - 2, suKien: "broll.cut", them: -4 })),
    ...CUE.flatMap((c): DiemAmMau[] =>
      c.loai === "the"
        ? c.diem.map((d) => ({ tai: o(d) + 3, suKien: "ui.panel" }))
        : [{ tai: o(c.tu) + 3, suKien: c.am ?? "keyword.pop" }],
    ),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <NenPunch hieuUng={HIEU_UNG}>
        <Sequence durationInFrames={HOOK_DAI} name="Teaser (câu đắt nhất)">
          <Video src={staticFile(NGUON + "lam-viec.mp4")} trimBefore={Math.round(HOOK_TU * FPS)} muted />
        </Sequence>
        <Sequence from={HOOK_DAI} durationInFrames={THAN_DAI} name="Thân bài">
          <Video src={staticFile(NGUON + "lam-viec.mp4")} muted />
        </Sequence>
      </NenPunch>
      {BROLL.map((c, i) => (
        <Sequence key={`b${i}`} from={o(c.tu)} durationInFrames={o(c.den) - o(c.tu)} name={`Trám ${c.file}`}>
          <CanhTram file={c.file} nguon={c.nguon} dai={o(c.den) - o(c.tu)} />
        </Sequence>
      ))}
      <LopTren />

      {/* Chữ đoạn teaser */}
      <Sequence durationInFrames={HOOK_DAI} name="Tiêu đề hook">
        <Hook />
      </Sequence>
      {PHU_DE.filter((p) => p.den > HOOK_TU && p.tu < HOOK_TU + HOOK_DAI / FPS).map((p, i) => {
        const tu = Math.max(0, oH(p.tu));
        const den = Math.min(HOOK_DAI, oH(p.den));
        return den > tu ? (
          <Sequence key={`h${i}`} from={tu} durationInFrames={den - tu} name={`PĐ hook ${p.chu}`}>
            <PhuDeHoa chu={p.tu < HOOK_TU ? p.chu.replace(/^Thì là /, "") : p.chu} y={Y_PHU_DE} nhan={NHAN_PHU_DE} />
          </Sequence>
        ) : null;
      })}

      {/* Phụ đề thân bài */}
      {PHU_DE.filter((p) => !dangCoKeyword((p.tu + p.den) / 2)).map((p, i) => (
        <Sequence key={`p${i}`} from={o(p.tu)} durationInFrames={Math.max(1, o(p.den) - o(p.tu))} name={`PĐ ${p.chu}`}>
          <PhuDeHoa chu={p.chu} y={Y_PHU_DE} nhan={NHAN_PHU_DE} />
        </Sequence>
      ))}

      {/* Keyword, thẻ, PC */}
      {CUE.map((c, i) => {
        const tu = o(c.tu);
        const dai = o(c.den) - tu;
        if (c.loai === "nhan")
          return (
            <Sequence key={`k${i}`} from={tu} durationInFrames={dai} name={`Keyword ${c.chinh}`}>
              <TuNhan tren={c.tren} chinh={c.chinh} kieu={c.kieu} co={c.co} soFrame={dai} y={Y_KEYWORD} />
            </Sequence>
          );
        if (c.loai === "pc") {
          const P = layPhongCach(c.ma).C;
          return (
            <Sequence key={`k${i}`} from={tu} durationInFrames={dai} name={`${c.ma} ${c.chu.chinh}`}>
              <P chu={c.chu} soFrame={dai} y={c.y} />
            </Sequence>
          );
        }
        return (
          <Sequence key={`k${i}`} from={tu} durationInFrames={dai} name="Thẻ kính">
            {c.render(tu)}
          </Sequence>
        );
      })}

      {/* Âm thanh: giọng (teaser + thân), nhạc nền thấp hơn giọng ~13 dB, SFX */}
      <Sequence durationInFrames={HOOK_DAI} name="Giọng teaser">
        <Audio src={staticFile(NGUON + "giong.wav")} trimBefore={Math.round(HOOK_TU * FPS)}
          volume={(f) => interpolate(f, [0, 3, HOOK_DAI - 4, HOOK_DAI], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </Sequence>
      <Sequence from={HOOK_DAI} durationInFrames={THAN_DAI} name="Giọng">
        <Audio src={staticFile(NGUON + "giong.wav")} volume={(f) => interpolate(f, [0, 3], [0, 1], { extrapolateRight: "clamp" })} />
      </Sequence>
      {/* Nhạc nền: "Easy Lemon" – Kevin MacLeod (incompetech.com), CC BY 4.0 → ghi credit ở caption khi đăng */}
      <Audio src={staticFile(NGUON + "nhac-nen-easy-lemon.wav")}
        volume={(f) => 10 ** (-11 / 20) * interpolate(f, [0, 20, TONG_FRAME - 45, TONG_FRAME], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <AmMau diem={diemAm} fps={FPS} amLuongDb={-3} />
    </AbsoluteFill>
  );
};
