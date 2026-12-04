import { z } from "zod";
import rawTemplates from "./catalog/templates-100.json";
import rawTypography from "./catalog/typography-30.json";
import rawPairings from "./catalog/pairings-20.json";
import type { SfxEvent } from "../sfx/ke-hoach";

// Bộ đăng ký Keyword-Popup-100: K001–K100 (preset), T01–T30 (kiểu chữ), P01–P20 (cách phối).
// Catalog gốc giữ nguyên trong ./catalog; mọi hiệu chỉnh nằm ở VA_PHOI bên dưới, có ghi lý do.

const Layer = z.object({
  role: z.string().min(1),
  text: z.string(),
  x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive(),
  fontSize: z.number().positive(),
  styleId: z.string(),
  delayMs: z.number().nonnegative(),
  entranceMs: z.number().positive(),
  motion: z.enum(["fade", "rise", "slide-left", "slide-right", "pop", "wipe-left", "underline", "blur", "clip-up", "tilt"]),
  align: z.enum(["left", "center", "right"]),
  decoration: z.string().nullable(),
  fontFamily: z.string().optional(),
  outline: z.boolean().optional(),
  treatment: z.string().optional(),
});
const Preset = z.object({
  id: z.string().regex(/^[KP]\d{3}$|^P\d{2}$/),
  name: z.string(),
  group: z.string(),
  groupName: z.string(),
  styleId: z.string(),
  designWidth: z.literal(900),
  designHeight: z.literal(900),
  durationMs: z.number().positive(),
  exitMs: z.number().positive(),
  layers: z.array(Layer).min(1),
  decoration: z.string(),
  useCase: z.string(),
  readingOrder: z.array(z.string()),
  motionIntent: z.string(),
  sound: z.object({ family: z.enum(["pop", "whoosh", "click", "paper", "none"]), visualAccentMs: z.number(), resolvedSoundId: z.null() }).passthrough(),
});
const Style = z.object({
  id: z.string().regex(/^T\d{2}$/),
  name: z.string(),
  fontFamily: z.enum(["Be Vietnam Pro", "Lora", "Roboto Slab", "Source Code Pro"]),
  weight: z.number(),
  color: z.string(), accent: z.string(), background: z.string(),
  treatment: z.enum(["plain", "highlight", "underline", "gradient", "square", "italic", "border", "outline", "outline-accent", "shadow", "depth", "glow"]),
  lineHeight: z.number(),
  trackingEm: z.number(),
});

export type KLayer = z.infer<typeof Layer> & { fontWeight?: number; vaiTro?: "chinh" | "phu" };
export type KStyle = z.infer<typeof Style>;
export type KPreset = Omit<z.infer<typeof Preset>, "layers"> & {
  layers: KLayer[];
  accentMs: number; // mốc hình đạt điểm nhấn, TÍNH LẠI từ lớp chính (catalog ghi cứng 460 cho mọi mẫu)
  vaPhoi?: string; // lý do đã hoàn thiện cấu trúc so với catalog gốc
};

// ---------- hoàn thiện cấu trúc một số cách phối (catalog gốc không đổi) ----------
const VA_PHOI: Record<string, { lyDo: string; sua: (p: KPreset) => void }> = {
  P02: {
    lyDo: "Kiểu T21 đặt mọi lớp weight 400 → tiêu đề không đậm. Tiêu đề lên 900, nhãn/giải thích giữ 400 (Be Vietnam Pro trong gói không có weight < 400).",
    sua: (p) => { lop(p, "headline").fontWeight = 900; },
  },
  P06: {
    lyDo: "Đơn vị là một phần của cụm số — cho đậm và màu nhấn như số, vẫn là lớp riêng để chỉnh độc lập. Số căn phải, đơn vị căn trái để hai phần đứng sát nhau (căn giữa từng hộp làm chúng tách xa trên khung dọc).",
    sua: (p) => {
      const u = lop(p, "unit");
      u.vaiTro = "chinh";
      u.align = "left";
      lop(p, "headline").align = "right";
    },
  },
  P08: {
    lyDo: "Chữ viền ở dòng nhãn 25 px khó đọc. Nâng dòng viền lên 50 px để thành cặp viền–đặc có phân cấp rõ.",
    sua: (p) => { const e = lop(p, "eyebrow"); e.fontSize = 50; e.y = 225; e.height = 100; e.fontWeight = 900; },
  },
  P09: {
    lyDo: "Hai vế so sánh đang là eyebrow + headline → vế trái mảnh và nhạt. Đổi thành option-a / option-b cùng cấp.",
    sua: (p) => { lop(p, "eyebrow").role = "option-a"; lop(p, "headline").role = "option-b"; p.readingOrder = ["option-a", "option-b", "support"]; },
  },
  P13: {
    lyDo: "Số chương là điểm nhận diện — cho đậm và màu nhấn.",
    sua: (p) => { lop(p, "chapter-number").vaiTro = "chinh"; },
  },
};
const lop = (p: KPreset, role: string) => {
  const l = p.layers.find((x) => x.role === role);
  if (!l) throw new Error(`Vá ${p.id}: không có role ${role}`);
  return l;
};

export const VAI_CHINH = new Set(["headline", "option-a", "option-b", "step-1", "step-2", "step-3"]);

// Mốc hình đạt điểm nhấn: lớp chính đầu tiên theo thứ tự đọc, lúc chuyển động đạt ~95% (ease-out bậc 3 → p ≈ 0,63)
const tinhAccent = (p: KPreset) => {
  const chinh = p.readingOrder.map((r) => p.layers.find((l) => l.role === r)).find((l) => l && (VAI_CHINH.has(l.role) || l.vaiTro === "chinh")) ?? p.layers[0];
  return Math.round(chinh.delayMs + 0.63 * chinh.entranceMs);
};

const chuanHoa = (raw: z.infer<typeof Preset>): KPreset => {
  const p: KPreset = { ...raw, layers: raw.layers.map((l) => ({ ...l })), accentMs: 0 };
  const va = VA_PHOI[p.id];
  if (va) { va.sua(p); p.vaPhoi = va.lyDo; }
  p.accentMs = tinhAccent(p);
  return p;
};

export const kieuChu: KStyle[] = z.array(Style).length(30).parse(rawTypography);
const mau: KPreset[] = z.array(Preset).length(100).parse(rawTemplates).map(chuanHoa);
const phoi: KPreset[] = z.array(Preset).length(20).parse(rawPairings).map(chuanHoa);
export const tatCaPreset: KPreset[] = [...mau, ...phoi];

// ---------- kiểm tra tham chiếu ----------
{
  const idStyle = new Set(kieuChu.map((s) => s.id));
  if (idStyle.size !== 30) throw new Error("Keyword kit: trùng id kiểu chữ");
  const ids = new Set<string>();
  for (const p of tatCaPreset) {
    if (ids.has(p.id)) throw new Error(`Keyword kit: trùng id ${p.id}`);
    ids.add(p.id);
    if (!idStyle.has(p.styleId)) throw new Error(`${p.id}: kiểu chữ ${p.styleId} không tồn tại`);
    for (const l of p.layers) if (!idStyle.has(l.styleId)) throw new Error(`${p.id}/${l.role}: kiểu chữ ${l.styleId} không tồn tại`);
    const roles = p.layers.map((l) => l.role);
    if (new Set(roles).size !== roles.length) throw new Error(`${p.id}: role trùng`);
    for (const r of p.readingOrder) if (!roles.includes(r)) throw new Error(`${p.id}: readingOrder có role lạ ${r}`);
  }
  for (let i = 1; i <= 100; i++) if (!ids.has(`K${String(i).padStart(3, "0")}`)) throw new Error(`Thiếu K${i}`);
  for (let i = 1; i <= 20; i++) if (!ids.has(`P${String(i).padStart(2, "0")}`)) throw new Error(`Thiếu P${i}`);
}

export const layPreset = (id: string) => {
  const p = tatCaPreset.find((x) => x.id === id);
  if (!p) throw new Error(`Không có preset ${id}. Có: K001–K100, P01–P20.`);
  return p;
};
export const layKieuChu = (id: string) => {
  const s = kieuChu.find((x) => x.id === id);
  if (!s) throw new Error(`Không có kiểu chữ ${id}. Có: T01–T30.`);
  return s;
};
export const rolesCua = (id: string) => layPreset(id).layers.map((l) => l.role);

// sound.family của catalog chỉ là gợi ý → đổi sang sự kiện của hệ SFX (src/sfx). "paper" chỉ dùng khi cảnh có tài liệu thật:
// mặc định im lặng, bật bằng coTaiLieu=true.
export const suKienAm = (p: KPreset, coTaiLieu = false): SfxEvent | null => {
  switch (p.sound.family) {
    case "pop": return "keyword.pop";
    case "whoosh": return "keyword.slide";
    case "click": return "list.item";
    case "paper": return coTaiLieu ? "document.reveal" : null;
    default: return null;
  }
};

export const thongKeKeyword = { preset: mau.length, phoi: phoi.length, kieuChu: kieuChu.length, daVa: Object.keys(VA_PHOI) };
