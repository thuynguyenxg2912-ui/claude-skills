// Mốc hình + cue âm thanh của KeywordSfxDemo — dùng chung cho video và script soát kế hoạch
import type { SfxCue } from "./ke-hoach";

export const DEMO_FPS = 30;
const VAO = 6; // chữ bật tới điểm nhấn sau ~6 frame kể từ lúc bắt đầu hiện

export const moc = {
  tieuDe: 20, // "HIỂU BẢN THÂN" — tiêu đề lớn
  diemManh: 110, // danh sách 3 mục
  soThich: 150,
  tinhCach: 190,
  chuyenCanh: 285, // chuyển sang phần 2
  taiLieu: 320, // thẻ "Bài trắc nghiệm" trượt vào
  highlight: 400, // vệt bút dạ quét qua
  ketQua: 480, // "CHỌN HƯỚNG PHÙ HỢP"
  cta: 590,
  logo: 660,
};

export const cues: SfxCue[] = [
  { id: "dan-tieu-de", event: "transition.section", soundId: "whoosh-reverse", atMs: ((moc.tieuDe + VAO) / DEMO_FPS) * 1000, priority: 2, ref: "dẫn vào tiêu đề", allowOverlap: true },
  { id: "tieu-de", event: "title.major", atMs: ((moc.tieuDe + VAO) / DEMO_FPS) * 1000 + 40, ref: "HIỂU BẢN THÂN", priority: 3 },
  { id: "muc-1", event: "list.item", atMs: ((moc.diemManh + VAO) / DEMO_FPS) * 1000, ref: "ĐIỂM MẠNH", group: "ds-1" },
  { id: "muc-2", event: "list.item", atMs: ((moc.soThich + VAO) / DEMO_FPS) * 1000, ref: "SỞ THÍCH", group: "ds-1" },
  { id: "muc-3", event: "list.item", atMs: ((moc.tinhCach + VAO) / DEMO_FPS) * 1000, ref: "TÍNH CÁCH", group: "ds-1" },
  { id: "chuyen", event: "transition.section", atMs: (moc.chuyenCanh / DEMO_FPS) * 1000, ref: "sang phần 2" },
  { id: "tai-lieu", event: "document.reveal", atMs: ((moc.taiLieu + 8) / DEMO_FPS) * 1000, ref: "thẻ trắc nghiệm" },
  { id: "highlight", event: "keyword.highlight", atMs: (moc.highlight / DEMO_FPS) * 1000, ref: "vệt bút dạ", priority: 2 },
  { id: "ket-qua", event: "result.positive", atMs: ((moc.ketQua + VAO) / DEMO_FPS) * 1000, ref: "CHỌN HƯỚNG PHÙ HỢP" },
  { id: "cta", event: "cta.reveal", atMs: ((moc.cta + VAO) / DEMO_FPS) * 1000, ref: "nút nhắn tin" },
  { id: "logo", event: "logo.outro", atMs: ((moc.logo + VAO) / DEMO_FPS) * 1000, ref: "logo" },
];

