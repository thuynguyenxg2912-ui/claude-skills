import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { layKieuChu, layPreset, type KLayer, type KStyle } from "./dang-ky";
import { coThoiGian, kieuLop, trangTri, type CuongDo } from "./dong-co";
import { tinhBoCuc, type NeoBoCuc } from "./bo-cuc";
import { useFontKit } from "./font";

export type KeywordPopupProps = {
  presetId: string; // K001–K100 hoặc P01–P20
  styleId?: string; // ép một kiểu chữ T01–T30 cho mọi lớp (bỏ trống = kiểu chữ của từng lớp trong preset)
  textByRole?: Record<string, string>; // thay chữ theo role THẬT của preset (xem rolesCua(id)); "\n" để ép xuống dòng
  durationInFrames?: number; // độ dài cue; bỏ trống = thời lượng gốc của preset
  neo?: NeoBoCuc; // giua | tren | duoi
  lechX?: number;
  lechY?: number;
  transparent?: boolean; // true khi đè lên footage
  nenDo?: boolean | "auto"; // nền đỡ chữ phía sau cụm (auto = bật khi transparent)
  accent?: string; // đổi màu nhấn
  cuongDo?: CuongDo; // subtle | balanced | rich
  khung?: { width: number; height: number }; // dùng trong gallery: giả lập khung khác khung composition
  thoiDiemMs?: number; // đóng băng tại một thời điểm (xem mẫu tĩnh)
  debug?: boolean; // vẽ khung từng lớp; khung đỏ khi cụm vượt vùng an toàn
};

const NEN_SANG = ["#F5F1E8", "#F4ECDD", "#F7EDE7", "#EDEBE3", "#F2F5F8"];

// Đặt trong <Sequence from={cue}>: frame ở đây là frame CỤC BỘ của cue.
export const KeywordPopup: React.FC<KeywordPopupProps> = ({
  presetId, styleId, textByRole = {}, durationInFrames, neo = "giua", lechX = 0, lechY = 0,
  transparent = false, nenDo = "auto", accent, cuongDo = "balanced", khung, thoiDiemMs, debug = false,
}) => {
  const frame = useCurrentFrame();
  const vc = useVideoConfig();
  const W = khung?.width ?? vc.width;
  const H = khung?.height ?? vc.height;
  const san = useFontKit();
  const p = layPreset(presetId);
  const epKieu = styleId ? layKieuChu(styleId) : null;
  const kieu = useMemo(() => {
    const cache = new Map<string, KStyle>();
    return (l: KLayer): KStyle => {
      const id = styleId ?? l.styleId;
      if (!cache.has(id)) {
        const s = epKieu ?? layKieuChu(id);
        cache.set(id, accent ? { ...s, accent } : s);
      }
      return cache.get(id)!;
    };
  }, [styleId, epKieu, accent]);
  const chu = (l: KLayer) => textByRole[l.role] ?? l.text;
  const boCuc = useMemo(
    () => (san ? tinhBoCuc(p, kieu, chu, W, H, { neo, lechX, lechY }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [san, p, kieu, JSON.stringify(textByRole), W, H, neo, lechX, lechY],
  );
  if (!san || !boCuc) return null;

  // mốc kết thúc tính tới FRAME CUỐI của cue (không phải frame sau nó) → chữ và trang trí về 0 đúng lúc cắt cảnh
  const dauMs = (durationInFrames ? (durationInFrames / vc.fps) * 1000 : p.durationMs) - 1000 / vc.fps;
  const tMs = thoiDiemMs ?? (frame / vc.fps) * 1000;
  const co = coThoiGian(p, dauMs);
  const sChung = kieu(p.layers.find((l) => l.role === p.readingOrder[0]) ?? p.layers[0]);
  const nenSang = NEN_SANG.includes(sChung.background);
  const coNenDo = nenDo === "auto" ? transparent : nenDo;
  const raNen = Math.min(1, Math.max(0, tMs / 250)) * Math.min(1, Math.max(0, (dauMs - tMs) / co.exitMs));
  const k = boCuc.khung;
  const le = Math.min(W, H) * 0.04;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : sChung.background, overflow: "hidden" }}>
      {coNenDo ? (
        <div style={{ position: "absolute", left: k.x - le, top: k.y - le, width: k.w + 2 * le, height: k.h + 2 * le, borderRadius: le, background: sChung.background, opacity: 0.86 * raNen }} />
      ) : null}
      {trangTri(p, sChung, tMs, dauMs, co.exitMs, boCuc.doiX, boCuc.doiY, boCuc.ti).map((st, i) => (
        <div key={`d${i}`} style={st} />
      ))}
      {p.layers.map((l) => (
        <div key={l.role} data-role={l.role} data-dong={boCuc.soDong[l.role]} style={kieuLop(l, kieu(l), tMs, dauMs, co, cuongDo, boCuc.hop[l.role], nenSang)}>
          {boCuc.chuNgat[l.role]}
        </div>
      ))}
      {debug
        ? p.layers.map((l) => {
            const b = boCuc.hop[l.role];
            return <div key={`k${l.role}`} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, outline: "2px dashed rgba(90,220,255,0.55)" }} />;
          })
        : null}
      {debug && boCuc.tran ? <AbsoluteFill style={{ border: "10px solid #ff3b3b" }} /> : null}
    </AbsoluteFill>
  );
};
