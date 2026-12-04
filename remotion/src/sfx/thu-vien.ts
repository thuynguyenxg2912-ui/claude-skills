import { z } from "zod";
import raw40 from "../../public/audio/sfx/sfx-catalog.json";
import raw60 from "../../public/audio/sfx-external/sfx-catalog-external.json";
import hieuChinh60 from "../../public/audio/sfx-external/sfx-hieu-chinh.json";
import type { SfxCategory, SfxSound } from "./ke-hoach";

// Đọc và kiểm tra HAI kho âm lúc chạy, chuẩn hoá về một kiểu chung.
// - Bộ 40: public/audio/sfx/sfx-catalog.json
// - Bộ 60 ngoài: public/audio/sfx-external/sfx-catalog-external.json (catalog gốc của gói, không sửa)
//   + sfx-hieu-chinh.json (điểm nhấn đo lại, gain cân lại, vai trò, âm trùng) — sinh bởi scripts/sfx/hieu-chinh-ngoai.py
// Đường dẫn file tính từ public/ → truyền thẳng vào staticFile(), không thêm "public/".

const Chung = {
  id: z.string().min(1),
  displayName: z.string(),
  file: z.string().nullable(),
  status: z.enum(["ready", "missing"]),
  description: z.string(),
  durationMs: z.number().nonnegative(),
  sampleRate: z.number().int(),
  channels: z.number().int(),
  syncPointMs: z.number().nonnegative(),
  defaultGainDb: z.number(),
  minGapMs: z.number().nonnegative(),
  sourceType: z.string(),
  sourcePage: z.string().nullable(),
  creator: z.string().nullable(),
  licenseName: z.string(),
  licenseUrl: z.string().nullable(),
  attributionRequired: z.boolean(),
  attributionText: z.string().nullable(),
  processingNotes: z.string(),
  verificationStatus: z.string(),
};
const Am40 = z.object({
  ...Chung,
  category: z.enum(["pop", "click", "whoosh", "impact", "chime", "riser", "paper", "utility"]),
  tags: z.array(z.string()),
  suggestedUses: z.array(z.string()),
  avoidUses: z.array(z.string()),
  commercialUseStatus: z.string(),
  sourceFileHash: z.string().nullable(),
});
const Am60 = z.object({
  ...Chung,
  category: z.enum(["impact", "interface", "swishes", "books", "musicui", "kalimba"]),
  sourcePack: z.string(),
  originalFilename: z.string(),
  originalSha256: z.string(),
  pcmSha256: z.string(),
});
const HieuChinh = z.object({
  syncPointMs: z.number().nonnegative(),
  syncPointMethod: z.string(),
  syncPointStatus: z.string(),
  gainDb: z.number(),
  packDefaultGainDb: z.number(),
  roles: z.array(z.string()),
  autoSelect: z.boolean(),
  duplicateOf: z.string().nullable(),
  trueStereo: z.boolean(),
  note: z.string(),
});

export type SfxEntry = SfxSound & {
  displayName: string;
  description: string;
  packCategory: string;
  licenseName: string;
  licenseUrl: string | null;
  creator: string | null;
  sourcePage: string | null;
  attributionText: string | null;
  syncPointStatus: string;
  note: string;
};

const NHOM_60: Record<z.infer<typeof Am60>["category"], SfxCategory> = {
  impact: "impact", interface: "click", swishes: "whoosh", books: "paper", musicui: "chime", kalimba: "chime",
};

const bo40: SfxEntry[] = z.object({ sounds: z.array(Am40) }).parse(raw40).sounds.map((s) => ({
  ...s, pack: "sfx-40", packCategory: s.category, roles: [], autoSelect: true, duplicateOf: null,
  syncPointStatus: "measured from waveform; not listened", note: s.avoidUses.length ? `Tránh: ${s.avoidUses.join("; ")}` : "",
}));

const hc = z.object({ sounds: z.record(z.string(), HieuChinh) }).parse(hieuChinh60).sounds;
const bo60: SfxEntry[] = z.object({ schemaVersion: z.any(), sounds: z.array(Am60) }).parse(raw60).sounds.map((s) => {
  const h = hc[s.id];
  if (!h) throw new Error(`SFX ${s.id}: thiếu dòng hiệu chỉnh — chạy scripts/sfx/hieu-chinh-ngoai.py`);
  return {
    ...s,
    category: s.id.includes("footstep") ? "footstep" : NHOM_60[s.category],
    packCategory: s.category,
    pack: "sfx-external-60",
    syncPointMs: h.syncPointMs, // đo lại; bản ước lượng của gói giữ trong sfx-catalog-external.json
    defaultGainDb: h.gainDb, // cân cùng thang với bộ 40; mức gốc của gói ở h.packDefaultGainDb
    commercialUseStatus: s.licenseName.startsWith("CC0") ? "allowed-verified" : "unverified",
    roles: h.roles, autoSelect: h.autoSelect, duplicateOf: h.duplicateOf,
    syncPointStatus: h.syncPointStatus, note: h.note,
  };
});

// Kiểm tra gộp: không trùng id, file nằm đúng kho, âm ready phải có file
const tatCa = [...bo40, ...bo60];
const daThay = new Set<string>();
for (const s of tatCa) {
  if (daThay.has(s.id)) throw new Error(`SFX trùng id giữa hai kho: ${s.id}`);
  daThay.add(s.id);
  if (s.status === "ready" && !s.file) throw new Error(`SFX ${s.id}: ready nhưng không có file`);
  if (s.file && (s.file.startsWith("public/") || s.file.startsWith("/"))) throw new Error(`SFX ${s.id}: đường dẫn phải tính từ public/ (${s.file})`);
  const dungKho = s.pack === "sfx-40" ? "audio/sfx/" : "audio/sfx-external/";
  if (s.file && !s.file.startsWith(dungKho)) throw new Error(`SFX ${s.id}: file nằm sai kho (${s.file})`);
  if (s.duplicateOf && !daThay.has(s.duplicateOf) && !bo40.some((x) => x.id === s.duplicateOf)) throw new Error(`SFX ${s.id}: duplicateOf trỏ tới id không có`);
}

export const catalog = tatCa;
export const thuVienSfx: SfxSound[] = tatCa;
export const timAm = (id: string) => tatCa.find((s) => s.id === id);
export const thongKeSfx = {
  bo40: bo40.length,
  bo60: bo60.length,
  tongFile: tatCa.length,
  trungGiuaHaiKho: bo60.filter((s) => s.duplicateOf).length,
  amKhacNhau: tatCa.length - bo60.filter((s) => s.duplicateOf).length,
  ready: tatCa.filter((s) => s.status === "ready").length,
};
