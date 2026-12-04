import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as taiBVP } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as taiDancing } from "@remotion/google-fonts/DancingScript";
import { loadFont as taiAnton } from "@remotion/google-fonts/Anton";

// Keyword "trộn chữ" kiểu Reels/TikTok: mỗi cụm 2–3 dòng, MỖI DÒNG MỘT KIỂU CHỮ
// (đậm có viền · viết tay · nghiêng ánh vàng · mảnh · xanh phát sáng · chữ hẹp đỏ),
// chữ nhảy vào TỪNG KÝ TỰ, nền phóng mạnh + tối/đen trắng đúng lúc chữ hiện.
// Phong cách tham khảo từ các mẫu keyword phổ biến trên Reels/TikTok/CapCut; mọi hình, chữ, âm đều tự tạo bằng code.

const bvp = taiBVP("normal", { weights: ["300", "900"], subsets: ["vietnamese", "latin"] }).fontFamily;
taiBVP("italic", { weights: ["900"], subsets: ["vietnamese", "latin"] });
const dancing = taiDancing("normal", { weights: ["700"], subsets: ["vietnamese", "latin"] }).fontFamily;
const anton = taiAnton("normal", { weights: ["400"], subsets: ["vietnamese", "latin"] }).fontFamily;

export type KieuChu = "dam" | "hep" | "viet-tay" | "nghieng" | "manh" | "noi";

export type DongChu = {
  chu: string;
  kieu: KieuChu;
  tu?: number; // frame (tính từ đầu cụm) dòng này bắt đầu vào — neo theo lúc nói đúng từ đó
  mau?: string; // màu chữ (kiểu dam/hep/viet-tay/manh); nghieng/noi dùng dải màu riêng
  co?: number; // cỡ chữ px
  lechX?: number; // xê dịch ngang để các dòng so le như chữ dán tay
};

// Viền đen 8 hướng + bóng đổ: đọc được trên mọi nền mà vẫn giữ màu chữ đặc
const vien = (d: number, mau = "#000") =>
  [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]
    .map(([x, y]) => `${(x * d).toFixed(1)}px ${(y * d).toFixed(1)}px 0 ${mau}`)
    .join(", ");

// Chữ tô dải màu (background-clip: text) chỉ hiện trong hộp của nó; dấu tiếng Việt trên chữ hoa (Ứ, Ế, Í)
// nhô ra khỏi hộp sẽ mất → nới hộp 0.3em lên trên, 0.12em sang hai bên, rồi kéo lề âm cho vị trí không đổi.
const HOP_DAU: React.CSSProperties = { padding: "0.3em 0.12em 0.08em", margin: "-0.3em -0.12em -0.08em" };

const kieuChu = (k: KieuChu, mau?: string, co?: number): React.CSSProperties => {
  switch (k) {
    case "dam":
      return { fontFamily: bvp, fontWeight: 900, fontSize: co ?? 104, color: mau ?? "#FFFFFF", textShadow: `${vien(5)}, 0 8px 18px rgba(0,0,0,0.55)`, letterSpacing: -1 };
    case "hep":
      return { fontFamily: anton, fontSize: co ?? 128, color: mau ?? "#FF2D2D", textShadow: `${vien(5, "#FFFFFF")}, 0 10px 22px rgba(0,0,0,0.55)`, textTransform: "uppercase", letterSpacing: 1 };
    case "viet-tay":
      return { fontFamily: dancing, fontWeight: 700, fontSize: co ?? 104, color: mau ?? "#FFFFFF", textShadow: `${vien(3)}, 0 6px 14px rgba(0,0,0,0.6)` };
    case "nghieng":
      return {
        fontFamily: bvp, fontWeight: 900, fontStyle: "italic", fontSize: co ?? 112, letterSpacing: -2,
        backgroundImage: "linear-gradient(180deg, #FFF6A8 0%, #FFD21F 45%, #F59E0B 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...HOP_DAU,
        filter: "drop-shadow(0 0 1.5px #000) drop-shadow(0 0 1.5px #000) drop-shadow(0 5px 0 #6B3B00) drop-shadow(0 10px 14px rgba(0,0,0,0.5))",
      };
    case "manh":
      return { fontFamily: bvp, fontWeight: 300, fontSize: co ?? 66, color: mau ?? "#FFFFFF", textShadow: `${vien(2.5)}, 0 0 16px rgba(0,0,0,0.9), 0 3px 8px rgba(0,0,0,0.8)`, letterSpacing: 1 };
    case "noi":
      return {
        fontFamily: bvp, fontWeight: 900, fontSize: co ?? 136, letterSpacing: -2,
        backgroundImage: "linear-gradient(180deg, #E6FF7A 0%, #59F25B 50%, #12B83F 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...HOP_DAU,
        filter: "drop-shadow(0 0 2px #04310F) drop-shadow(0 0 2px #04310F) drop-shadow(0 0 22px rgba(90,255,120,0.55)) drop-shadow(0 8px 12px rgba(0,0,0,0.5))",
      };
  }
};

// Một dòng: tách từng ký tự (chuỗi đã NFC nên chữ có dấu là MỘT ký tự), mỗi ký tự có nhịp nảy riêng
const Dong: React.FC<{ d: DongChu; i: number; ra: number; seed: string }> = ({ d, i, ra, seed }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tu = d.tu ?? i * 6;
  const kyTu = Array.from(d.chu.normalize("NFC"));
  const style = kieuChu(d.kieu, d.mau, d.co);
  if (f < tu) return <div style={{ ...style, opacity: 0, lineHeight: 1.05 }}>{d.chu}</div>; // giữ chỗ để bố cục không nhảy

  // viết tay: lộ dần từ trái sang phải như đang viết
  if (d.kieu === "viet-tay") {
    const lo = interpolate(f, [tu, tu + 12], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    return (
      <div style={{ ...style, lineHeight: 1.05, translate: `${d.lechX ?? 0}px 0`, rotate: "-4deg", clipPath: `inset(-30% ${100 - lo}% -30% -10%)`, opacity: ra }}>
        {d.chu}
      </div>
    );
  }
  // chữ mảnh: trượt nhẹ + hiện dần, không nảy (làm nền cho dòng chính)
  if (d.kieu === "manh") {
    const v = interpolate(f, [tu, tu + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return <div style={{ ...style, lineHeight: 1.1, opacity: v * ra, translate: `${(d.lechX ?? 0) + (1 - v) * -30}px 0` }}>{d.chu}</div>;
  }

  return (
    <div style={{ display: "flex", lineHeight: 1.0, translate: `${d.lechX ?? 0}px 0`, opacity: ra, whiteSpace: "pre" }}>
      {kyTu.map((c, j) => {
        const s = spring({ frame: f - tu - j * 1.6, fps, config: { damping: 10, stiffness: 230, mass: 0.6 } });
        const xoay = (random(`${seed}-${i}-${j}`) - 0.5) * 50;
        const tuDuoi = d.kieu === "noi" ? 120 : 70; // chữ "nổi" bật từ dưới lên mạnh hơn
        return (
          <span key={j} style={{
            ...style, display: "inline-block",
            opacity: Math.min(1, s * 3),
            translate: `0 ${(1 - s) * tuDuoi}px`,
            rotate: `${(1 - s) * xoay}deg`,
            scale: d.kieu === "noi" ? `${0.5 + 0.5 * s} ${0.3 + 0.7 * s}` : String(0.4 + 0.6 * s),
          }}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

// Cụm keyword đặt quanh điểm (x, y) — x là tâm nếu canh "giua", mép trái nếu "trai"
export const KeywordMix: React.FC<{
  dong: DongChu[];
  soFrame: number;
  x?: number;
  y?: number;
  canh?: "giua" | "trai" | "phai";
  seed?: string;
}> = ({ dong, soFrame, x = 540, y = 760, canh = "giua", seed = "kw" }) => {
  const f = useCurrentFrame();
  // thoát: co lại + mờ trong 5 frame cuối, gọn như cắt cảnh
  const ra = interpolate(f, [soFrame - 5, soFrame], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const co = interpolate(f, [soFrame - 5, soFrame], [1, 0.86], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const alignItems = canh === "giua" ? "center" : canh === "trai" ? "flex-start" : "flex-end";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: y, left: canh === "phai" ? undefined : canh === "giua" ? x - 500 : x,
        right: canh === "phai" ? 1080 - x : undefined, width: canh === "giua" ? 1000 : undefined,
        display: "flex", flexDirection: "column", alignItems, gap: 0, scale: String(co), transformOrigin: "50% 30%",
      }}>
        {dong.map((d, i) => (
          // dòng viết tay chồng nhẹ lên dòng trên như chữ ký; dưới dòng chữ mảnh thì chừa khe để không đè
          <div key={i} style={{ marginTop: i === 0 ? 0 : d.kieu === "viet-tay" ? -18 : dong[i - 1].kieu === "manh" ? 4 : -6 }}>
            <Dong d={d} i={i} ra={ra} seed={seed} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Nền phản ứng theo keyword: phóng mạnh (cắt cứng như đổi góc máy), trôi nhẹ, tối và/hoặc đen trắng
// mat = toạ độ mặt người nói trong khung gốc (tỉ lệ 0–1); khi phóng, mặt được kéo về `dich` (mặc định 50% ngang, 40% dọc)
export type HieuUngNen = { tu: number; den: number; zoom?: number; mat?: [number, number]; dich?: [number, number]; xam?: boolean; toi?: number };
export const NenPunch: React.FC<{ hieuUng: HieuUngNen[]; children: React.ReactNode }> = ({ hieuUng, children }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const h = hieuUng.find((x) => f >= x.tu && f < x.den);
  let scale = 1;
  let filter = "none";
  let toi = 0;
  let dx = 0;
  let dy = 0;
  if (h) {
    const t = f - h.tu;
    const z = h.zoom ?? 1.22;
    // 3 frame đầu "đập" quá tay rồi lắng, sau đó trôi chậm — cảm giác cắt máy có lực
    scale = interpolate(t, [0, 3, h.den - h.tu], [z * 1.05, z, z * 1.04], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    filter = h.xam ? "grayscale(1) contrast(1.12) brightness(0.92)" : "none";
    toi = h.toi ?? 0;
    const [mx, my] = h.mat ?? [0.5, 0.4];
    const [tx, ty] = h.dich ?? [0.5, 0.4];
    // phóng quanh tâm khung: điểm p tới c + s(p − c); dời thêm để nó rơi đúng đích, nhưng không để lộ mép đen
    const lechToiDa = (s: number, kich: number) => ((s - 1) * kich) / 2;
    dx = Math.max(-lechToiDa(scale, width), Math.min(lechToiDa(scale, width), (tx - 0.5) * width - scale * (mx - 0.5) * width));
    dy = Math.max(-lechToiDa(scale, height), Math.min(lechToiDa(scale, height), (ty - 0.5) * height - scale * (my - 0.5) * height));
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${dx}px ${dy}px`, scale: String(scale), filter }}>{children}</AbsoluteFill>
      {toi > 0 ? <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${toi})` }} /> : null}
    </AbsoluteFill>
  );
};

// Phụ đề nhỏ chạy theo từng từ (karaoke): cửa sổ ~5 từ, từ đang nói sáng màu, tự ẩn khi keyword lớn đang hiện
export type TuPhuDe = { text: string; startMs: number; endMs: number };
export const PhuDeNho: React.FC<{ tu: TuPhuDe[]; an?: [number, number][]; y?: number; mauNhan?: string }> = ({ tu, an = [], y = 1180, mauNhan = "#FFE14D" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (f / fps) * 1000;
  if (an.some(([a, b]) => f >= a && f < b)) return null;
  const i = tu.findIndex((w, k) => ms >= w.startMs && ms < (tu[k + 1]?.startMs ?? w.endMs + 400));
  if (i < 0) return null;
  // cụm 5 từ chứa từ hiện tại; ngắt cụm ở dấu câu để không nối ngang hai câu
  let dau = i;
  while (dau > 0 && i - dau < 4 && !/[.,!?]$/.test(tu[dau - 1].text.trim())) dau--;
  const cum = tu.slice(dau, i + 1);
  return (
    <div style={{ position: "absolute", top: y, left: 90, right: 90, textAlign: "center", fontFamily: bvp, fontWeight: 900, fontSize: 50, lineHeight: 1.25, color: "#FFFFFF", textShadow: `${vien(3)}, 0 4px 10px rgba(0,0,0,0.6)` }}>
      {cum.map((w, k) => (
        <span key={k} style={{ color: k === cum.length - 1 ? mauNhan : "#FFFFFF" }}>{(k ? " " : "") + w.text.trim()}</span>
      ))}
    </div>
  );
};
