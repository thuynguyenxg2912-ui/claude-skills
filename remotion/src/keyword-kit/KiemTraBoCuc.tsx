import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { tatCaPreset, layKieuChu, type KLayer } from "./dang-ky";
import { tinhBoCuc } from "./bo-cuc";
import { useFontKit } from "./font";

// Kiểm tra bố cục tự động trong trình duyệt render (font thật, đo chữ thật):
// 120 preset × 3 tỷ lệ với chữ gốc + chữ dài 2,2 lần. Báo: lớp chồng nhau, lớp ra ngoài khung, cụm tràn vùng an toàn,
// tiêu đề quá 3 dòng. Render bằng `npx remotion still KK-KiemTraBoCuc` rồi đọc ảnh.
const KHUNG = [
  { ten: "9:16", W: 1080, H: 1920 },
  { ten: "16:9", W: 1920, H: 1080 },
  { ten: "1:1", W: 1080, H: 1080 },
];
const keoDai = (s: string) => (s.length < 3 ? s : `${s} ${s.split(" ").slice(0, Math.max(1, Math.ceil(s.split(" ").length * 1.2))).join(" ")}`);

export const KiemTraBoCuc: React.FC = () => {
  const san = useFontKit();
  const ketQua = useMemo(() => {
    if (!san) return null;
    const loi: string[] = [];
    let so = 0;
    for (const p of tatCaPreset) {
      for (const k of KHUNG) {
        for (const dai of [false, true]) {
          so++;
          const chu = (l: KLayer) => (dai ? keoDai(l.text) : l.text);
          const kq = tinhBoCuc(p, (l) => layKieuChu(l.styleId), chu, k.W, k.H);
          const tag = `${p.id} ${k.ten}${dai ? " (chữ dài)" : ""}`;
          if (kq.tran) loi.push(`${tag}: tràn vùng an toàn`);
          const hop = Object.entries(kq.hop);
          for (const [r, b] of hop) {
            if (b.x < -1 || b.y < -1 || b.x + b.w > k.W + 1 || b.y + b.h > k.H + 1) loi.push(`${tag}: ${r} ra ngoài khung`);
            if (["headline", "option-a", "option-b"].includes(r) && kq.soDong[r] > 3) loi.push(`${tag}: ${r} ${kq.soDong[r]} dòng`);
          }
          for (let i = 0; i < hop.length; i++)
            for (let j = i + 1; j < hop.length; j++) {
              const [ra, a] = hop[i];
              const [rb, b] = hop[j];
              const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
              const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
              if (ix > 2 && iy > 2 && ix * iy > 0.02 * Math.min(a.w * a.h, b.w * b.h)) loi.push(`${tag}: ${ra} chồng ${rb}`);
            }
        }
      }
    }
    return { so, loi };
  }, [san]);
  if (!ketQua) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0F18", color: "#E6EDF5", fontFamily: "monospace", fontSize: 22, padding: 40 }}>
      <div style={{ fontSize: 36, fontWeight: 700 }}>Kiểm tra bố cục: {ketQua.so} trường hợp · {ketQua.loi.length} lỗi</div>
      <div style={{ marginTop: 20, whiteSpace: "pre-wrap", columnCount: 2 }}>{ketQua.loi.length ? ketQua.loi.join("\n") : "Không có lỗi."}</div>
    </AbsoluteFill>
  );
};
