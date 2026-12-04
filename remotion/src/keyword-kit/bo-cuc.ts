import { measureText } from "@remotion/layout-utils";
import type { KLayer, KPreset, KStyle } from "./dang-ky";
import { hoFont, weightThat } from "./font";
import { laChinh, type HopLop } from "./dong-co";

// Bố cục theo khung thật (9:16, 16:9, 1:1). Mẫu gốc vẽ trên vùng 900×900; ở đây:
//  1. quy đổi theo tỷ lệ khung (không dùng một hệ số chung cho mọi tỷ lệ)
//  2. nâng cỡ chữ lên ngưỡng đọc được theo vai trò + tỷ lệ (chữ phụ 25 px của mẫu quá nhỏ trên video dọc)
//  3. đo chữ thật (measureText, font đã tải) để xuống dòng theo độ rộng hộp; tôn trọng "\n" có sẵn
//  4. dàn lại theo hàng: lớp nào cao lên thì đẩy các hàng dưới xuống — không để chồng lớp
//  5. nếu tổng chiều cao vượt khung an toàn: giảm cỡ từng bước nhưng không dưới ngưỡng đọc; còn vượt thì đánh dấu `tran`

export type TyLe = "doc" | "ngang" | "vuong";
export const tyLeCua = (w: number, h: number): TyLe => (h / w > 1.2 ? "doc" : w / h > 1.2 ? "ngang" : "vuong");

// Ngưỡng cỡ chữ tối thiểu (px) khi cạnh ngắn = 1080; tỉ lệ theo cạnh ngắn thực tế
const TOI_THIEU: Record<TyLe, { chinh: number; nhan: number; phu: number; dau: number }> = {
  doc: { chinh: 80, nhan: 34, phu: 40, dau: 60 },
  ngang: { chinh: 64, nhan: 28, phu: 32, dau: 48 },
  vuong: { chinh: 64, nhan: 30, phu: 34, dau: 50 },
};
const nguong = (l: KLayer, tl: TyLe, ngan: number) => {
  const m = TOI_THIEU[tl];
  const k = ngan / 1080;
  if (laChinh(l)) return (VAI_DAU.has(l.role) ? m.dau : VAI_CAP.test(l.role) ? m.chinh * 0.7 : m.chinh) * k;
  if (l.role === "eyebrow") return m.nhan * k;
  return m.phu * k;
};
const VAI_DAU = new Set(["unit", "chapter-number"]);
const VAI_CAP = /^(option-|step-)/; // cột so sánh, từng bước: nhiều khối cùng hàng/cùng cột → ngưỡng thấp hơn tiêu đề đơn

export type NeoBoCuc = "giua" | "tren" | "duoi";
export type KetQuaBoCuc = {
  hop: Record<string, HopLop>;
  soDong: Record<string, number>;
  chuNgat: Record<string, string>; // chữ đã chèn ngắt dòng cân bằng — dùng để hiển thị
  doiX: (x: number) => number;
  doiY: (y: number) => number;
  ti: number;
  tran: boolean;
  khung: { x: number; y: number; w: number; h: number }; // bao toàn cụm chữ (để vẽ nền đỡ chữ)
};

type KieuDo = { fontFamily: string; fontSize: number; fontWeight: number; letterSpacing: string; nghieng: boolean };
const rongChu = (s: string, kieu: KieuDo) =>
  measureText({
    text: s, fontFamily: kieu.fontFamily, fontSize: kieu.fontSize, fontWeight: kieu.fontWeight,
    letterSpacing: kieu.letterSpacing, validateFontIsLoaded: true,
    additionalStyles: kieu.nghieng ? { fontStyle: "italic" } : undefined,
  }).width;
const thamLam = (tu: string[], kieu: KieuDo, rong: number) => {
  const dong: string[] = [];
  let cur = "";
  for (const w of tu) {
    const thu = cur ? `${cur} ${w}` : w;
    if (cur && rongChu(thu, kieu) > rong) {
      dong.push(cur);
      cur = w;
    } else cur = thu;
  }
  dong.push(cur);
  return dong;
};
// Ngắt dòng cân bằng, tự tính (không dựa vào text-wrap của trình duyệt — nó bỏ qua đoạn có "\n" ép):
// giữ số dòng như ngắt tham lam, thu hẹp bề rộng tới mức nhỏ nhất vẫn cùng số dòng → dòng dài gần bằng nhau, không mồ côi.
const ngatDong = (text: string, kieu: KieuDo, rong: number) => {
  const ra: string[] = [];
  for (const doan of text.split("\n")) {
    const tu = doan.split(/\s+/).filter(Boolean);
    if (!tu.length) {
      ra.push("");
      continue;
    }
    const goc = thamLam(tu, kieu, rong);
    if (goc.length === 1) {
      ra.push(goc[0]);
      continue;
    }
    let lo = rong * 0.4;
    let hi = rong;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (thamLam(tu, kieu, mid).length <= goc.length) hi = mid;
      else lo = mid;
    }
    ra.push(...thamLam(tu, kieu, hi));
  }
  return ra;
};

export const tinhBoCuc = (
  p: KPreset, kieu: (l: KLayer) => KStyle, chu: (l: KLayer) => string, W: number, H: number,
  opts: { neo?: NeoBoCuc; lechX?: number; lechY?: number } = {},
): KetQuaBoCuc => {
  const tl = tyLeCua(W, H);
  const ngan = Math.min(W, H);
  // hệ số quy đổi vùng thiết kế theo tỷ lệ khung
  const ti = tl === "doc" ? (W * 0.88) / 900 : tl === "ngang" ? Math.min(W * 0.7, H * 0.86) / 900 : (ngan * 0.88) / 900;
  // Chiều ngang: khung dọc giãn vùng nội dung thiết kế (x 95→805, rộng 710) ra 88% bề ngang,
  // dùng CHUNG cho mọi lớp và trang trí — cột so sánh, số + đơn vị, trái/phải đều rộng ra cùng tỷ lệ.
  const sx = tl === "doc" ? (W * 0.88) / 710 : ti;
  const doiXGoc = (x: number) => W / 2 + (x - 450) * sx;
  const doDoc = (s: KStyle) => s.lineHeight;

  // gom lớp thành hàng: các lớp có khoảng y chồng nhau trên thiết kế là cùng một hàng (so sánh, số + đơn vị, trái/phải)
  const lopSapXep = [...p.layers].sort((a, b) => a.y - b.y);
  const hang: { lop: KLayer[]; y0: number; y1: number }[] = [];
  for (const l of lopSapXep) {
    // cùng hàng = chồng theo chiều dọc VÀ nằm cạnh nhau theo chiều ngang (không chồng x) — tránh gộp nhầm
    // hai lớp xếp trên–dưới mà hộp thiết kế hơi lấn nhau (K071 tiêu đề/giải thích)
    const h = hang.find(
      (r) => l.y < r.y1 - 10 && l.y + l.height > r.y0 + 10 && r.lop.every((o) => l.x >= o.x + o.width - 10 || l.x + l.width <= o.x + 10),
    );
    if (h) { h.lop.push(l); h.y0 = Math.min(h.y0, l.y); h.y1 = Math.max(h.y1, l.y + l.height); }
    else hang.push({ lop: [l], y0: l.y, y1: l.y + l.height });
  }
  hang.sort((a, b) => a.y0 - b.y0);

  const doLop = (giam: number) => {
    const hop: Record<string, HopLop> = {};
    const soDong: Record<string, number> = {};
    const chuNgat: Record<string, string> = {};
    for (const l of p.layers) {
      const s = kieu(l);
      const chinh = laChinh(l);
      const fam = l.fontFamily ?? (chinh ? s.fontFamily : "Be Vietnam Pro");
      const nghieng = chinh && (l.treatment ?? s.treatment) === "italic";
      const fw = weightThat(fam, l.fontWeight ?? (chinh ? s.weight : 400), nghieng);
      const toiThieu = nguong(l, tl, ngan);
      let fs = Math.max(toiThieu, l.fontSize * ti * giam);
      const rong = l.width * sx;
      const x = doiXGoc(l.x);
      const doLai = () =>
        ngatDong(chu(l), {
          fontFamily: hoFont(fam), fontSize: fs, fontWeight: fw,
          letterSpacing: `${(chinh ? s.trackingEm : 0.025) * fs}px`, nghieng,
        }, rong - 2 * fs * 0.2);
      let dong = doLai();
      // tiêu đề/vế so sánh quá 3 dòng (limits.maxHeadlineLines): giảm cỡ RIÊNG lớp này, không dưới 85% ngưỡng đọc
      while (chinh && dong.length > 3 && fs * 0.94 >= toiThieu * 0.85) {
        fs *= 0.94;
        dong = doLai();
      }
      const n = dong.length;
      chuNgat[l.role] = dong.join("\n");
      const hCan = n * fs * doDoc(s) + fs * 0.24;
      hop[l.role] = { x, y: 0, w: rong, h: Math.max(l.height * ti * Math.min(1, giam), hCan), fontSize: fs };
      soDong[l.role] = n;
    }
    // dàn hàng
    let day = 0;
    const moc: { y0: number; moi: number; h0: number; hMoi: number }[] = [];
    for (let i = 0; i < hang.length; i++) {
      const r = hang[i];
      const khoangGoc = i === 0 ? 0 : Math.max(0, r.y0 - hang[i - 1].y1);
      const top = i === 0 ? r.y0 * ti : Math.max(r.y0 * ti, day + Math.max(khoangGoc * ti, ngan * 0.012));
      let cao = 0;
      for (const l of r.lop) {
        const lech = (l.y - r.y0) * ti;
        hop[l.role].y = top + lech;
        cao = Math.max(cao, lech + hop[l.role].h);
      }
      moc.push({ y0: r.y0, moi: top, h0: r.y1 - r.y0, hMoi: cao });
      day = top + cao;
    }
    const tren = Math.min(...Object.values(hop).map((b) => b.y));
    return { hop, soDong, chuNgat, moc, tongCao: day - tren, tren };
  };

  // giảm cỡ từng bước nếu vượt vùng an toàn (không dưới ngưỡng đọc)
  const gioiHan = H * (tl === "doc" ? 0.62 : 0.86);
  let giam = 1;
  let kq = doLop(giam);
  while (kq.tongCao > gioiHan && giam > 0.6) { giam -= 0.05; kq = doLop(giam); }
  const tran = kq.tongCao > gioiHan;

  // căn cả cụm theo neo
  const neo = opts.neo ?? "giua";
  const dichY =
    (neo === "tren" ? H * 0.1 : neo === "duoi" ? H * (tl === "doc" ? 0.8 : 0.9) - kq.tongCao : (H - kq.tongCao) / 2) - kq.tren + (opts.lechY ?? 0);
  const dichX = opts.lechX ?? 0;
  for (const b of Object.values(kq.hop)) { b.y += dichY; b.x += dichX; }
  const doiY = (y: number) => {
    // ánh xạ y thiết kế → y thật theo hàng đã dàn (dùng cho trang trí)
    const m = [...kq.moc].reverse().find((x) => y >= x.y0) ?? kq.moc[0];
    const trong = y - m.y0;
    // trang trí ở 15% cuối của hàng hoặc dưới hàng (gạch chân, footer) → bám mép dưới MỚI của hàng
    if (trong > m.h0 * 0.85) return m.moi + m.hMoi + Math.max(0, trong - m.h0) * ti + ngan * 0.008 + dichY;
    const k = m.h0 > 0 ? m.hMoi / (m.h0 * ti) : 1;
    return m.moi + trong * ti * k + dichY;
  };
  const cac = Object.values(kq.hop);
  const kx = Math.min(...cac.map((b) => b.x));
  const ky = Math.min(...cac.map((b) => b.y));
  return {
    hop: kq.hop, soDong: kq.soDong, chuNgat: kq.chuNgat, ti: sx, tran,
    doiX: (x: number) => doiXGoc(x) + dichX,
    doiY,
    khung: { x: kx, y: ky, w: Math.max(...cac.map((b) => b.x + b.w)) - kx, h: Math.max(...cac.map((b) => b.y + b.h)) - ky },
  };
};
