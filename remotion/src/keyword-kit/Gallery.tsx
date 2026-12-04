import React from "react";
import { AbsoluteFill } from "remotion";
import { KeywordPopup } from "./KeywordPopup";
import { layPreset, tatCaPreset } from "./dang-ky";

// Bảng mẫu tĩnh để soát bố cục (render bằng `npx remotion still`). Mỗi ô là một khung video THẬT
// (1080×1920 / 1920×1080 / 1080×1080) thu nhỏ bằng CSS — bố cục, xuống dòng, đo chữ đều tính ở kích thước thật.
export type O = { presetId: string; styleId?: string; textByRole?: Record<string, string>; nhan?: string };
export type BangMauProps = { tieuDe: string; o: O[]; cot: number; tyLe: "doc" | "ngang" | "vuong"; ti: number; debug?: boolean };

const KHUNG = { doc: { width: 1080, height: 1920 }, ngang: { width: 1920, height: 1080 }, vuong: { width: 1080, height: 1080 } };
const NHAN = 54;
const DAU = 90;

export const kichThuocBang = (p: BangMauProps) => {
  const k = KHUNG[p.tyLe];
  const w = k.width * p.ti;
  const h = k.height * p.ti + NHAN;
  return { width: Math.ceil(p.cot * w), height: Math.ceil(DAU + Math.ceil(p.o.length / p.cot) * h) };
};

// thời điểm mọi lớp đã hiện đủ (để chụp tĩnh)
const luc = (id: string) => {
  const p = layPreset(id);
  return Math.max(...p.layers.map((l) => l.delayMs + l.entranceMs)) + 250;
};

export const BangMau: React.FC<BangMauProps> = ({ tieuDe, o, cot, tyLe, ti, debug = true }) => {
  const k = KHUNG[tyLe];
  const w = k.width * ti;
  const h = k.height * ti;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0F18", fontFamily: "sans-serif" }}>
      <div style={{ height: DAU, display: "flex", alignItems: "center", padding: "0 24px", color: "#fff", fontSize: 34, fontWeight: 700 }}>{tieuDe}</div>
      {o.map((x, i) => {
        const p = layPreset(x.presetId);
        return (
          <div key={i} style={{ position: "absolute", left: (i % cot) * w, top: DAU + Math.floor(i / cot) * (h + NHAN), width: w, height: h + NHAN }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", outline: "1px solid #334" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: k.width, height: k.height, transform: `scale(${ti})`, transformOrigin: "0 0" }}>
                <KeywordPopup presetId={x.presetId} styleId={x.styleId} textByRole={x.textByRole} khung={k} thoiDiemMs={luc(x.presetId)} debug={debug} />
              </div>
            </div>
            <div style={{ position: "absolute", top: h + 4, left: 6, right: 6, color: "#cfd8e3", fontSize: 18, lineHeight: 1.2 }}>
              <b style={{ color: "#FFC83D" }}>{x.presetId}</b>
              {x.styleId ? ` · ${x.styleId}` : ` · ${p.styleId}`} · {x.nhan ?? p.name}
              {p.vaPhoi ? " · đã vá" : ""}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- các bảng dựng sẵn ----
const P = (n: number) => `P${String(n).padStart(2, "0")}`;
const K = (n: number) => `K${String(n).padStart(3, "0")}`;
export const bangPhoi = (tyLe: BangMauProps["tyLe"]): BangMauProps => ({
  tieuDe: `20 cách phối chữ P01–P20 · khung ${tyLe === "doc" ? "9:16" : tyLe === "ngang" ? "16:9" : "1:1"}`,
  o: Array.from({ length: 20 }, (_, i) => ({ presetId: P(i + 1) })),
  cot: tyLe === "ngang" ? 4 : 5, tyLe, ti: tyLe === "ngang" ? 0.2 : tyLe === "doc" ? 0.2 : 0.25,
});
export const bangMau = (tu: number): BangMauProps => ({
  tieuDe: `Preset K${String(tu + 1).padStart(3, "0")}–K${String(tu + 25).padStart(3, "0")} · khung 1:1`,
  o: Array.from({ length: 25 }, (_, i) => ({ presetId: K(tu + i + 1) })),
  cot: 5, tyLe: "vuong", ti: 0.25,
});
export const bangKieuChu = (): BangMauProps => ({
  tieuDe: "30 kiểu chữ T01–T30 áp lên P01 · khung 1:1",
  o: Array.from({ length: 30 }, (_, i) => ({ presetId: "P01", styleId: `T${String(i + 1).padStart(2, "0")}`, nhan: `kiểu T${String(i + 1).padStart(2, "0")}` })),
  cot: 6, tyLe: "vuong", ti: 0.2,
});
// Trường hợp khó: chữ dài, nhiều dấu, phủ định, đơn vị, tên riêng
const KHO: O[] = [
  { presetId: "P01", textByRole: { eyebrow: "HƯỚNG NGHIỆP CHO HỌC SINH LỚP 12", headline: "KHÔNG CHỌN NGÀNH CHỈ VÌ BẠN BÈ CHỌN", support: "Hãy cân nhắc năng lực, sở thích và điều kiện gia đình trước khi nộp hồ sơ" }, nhan: "chữ dài + phủ định" },
  { presetId: "P06", textByRole: { eyebrow: "HỌC PHÍ THAM KHẢO", headline: "12,5", unit: "TRIỆU ĐỒNG / NĂM", support: "Chưa gồm phí ký túc xá · số minh hoạ" }, nhan: "số + đơn vị dài" },
  { presetId: "P09", textByRole: { "option-a": "ĐAM MÊ NGHỆ THUẬT", "option-b": "NĂNG LỰC TOÁN HỌC", support: "Không có lựa chọn nào đúng cho tất cả mọi người" }, nhan: "so sánh dài" },
  { presetId: "P12", textByRole: { headline: "LỘ TRÌNH CHUẨN BỊ HỒ SƠ DU HỌC", "step-1": "01  Kiểm tra điều kiện tiếng Anh", "step-2": "02  Chuẩn bị bảng điểm và thư giới thiệu", "step-3": "03  Nộp hồ sơ trước hạn chót" }, nhan: "ba bước dài" },
  { presetId: "P19", textByRole: { eyebrow: "KẾT QUẢ", headline: "ĐỦ ĐIỀU KIỆN ĐĂNG KÝ", support: "Chỉ áp dụng khi thu nhập dưới mức quy định và chưa sở hữu nhà ở" }, nhan: "kết quả + điều kiện dài" },
  { presetId: "P11", textByRole: { eyebrow: "“", headline: "Nguyễn Thị Hường, Đặng Quốc Việt\nvà những người thầy tận tụy", support: "Câu minh họa · không gán người thật" }, nhan: "tên riêng nhiều dấu" },
  { presetId: "P13", textByRole: { "chapter-number": "03", eyebrow: "CHƯƠNG", headline: "NHỮNG ĐIỀU KHÔNG NÊN VỘI VÀNG QUYẾT ĐỊNH", support: "Cân nhắc kỹ trước khi đặt cọc" }, nhan: "số chương + tiêu đề dài" },
  { presetId: "P08", textByRole: { eyebrow: "CHƯA", headline: "ĐỦ ĐIỀU KIỆN", support: "Cần bổ sung chứng chỉ IELTS 6.0 trở lên" }, nhan: "viền–đặc có phủ định" },
];
export const bangKho = (tyLe: BangMauProps["tyLe"]): BangMauProps => ({
  tieuDe: `Trường hợp khó · khung ${tyLe === "doc" ? "9:16" : tyLe === "ngang" ? "16:9" : "1:1"}`,
  o: KHO, cot: 4, tyLe, ti: tyLe === "ngang" ? 0.25 : 0.25,
});
export const DS_ID = tatCaPreset.map((p) => p.id);
