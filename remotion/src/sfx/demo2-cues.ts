// Mốc hình + cue âm của KeywordSfxDemo2 (kho gộp 40 + 60) — dùng chung cho video và script soát kế hoạch.
// Mỗi mốc là frame hình ĐẠT điểm nhấn (chữ tới chỗ / bật đủ cỡ), không phải frame bắt đầu hiện.
import type { SfxCue } from "./ke-hoach";

export const DEMO2_FPS = 30;
export const DEMO2_FRAMES = 24 * DEMO2_FPS;
export const TRUOT = 9; // chữ trượt 9 frame thì tới chỗ
export const BAT = 6; // chữ bật tới cỡ đầy đủ sau ~6 frame

export const moc2 = {
  tieuDe: 12, // "CHỌN NGHỀ" trượt vào
  kw1: 75, // ĐAM MÊ
  kw2: 105, // NĂNG LỰC
  kw3: 135, // CƠ HỘI
  buoc1: 225, // danh sách 3 bước
  buoc2: 262,
  buoc3: 299,
  chuyen: 375, // chuyển cảnh
  hoSo: 400, // thẻ hồ sơ trượt vào + lật trang
  ketQua: 520, // kết luận tích cực
  cta: 610,
};

const ms = (f: number) => (f / DEMO2_FPS) * 1000;
export const cues2: SfxCue[] = [
  { id: "tieu-de", event: "keyword.slide", soundId: "ext-swishes-swish-4", atMs: ms(moc2.tieuDe + TRUOT), priority: 3, ref: "CHỌN NGHỀ trượt vào" },
  { id: "kw-1", event: "keyword.pop", atMs: ms(moc2.kw1 + BAT), ref: "ĐAM MÊ", group: "kw" },
  { id: "kw-2", event: "keyword.pop", atMs: ms(moc2.kw2 + BAT), ref: "NĂNG LỰC", group: "kw" },
  { id: "kw-3", event: "keyword.pop", atMs: ms(moc2.kw3 + BAT), ref: "CƠ HỘI", group: "kw" },
  { id: "buoc-1", event: "list.item", atMs: ms(moc2.buoc1 + BAT), ref: "Bước 1", group: "ds" },
  { id: "buoc-2", event: "list.item", atMs: ms(moc2.buoc2 + BAT), ref: "Bước 2", group: "ds" },
  { id: "buoc-3", event: "list.item", atMs: ms(moc2.buoc3 + BAT), ref: "Bước 3", group: "ds" },
  { id: "chuyen", event: "transition.section", soundId: "ext-swishes-swish-7", atMs: ms(moc2.chuyen), ref: "vệt quét chuyển cảnh" },
  { id: "ho-so", event: "document.reveal", soundId: "ext-books-bookflip2", atMs: ms(moc2.hoSo + TRUOT), ref: "hồ sơ lật trang" },
  { id: "ket-qua", event: "result.positive", soundId: "ext-kalimba-kalimba", atMs: ms(moc2.ketQua + BAT), ref: "HƯỚNG ĐI RÕ RÀNG" },
  { id: "cta", event: "cta.reveal", atMs: ms(moc2.cta + BAT), ref: "nút đặt lịch" },
];
