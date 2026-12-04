import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as taiMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as taiPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as taiVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as taiInter } from "@remotion/google-fonts/Inter";
import { KeywordMix } from "./KeywordMix";

// BỘ 20 PHONG CÁCH KEYWORD (PC01–PC20) — tự dựng bằng code, dùng cho Reels/TikTok dọc 1080×1920.
// Phong cách tham khảo từ các mẫu keyword phổ biến trên Reels/TikTok/CapCut; mọi hình, chữ, âm đều tự tạo bằng code.
// Font: Google Fonts giấy phép OFL, đều có bộ chữ tiếng Việt.

const SUB = ["vietnamese", "latin"] as const;
export const mont = taiMont("normal", { weights: ["300", "500", "700", "900"], subsets: [...SUB] }).fontFamily;
taiMont("italic", { weights: ["800", "900"], subsets: [...SUB] });
export const playfair = taiPlayfair("normal", { weights: ["700", "900"], subsets: [...SUB] }).fontFamily;
taiPlayfair("italic", { weights: ["700", "900"], subsets: [...SUB] });
export const vibes = taiVibes("normal", { weights: ["400"], subsets: [...SUB] }).fontFamily;
export const inter = taiInter("normal", { weights: ["500", "700"], subsets: [...SUB] }).fontFamily;

// ---------- dữ liệu chữ chung cho mọi phong cách ----------
export type ChuMau = {
  chinh: string; // từ khoá chính (bắt buộc)
  phu?: string; // dòng phụ, thường viết tay
  ma?: string; // chữ "bóng ma" to, mờ phía sau
  nho?: string[]; // các từ vệ tinh nhỏ
  so?: number; // con số để đếm lên
  donVi?: string; // đơn vị đi kèm con số
  nhan?: string; // nhãn nhỏ (viên thuốc, dòng trên)
};
export type PhongCachProps = { chu: ChuMau; soFrame: number; y?: number; mau?: string };

// ---------- công cụ chung ----------
export const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const vien = (d: number, m = "#000") =>
  [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `${(x * d).toFixed(1)}px ${(y * d).toFixed(1)}px 0 ${m}`).join(", ");
export const phat = (m: string, manh = 1) => `0 0 ${8 * manh}px ${m}, 0 0 ${22 * manh}px ${m}, 0 0 ${48 * manh}px ${m}`;
export const HOP_DAU: React.CSSProperties = { padding: "0.3em 0.12em 0.08em", margin: "-0.3em -0.12em -0.08em" }; // giữ dấu tiếng Việt khi tô dải màu
export const toMau = (grad: string): React.CSSProperties => ({ backgroundImage: grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...HOP_DAU });

// thoát chung: 5 frame cuối co nhẹ + mờ
export const useRa = (soFrame: number) => {
  const f = useCurrentFrame();
  return { opacity: interpolate(f, [soFrame - 5, soFrame], [1, 0], kep), scale: interpolate(f, [soFrame - 5, soFrame], [1, 0.9], kep) };
};
// mờ → nét (blur reveal) — dấu ấn của các gói talking head
export const moNet = (f: number, tu: number, dai = 10) => {
  const t = interpolate(f, [tu, tu + dai], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return { opacity: t, filter: `blur(${(1 - t) * 14}px)`, scale: String(1.12 - 0.12 * t) } as React.CSSProperties;
};
export const nay = (f: number, tu: number, fps: number, cung = 200) => spring({ frame: f - tu, fps, config: { damping: 12, stiffness: cung, mass: 0.7 } });

// chữ nhảy từng ký tự (dùng lại ở nhiều phong cách)
export const TungChu: React.FC<{ chu: string; style: React.CSSProperties; tu?: number; cach?: number; seed?: string; tuDuoi?: number }> = ({ chu, style, tu = 0, cach = 1.6, seed = "c", tuDuoi = 70 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <span style={{ display: "inline-flex", whiteSpace: "pre" }}>
      {Array.from(chu.normalize("NFC")).map((c, j) => {
        const s = spring({ frame: f - tu - j * cach, fps, config: { damping: 10, stiffness: 230, mass: 0.6 } });
        return (
          <span key={j} style={{ ...style, display: "inline-block", opacity: Math.min(1, s * 3), translate: `0 ${(1 - s) * tuDuoi}px`, rotate: `${(1 - s) * (random(`${seed}${j}`) - 0.5) * 50}deg`, scale: String(0.4 + 0.6 * s) }}>{c}</span>
        );
      })}
    </span>
  );
};
// gõ phím: hiện dần từng ký tự + con trỏ nhấp nháy
export const GoPhim: React.FC<{ chu: string; tu: number; toc?: number; style: React.CSSProperties; conTro?: string }> = ({ chu, tu, toc = 1.4, style, conTro = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  const kt = Array.from(chu);
  const n = Math.max(0, Math.min(kt.length, Math.floor((f - tu) / toc)));
  const xong = n >= kt.length;
  return (
    <span style={{ ...style, whiteSpace: "pre" }}>
      {kt.slice(0, n).join("")}
      <span style={{ display: "inline-block", width: 4, height: "0.95em", marginLeft: 4, verticalAlign: "-0.1em", background: conTro, opacity: !xong || Math.floor(f / 8) % 2 === 0 ? 1 : 0 }} />
    </span>
  );
};
// số frame của cụm, truyền xuống cho GoPhong biết lúc nào xoá ngược
export const SoFrameCtx = React.createContext(0);
export const Khung: React.FC<{ y: number; children: React.ReactNode; soFrame: number; rotate?: number }> = ({ y, children, soFrame, rotate = 0 }) => {
  const f = useCurrentFrame();
  // thoát: 3 frame cuối mờ nhanh (phần lớn việc thoát do GoPhong xoá ngược từng ký tự)
  const ra = interpolate(f, [soFrame - 3, soFrame], [1, 0], kep);
  return (
    <SoFrameCtx.Provider value={soFrame}>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: y, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: ra, rotate: `${rotate}deg` }}>
          {children}
        </div>
      </AbsoluteFill>
    </SoFrameCtx.Provider>
  );
};

// ---------- 4 chuyển động chép nhịp từ video mẫu (soi 10 khung/giây) ----------
// GoPhong: từng ký tự hiện ra và LỚN DẦN tại chỗ (0.2 → 1, hơi vượt), mờ → nét, kèm sáng; thoát thì xoá ngược từ cuối.
export const GoPhong: React.FC<{ chu: string; style: React.CSSProperties; tu?: number; cach?: number }> = ({ chu, style, tu = 0, cach = 1.5 }) => {
  const f = useCurrentFrame();
  const soFrame = React.useContext(SoFrameCtx) || 9999;
  const kt = Array.from(chu.normalize("NFC"));
  const xoaTu = soFrame - 9; // 9 frame cuối: xoá ngược
  return (
    <span style={{ display: "inline-flex", whiteSpace: "pre", alignItems: "baseline" }}>
      {kt.map((c, j) => {
        const vao = tu + j * cach;
        const t = interpolate(f, [vao, vao + 6], [0, 1], { ...kep, easing: Easing.out(Easing.back(2.2)) });
        const mo = interpolate(f, [vao, vao + 3], [0, 1], kep);
        const conLai = f >= xoaTu ? interpolate(f, [xoaTu + (kt.length - 1 - j) * (6 / Math.max(1, kt.length)), xoaTu + (kt.length - 1 - j) * (6 / Math.max(1, kt.length)) + 2], [1, 0], kep) : 1;
        return (
          <span key={j} style={{ ...style, display: "inline-block", opacity: mo * conLai, scale: String(0.2 + 0.8 * t), filter: `${style.filter ?? ""} blur(${(1 - mo) * 8}px)`.trim(), transformOrigin: "50% 80%" }}>{c}</span>
        );
      })}
    </span>
  );
};
// VietTay: chữ viết tay lộ dần trái → phải như đang viết, có NÉT UỐN dài tự vẽ bên dưới với đầu bút phát sáng
export const VietTay: React.FC<{ chu: string; style: React.CSSProperties; tu?: number; netUon?: boolean }> = ({ chu, style, tu = 0, netUon = true }) => {
  const f = useCurrentFrame();
  const lo = interpolate(f, [tu, tu + 14], [0, 100], { ...kep, easing: Easing.inOut(Easing.quad) });
  const ve = interpolate(f, [tu + 2, tu + 18], [1, 0], { ...kep, easing: Easing.out(Easing.cubic) });
  const mau = (style.color as string) ?? "#FFFFFF";
  return (
    <div style={{ ...style, position: "relative", color: mau }}>
      <span style={{ display: "inline-block", clipPath: `inset(-40% ${100 - lo}% -40% -12%)` }}>{chu}</span>
      {netUon ? (
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" style={{ position: "absolute", left: "-14%", right: "-6%", width: "120%", bottom: "-0.12em", height: "0.5em", overflow: "visible", pointerEvents: "none" }}>
          <path d="M8 46 C 40 66, 70 20, 40 30 C 10 40, 120 58, 220 44 S 360 28, 396 20" stroke={mau} strokeWidth="2.6" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={ve} opacity={0.9} style={{ filter: `drop-shadow(0 0 4px ${mau})` }} />
        </svg>
      ) : null}
    </div>
  );
};
// TuMo: các từ hiện lần lượt từ mờ nhoè xám → nét sáng, trôi nhẹ lên
export const TuMo: React.FC<{ chu: string; style: React.CSSProperties; tu?: number; cach?: number }> = ({ chu, style, tu = 0, cach = 3 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", gap: "0 0.28em" }}>
      {chu.split(" ").map((w, i) => {
        const t = interpolate(f, [tu + i * cach, tu + i * cach + 9], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
        return <span key={i} style={{ ...style, display: "inline-block", opacity: t, filter: `blur(${(1 - t) * 10}px) brightness(${0.5 + 0.5 * t})`, translate: `0 ${(1 - t) * 14}px` }}>{w}</span>;
      })}
    </span>
  );
};
// SaoChoi: vệt sao chổi sáng chạy theo cung tròn quanh khối chữ rồi tắt
export const SaoChoi: React.FC<{ tu?: number; mau?: string; rong?: number; cao?: number }> = ({ tu = 0, mau = "#FFF3B0", rong = 760, cao = 260 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [tu, tu + 20], [0, 1], { ...kep, easing: Easing.inOut(Easing.quad) });
  const tat = interpolate(f, [tu + 16, tu + 24], [1, 0], kep);
  if (f < tu || tat <= 0) return null;
  return (
    <svg width={rong} height={cao} viewBox={`0 0 ${rong} ${cao}`} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", overflow: "visible", pointerEvents: "none", opacity: tat }}>
      <path d={`M ${rong * 0.05} ${cao * 0.75} A ${rong * 0.48} ${cao * 0.55} 0 0 1 ${rong * 0.97} ${cao * 0.3}`} stroke={mau} strokeWidth="5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.22 1" strokeDashoffset={0.22 - t * 1.22} style={{ filter: `drop-shadow(0 0 6px ${mau}) drop-shadow(0 0 14px ${mau})` }} />
    </svg>
  );
};
export const dinhDangSo = (n: number) => Math.round(n).toLocaleString("vi-VN");

// =====================================================================
// PC01 · Trộn chữ TikTok — 3 dòng 3 kiểu chữ, nhảy từng ký tự (bộ KeywordMix)
const PC01: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760 }) => (
  <KeywordMix soFrame={soFrame} y={y} seed={chu.chinh} dong={[
    ...(chu.nhan ? [{ chu: chu.nhan, kieu: "manh" as const, tu: 0, lechX: -60 }] : []),
    { chu: chu.chinh, kieu: "hep" as const, tu: chu.nhan ? 6 : 0 },
    ...(chu.phu ? [{ chu: chu.phu, kieu: "viet-tay" as const, tu: 16, lechX: 60 }] : []),
  ]} />
);

// PC02 · Mây chữ — từ chính lớn ở giữa, các từ vệ tinh nhỏ bay quanh, một lớp chữ ma phía dưới
const VI_TRI_VE_TINH: [number, number][] = [[-300, -120], [250, -150], [-330, 130], [290, 110], [-40, -200], [60, 190]];
const PC02: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#7DD3FC" }) => {
  const f = useCurrentFrame();
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", width: 1000, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {chu.ma ? <div style={{ position: "absolute", top: 250, fontFamily: mont, fontWeight: 900, fontSize: 96, color: "rgba(160,180,200,0.22)", letterSpacing: 2, ...moNet(f, 2, 18) }}>{chu.ma}</div> : null}
        <GoPhong chu={chu.chinh} style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 900, fontSize: 150, color: "#FFFFFF", textShadow: phat(mau, 0.9) }} />
        {chu.phu ? <div style={{ position: "absolute", top: 270, fontFamily: vibes, fontSize: 92, color: mau, textShadow: phat(mau, 0.5), ...moNet(f, 8, 12) }}>{chu.phu}</div> : null}
        {(chu.nho ?? []).slice(0, 6).map((w, i) => {
          const [dx, dy] = VI_TRI_VE_TINH[i];
          return <div key={i} style={{ position: "absolute", left: 500 + dx - 80, top: 190 + dy, width: 160, textAlign: "center", fontFamily: mont, fontWeight: 500, fontSize: 34, color: "rgba(255,255,255,0.85)", ...moNet(f, 4 + i * 3, 8) }}>{w}</div>;
        })}
      </div>
    </Khung>
  );
};

// PC03 · Neon thở — bật sáng chập chờn rồi "thở" nhẹ, chữ viết tay nhỏ bên trên
const PC03: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#39FF88" }) => {
  const f = useCurrentFrame();
  const bat = f >= 12 && f < 18 ? [1, 0.55, 1, 0.8, 1, 1][f - 12] : 1; // chớp nhẹ sau khi gõ xong như đèn neon // chập chờn như đèn neon mới bật
  const tho = 0.85 + 0.15 * Math.sin(f / 6);
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.phu ? <VietTay chu={chu.phu} tu={6} style={{ fontFamily: vibes, fontSize: 84, color: "#FFFFFF", textShadow: phat("rgba(255,255,255,0.6)", 0.5), marginBottom: -30, translate: "-120px 0", rotate: "-6deg" }} /> : null}
      <div style={{ opacity: bat }}><GoPhong chu={chu.chinh} style={{ fontFamily: mont, fontWeight: 900, fontSize: 132, color: "#F4FFF8", textShadow: phat(mau, tho * 1.1), letterSpacing: -1 }} /></div>
      {chu.nhan ? <div style={{ fontFamily: mont, fontWeight: 500, fontSize: 38, color: mau, textShadow: phat(mau, 0.4), marginTop: 6, ...moNet(f, 12, 8) }}>{chu.nhan}</div> : null}
    </Khung>
  );
};

// PC04 · Chữ ma — chữ to mờ trượt lên phía sau, phía trước chữ đậm + viết tay đè nhau
const PC04: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#5EEAD4" }) => {
  const f = useCurrentFrame();
  const truot = interpolate(f, [0, soFrame], [30, -10], kep);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", height: 330, width: 1000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 150 + truot, fontFamily: mont, fontWeight: 900, fontSize: 150, color: "rgba(110,140,170,0.35)", whiteSpace: "nowrap", ...moNet(f, 0, 16) }}>{chu.ma ?? chu.chinh}</div>
        <div style={{ position: "relative" }}><GoPhong chu={chu.chinh} tu={4} style={{ fontFamily: mont, fontWeight: 900, fontSize: 104, color: "#FFFFFF", textShadow: "0 6px 20px rgba(0,0,0,0.6)" }} /></div>
        {chu.phu ? <div style={{ position: "relative", marginTop: -40, fontFamily: vibes, fontSize: 96, color: mau, rotate: "-5deg", textShadow: `${phat(mau, 0.35)}, 0 4px 10px rgba(0,0,0,0.6)`, ...moNet(f, 10, 10) }}>{chu.phu}</div> : null}
      </div>
    </Khung>
  );
};

// PC05 · Số lớn — đếm lên, số tô dải màu, đơn vị viết tay đè góc phải
const PC05: React.FC<PhongCachProps> = ({ chu, soFrame, y = 720, mau = "#A3E635" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const so = interpolate(f, [2, 22], [0, chu.so ?? 0], { ...kep, easing: Easing.out(Easing.cubic) });
  const s = nay(f, 0, fps);
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.nhan ? <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: "#FFFFFF", opacity: 0.9, marginBottom: 6, ...moNet(f, 0, 8) }}>{chu.nhan.toUpperCase()}</div> : null}
      <div style={{ position: "relative", display: "flex", alignItems: "flex-end" }}>
        <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 250, lineHeight: 1, letterSpacing: -8, scale: String(0.6 + 0.4 * s), ...toMau(`linear-gradient(180deg, #FFFFFF 0%, ${mau} 55%, #166534 100%)`), filter: `drop-shadow(0 0 18px ${mau}88) drop-shadow(0 8px 14px rgba(0,0,0,0.5))` }}>{dinhDangSo(so)}</div>
        {chu.donVi ? <VietTay chu={chu.donVi} tu={18} style={{ fontFamily: vibes, fontSize: 130, color: "#FFFFFF", marginLeft: -30, marginBottom: 10, rotate: "-8deg", textShadow: `${vien(2)}, 0 0 20px rgba(255,255,255,0.5)` }} /> : null}
      </div>
      {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 500, fontSize: 40, color: "rgba(255,255,255,0.85)", marginTop: 8, ...moNet(f, 24, 8) }}>{chu.phu}</div> : null}
    </Khung>
  );
};

// PC06 · Vàng sang — chữ có chân dải vàng kim, viết tay đè chéo, nét gạch dưới tự vẽ
export const VANG = "linear-gradient(180deg, #FFF7D6 0%, #F2D27A 30%, #B8862B 55%, #F7DE8C 75%, #9C6B1E 100%)";
const PC06: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760 }) => {
  const f = useCurrentFrame();
  const ve = interpolate(f, [10, 26], [1, 0], { ...kep, easing: Easing.inOut(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.phu ? <VietTay chu={chu.phu} tu={6} style={{ fontFamily: vibes, fontSize: 100, color: "#FFFFFF", marginBottom: -46, translate: "-150px 0", rotate: "-7deg", textShadow: "0 4px 14px rgba(0,0,0,0.7)", position: "relative", zIndex: 2 }} /> : null}
      <div style={{ fontFamily: playfair, fontWeight: 900, fontSize: 124, letterSpacing: 3, textTransform: "uppercase", ...toMau(VANG), filter: "drop-shadow(0 3px 0 #5A3A0A) drop-shadow(0 10px 18px rgba(0,0,0,0.55)) drop-shadow(0 0 26px rgba(0,0,0,0.75))", ...moNet(f, 0, 10) }}>{chu.chinh}</div>
      <div style={{ position: "relative", width: 0, height: 0 }}><div style={{ position: "absolute", left: 0, top: -90 }}><SaoChoi tu={4} mau="#FFE8A3" /></div></div>
      <svg width="620" height="60" viewBox="0 0 620 60" style={{ marginTop: -6 }}>
        <defs><linearGradient id="pc06g" x1="0" x2="1"><stop offset="0" stopColor="#9C6B1E" /><stop offset="0.5" stopColor="#FFE8A3" /><stop offset="1" stopColor="#B8862B" /></linearGradient></defs>
        <path d="M10 40 C 160 10, 380 10, 610 32" stroke="url(#pc06g)" strokeWidth="7" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={ve} />
      </svg>
      {chu.nhan ? <div style={{ fontFamily: mont, fontWeight: 500, fontSize: 34, letterSpacing: 6, color: "#F2D27A", ...moNet(f, 22, 8) }}>{chu.nhan.toUpperCase()}</div> : null}
    </Khung>
  );
};

// PC07 · Nhãn viên thuốc — chữ chính đậm, nhãn nhỏ bật ra ở góc trên phải
const PC07: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#FF8A1F" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 10, fps, 260);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative" }}>
        <TungChu chu={chu.chinh} seed="pc07" style={{ fontFamily: mont, fontWeight: 900, fontSize: 116, color: "#FFFFFF", textShadow: `${vien(4)}, 0 8px 18px rgba(0,0,0,0.5)` }} />
        {chu.nhan ? <div style={{ position: "absolute", right: -30, top: -50, fontFamily: mont, fontWeight: 800, fontSize: 34, color: "#1A1205", background: mau, padding: "8px 22px", borderRadius: 999, rotate: `${-6 + (1 - s) * 30}deg`, scale: String(s), boxShadow: `0 6px 18px ${mau}88`, whiteSpace: "nowrap" }}>{chu.nhan}</div> : null}
      </div>
      {chu.phu ? <VietTay chu={chu.phu} tu={16} style={{ fontFamily: vibes, fontSize: 88, color: "#FFFFFF", marginTop: -14, textShadow: "0 4px 12px rgba(0,0,0,0.7)" }} /> : null}
    </Khung>
  );
};

// PC08 · Nghiêng rơi — cả khối nghiêng, từng từ rơi xuống từ trên, mờ → nét, xen kẽ hai kiểu chữ
const PC08: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#5EEAD4" }) => {
  const f = useCurrentFrame();
  const tu = [...chu.chinh.split(" "), ...(chu.phu ? chu.phu.split(" ") : [])];
  return (
    <Khung y={y} soFrame={soFrame} rotate={-8}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 22px", width: 860, transform: "perspective(900px) rotateX(12deg)" }}>
        {tu.map((w, i) => {
          const t = interpolate(f, [i * 4, i * 4 + 10], [0, 1], { ...kep, easing: Easing.out(Easing.back(1.4)) });
          const nghieng = i % 2 === 1;
          return (
            <span key={i} style={{ fontFamily: nghieng ? playfair : mont, fontStyle: nghieng ? "italic" : "normal", fontWeight: nghieng ? 700 : 900, fontSize: nghieng ? 92 : 96, color: nghieng ? mau : "#FFFFFF", opacity: t, translate: `0 ${(1 - t) * -90}px`, filter: `blur(${(1 - t) * 10}px)`, textShadow: nghieng ? phat(mau, 0.4) : "0 6px 16px rgba(0,0,0,0.6)" }}>{w}</span>
          );
        })}
      </div>
    </Khung>
  );
};

// PC09 · Hộp đỏ viral — hộp đỏ quét ra từ trái, chữ trắng nghiêng đập vào, khung rung nhẹ
const PC09: React.FC<PhongCachProps> = ({ chu, soFrame, y = 800, mau = "#E11D2E" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mo = interpolate(f, [0, 7], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const dap = interpolate(f, [5, 11], [1.7, 1], { ...kep, easing: Easing.out(Easing.back(2)) });
  const rung = f >= 10 && f < 18 ? (random(`r${f}`) - 0.5) * 14 : 0;
  const s = nay(f, 14, fps);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", padding: "18px 44px", translate: `${rung}px ${rung * 0.6}px`, rotate: "-3deg" }}>
        <div style={{ position: "absolute", inset: 0, background: mau, transformOrigin: "0 50%", scale: `${mo} 1`, boxShadow: "0 14px 30px rgba(0,0,0,0.45)" }} />
        <div style={{ position: "relative", fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 112, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05, opacity: f >= 5 ? 1 : 0, scale: String(dap), textAlign: "center" }}>{chu.chinh}</div>
      </div>
      {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 42, color: "#FFFFFF", background: "#111", padding: "8px 20px", marginTop: 10, rotate: "-3deg", opacity: s, translate: `${(1 - s) * 60}px 0` }}>{chu.phu}</div> : null}
    </Khung>
  );
};

// PC10 · Khung chọn — chữ gõ dần trong khung có tay nắm như đang chỉnh sửa trên máy
const PC10: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#38BDF8" }) => {
  const f = useCurrentFrame();
  const mo = interpolate(f, [0, 8], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const tayNam = (left: string, top: string) => <div style={{ position: "absolute", left, top, width: 18, height: 18, borderRadius: 9, background: "#FFFFFF", border: `4px solid ${mau}`, translate: "-50% -50%" }} />;
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", padding: "16px 34px", border: `3px solid ${mau}`, opacity: mo, scale: `${0.8 + 0.2 * mo} 1` }}>
        {tayNam("0%", "0%")}{tayNam("100%", "0%")}{tayNam("0%", "100%")}{tayNam("100%", "100%")}
        <GoPhim chu={chu.chinh} tu={6} style={{ fontFamily: inter, fontWeight: 500, fontSize: 76, color: "#FFFFFF" }} conTro={mau} />
      </div>
    </Khung>
  );
};

// PC11 · Bong bóng tin nhắn — dấu "đang gõ" rồi bật thành tin nhắn
const PC11: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#1E88FF" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 0, fps, 220);
  const daGo = f >= 18;
  const s2 = nay(f, 18, fps, 240);
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.nhan ? <div style={{ fontFamily: inter, fontWeight: 500, fontSize: 30, color: "rgba(255,255,255,0.7)", marginBottom: 10, opacity: s }}>{chu.nhan}</div> : null}
      <div style={{ position: "relative", background: mau, borderRadius: 46, padding: daGo ? "24px 40px" : "26px 34px", maxWidth: 860, scale: String(daGo ? 0.9 + 0.1 * s2 : s), transformOrigin: "0% 100%", boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
        {daGo ? <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 64, color: "#FFFFFF", lineHeight: 1.2 }}>{chu.chinh}</div> : (
          <div style={{ display: "flex", gap: 12 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 20, height: 20, borderRadius: 10, background: "#FFFFFF", opacity: 0.4 + 0.6 * Math.max(0, Math.sin((f - i * 3) / 3)) }} />)}
          </div>
        )}
        <div style={{ position: "absolute", left: -8, bottom: 0, width: 36, height: 36, background: mau, borderBottomRightRadius: 30, clipPath: "polygon(0 100%, 100% 0, 100% 100%)" }} />
      </div>
    </Khung>
  );
};

// PC12 · Kính mờ — viên kính mờ có viền sáng, chữ trắng trượt lên
const PC12: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#A78BFA" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 10], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const quet = interpolate(f, [8, 30], [-30, 130], kep);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", overflow: "hidden", padding: "26px 56px", borderRadius: 999, background: "rgba(255,255,255,0.12)", backdropFilter: "blur(18px)", border: "2px solid rgba(255,255,255,0.4)", boxShadow: `0 0 40px ${mau}66, inset 0 1px 0 rgba(255,255,255,0.5)`, opacity: t, translate: `0 ${(1 - t) * 50}px` }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${quet}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)", rotate: "20deg" }} />
        <div style={{ position: "relative", fontFamily: mont, fontWeight: 700, fontSize: 70, color: "#FFFFFF", whiteSpace: "nowrap" }}>{chu.chinh}</div>
      </div>
      {chu.phu ? <VietTay chu={chu.phu} tu={12} style={{ fontFamily: vibes, fontSize: 80, color: "#FFFFFF", marginTop: 4, textShadow: `0 0 18px ${mau}` }} /> : null}
    </Khung>
  );
};

// PC13 · Vệt sáng — một vệt sáng quét ngang chữ, đầu vệt lóe sao
const PC13: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [6, 26], [-20, 120], { ...kep, easing: Easing.inOut(Easing.quad) });
  const sao = interpolate(f, [20, 26, 34], [0, 1, 0], kep);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative" }}>
        {chu.phu ? <VietTay chu={chu.phu} tu={0} style={{ fontFamily: vibes, fontSize: 110, color: mau, marginBottom: -50, translate: "-90px 0", textShadow: "0 0 14px rgba(255,255,255,0.6)" }} /> : null}
        <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 112, color: "#FFFFFF", letterSpacing: 2, textShadow: "0 8px 20px rgba(0,0,0,0.6)", ...moNet(f, 2, 10) }}>{chu.chinh}</div>
        <div style={{ position: "absolute", inset: "-20px -60px", mixBlendMode: "screen", background: `linear-gradient(100deg, transparent ${x - 10}%, rgba(255,255,255,0.9) ${x}%, transparent ${x + 10}%)`, filter: "blur(6px)" }} />
        <div style={{ position: "absolute", right: -40, top: 20, width: 140, height: 140, opacity: sao, scale: String(0.5 + sao), background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.5) 12%, transparent 45%)", mixBlendMode: "screen" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 68, height: 4, background: "linear-gradient(90deg, transparent, #fff, transparent)" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 68, width: 4, background: "linear-gradient(180deg, transparent, #fff, transparent)" }} />
        </div>
      </div>
    </Khung>
  );
};

// PC14 · Kim loại — chữ hoa nghiêng mạ crôm lao vào từ phải, viết tay đè
export const CROM = "linear-gradient(180deg, #FFFFFF 0%, #D9E1E8 30%, #6B7680 50%, #1F262D 52%, #A9B4BE 75%, #EEF3F7 100%)";
const PC14: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#60A5FA" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 9], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 128, textTransform: "uppercase", letterSpacing: 2, ...toMau(CROM), filter: `drop-shadow(0 0 1.5px #0B0F14) drop-shadow(0 0 1.5px #0B0F14) drop-shadow(0 10px 16px rgba(0,0,0,0.6)) drop-shadow(0 0 26px rgba(0,0,0,0.8)) blur(${(1 - t) * 8}px)`, translate: `${(1 - t) * 400}px 0`, opacity: t }}>{chu.chinh}</div>
      {chu.phu ? <VietTay chu={chu.phu} tu={10} style={{ fontFamily: vibes, fontSize: 96, color: mau, marginTop: -40, translate: "120px 0", rotate: "-6deg", textShadow: `${phat(mau, 0.5)}, 0 4px 10px rgba(0,0,0,0.6)` }} /> : null}
    </Khung>
  );
};

// PC15 · Ghim vị trí — ghim bản đồ rơi xuống nảy, thẻ tên kéo ra bên phải (hợp video bất động sản)
const PC15: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#F2C14E" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = nay(f, 0, fps, 180);
  const keo = interpolate(f, [10, 22], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <svg width="110" height="140" viewBox="0 0 110 140" style={{ translate: `0 ${(1 - r) * -160}px`, filter: `drop-shadow(0 8px 10px rgba(0,0,0,0.5)) drop-shadow(0 0 14px ${mau}88)`, zIndex: 2 }}>
          <path d="M55 6 C 26 6 8 28 8 54 C 8 88 55 134 55 134 C 55 134 102 88 102 54 C 102 28 84 6 55 6 Z" fill={mau} stroke="#5A3A0A" strokeWidth="4" />
          <circle cx="55" cy="54" r="18" fill="#2A1B05" />
        </svg>
        <div style={{ overflow: "hidden", marginLeft: -20, clipPath: `inset(0 ${(1 - keo) * 100}% 0 0)` }}>
          <div style={{ padding: "16px 34px 16px 40px", borderRadius: 18, background: "rgba(12,16,22,0.82)", border: `2px solid ${mau}`, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 58, color: "#FFFFFF" }}>{chu.chinh}</div>
            {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 500, fontSize: 32, color: mau }}>{chu.phu}</div> : null}
          </div>
        </div>
      </div>
    </Khung>
  );
};

// PC16 · Dấu tích — ô vuông tự vẽ, dấu tích tự kẻ, rồi chữ trượt ra
const PC16: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#22C55E" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [1, 0], kep);
  const tich = interpolate(f, [6, 14], [1, 0], { ...kep, easing: Easing.out(Easing.cubic) });
  const chuT = interpolate(f, [12, 22], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "18px 36px 18px 22px", borderRadius: 24, background: "rgba(10,14,20,0.7)", border: "2px solid rgba(255,255,255,0.18)" }}>
        <svg width="90" height="90" viewBox="0 0 90 90">
          <rect x="6" y="6" width="78" height="78" rx="18" fill={tich < 1 ? mau : "none"} fillOpacity={1 - tich} stroke={mau} strokeWidth="6" pathLength={1} strokeDasharray="1" strokeDashoffset={o} />
          <path d="M22 47 L39 63 L68 28" stroke="#FFFFFF" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={tich} />
        </svg>
        <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 66, color: "#FFFFFF", opacity: chuT, translate: `${(1 - chuT) * -40}px 0`, whiteSpace: "nowrap" }}>{chu.chinh}</div>
      </div>
    </Khung>
  );
};

// PC17 · Thanh tìm kiếm — gõ từ khoá vào ô tìm kiếm, cuối cùng "bấm" nút
const PC17: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#38BDF8" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 8], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const xong = 6 + Array.from(chu.chinh).length * 1.6;
  const bam = interpolate(f, [xong + 4, xong + 7, xong + 11], [1, 0.94, 1], kep);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, width: 880, padding: "22px 30px", borderRadius: 999, background: "rgba(15,20,30,0.85)", border: `3px solid ${mau}`, boxShadow: `0 0 34px ${mau}55`, opacity: t, scale: String((0.9 + 0.1 * t) * bam) }}>
        <svg width="54" height="54" viewBox="0 0 54 54"><circle cx="23" cy="23" r="15" stroke="#FFFFFF" strokeWidth="5" fill="none" /><path d="M34 34 L48 48" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" /></svg>
        <GoPhim chu={chu.chinh} tu={6} toc={1.6} style={{ fontFamily: inter, fontWeight: 500, fontSize: 56, color: "#FFFFFF" }} conTro={mau} />
      </div>
    </Khung>
  );
};

// PC18 · Thẻ giá — nhãn "CHỈ TỪ", số đếm lên trên thẻ vàng có vệt sáng quét
const PC18: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 0, fps, 200);
  const so = interpolate(f, [4, 24], [0, chu.so ?? 0], { ...kep, easing: Easing.out(Easing.cubic) });
  const quet = interpolate(f, [22, 40], [-40, 140], kep);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", overflow: "hidden", padding: "26px 60px 30px", borderRadius: 34, background: "linear-gradient(160deg, #2A1B05 0%, #3B2709 60%, #1A1003 100%)", border: "3px solid #F2C14E", boxShadow: "0 18px 40px rgba(0,0,0,0.5), 0 0 30px rgba(242,193,78,0.35)", scale: String(0.7 + 0.3 * s), textAlign: "center" }}>
        <div style={{ position: "absolute", top: -20, bottom: -20, left: `${quet}%`, width: "16%", background: "linear-gradient(90deg, transparent, rgba(255,240,200,0.45), transparent)", rotate: "18deg" }} />
        {chu.nhan ? <div style={{ display: "inline-block", fontFamily: mont, fontWeight: 900, fontSize: 38, letterSpacing: 4, color: "#2A1B05", background: "#F2C14E", padding: "6px 22px", borderRadius: 999 }}>{chu.nhan.toUpperCase()}</div> : null}
        <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 200, lineHeight: 1.05, letterSpacing: -6, ...toMau(VANG), filter: "drop-shadow(0 4px 0 #5A3A0A)" }}>{dinhDangSo(so)}</div>
        {chu.donVi ? <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 52, color: "#FFFFFF", letterSpacing: 3 }}>{chu.donVi.toUpperCase()}</div> : null}
      </div>
      {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 500, fontSize: 32, color: "rgba(255,255,255,0.85)", marginTop: 16, ...moNet(f, 26, 8) }}>{chu.phu}</div> : null}
    </Khung>
  );
};

// PC19 · Cầu vồng — chữ to dải cầu vồng chạy liên tục, nảy từng ký tự
const PC19: React.FC<PhongCachProps> = ({ chu, soFrame, y = 800 }) => {
  const f = useCurrentFrame();
  const dich = (f * 6) % 400;
  const grad: React.CSSProperties = { ...toMau("linear-gradient(90deg, #FF4D4D, #FFB020, #FFF04D, #3DDC84, #3DB4FF, #9B5CFF, #FF4D4D)"), backgroundSize: "400% 100%", backgroundPosition: `${dich}% 0`, filter: "drop-shadow(0 0 1.5px #000) drop-shadow(0 0 1.5px #000) drop-shadow(0 8px 14px rgba(0,0,0,0.5))" };
  return (
    <Khung y={y} soFrame={soFrame}>
      <TungChu chu={chu.chinh} seed="pc19" style={{ fontFamily: mont, fontWeight: 900, fontSize: 132, ...grad }} />
      {chu.phu ? <VietTay chu={chu.phu} tu={14} style={{ fontFamily: vibes, fontSize: 90, color: "#FFFFFF", marginTop: -20, textShadow: "0 4px 12px rgba(0,0,0,0.7)" }} /> : null}
    </Khung>
  );
};

// PC20 · Nhấp nháy — chữ có chân vàng nghiêng chập chờn như đèn hỏng rồi sáng hẳn
const PC20: React.FC<PhongCachProps> = ({ chu, soFrame, y = 790, mau = "#F5C518" }) => {
  const f = useCurrentFrame();
  const sang = f < 16 ? (random(`fl${f}`) > 0.45 ? 1 : 0.12) : 1;
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 900, fontSize: 140, color: mau, opacity: sang, textShadow: `${phat(`${mau}AA`, 0.6)}, 0 8px 18px rgba(0,0,0,0.6)` }}>{chu.chinh}</div>
      {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 300, fontSize: 44, letterSpacing: 8, color: "#FFFFFF", marginTop: 4, ...moNet(f, 16, 8) }}>{chu.phu.toUpperCase()}</div> : null}
    </Khung>
  );
};

// ---------- danh mục ----------
export type PhongCach = {
  id: string;
  ten: string;
  nhom: "talking-head" | "sang-trong" | "viral-ui" | "hieu-ung";
  dungKhi: string;
  suKien: string; // âm hiệu ứng gợi ý khi phong cách này xuất hiện
  mauThu: ChuMau; // chữ mẫu cho bộ sưu tập
  C: React.FC<PhongCachProps>;
};
export const PHONG_CACH: PhongCach[] = [
  { id: "PC01", ten: "Trộn chữ TikTok", nhom: "hieu-ung", dungKhi: "Câu nói có 2–3 vế, muốn nhấn mạnh một từ giữa", suKien: "keyword.pop", mauThu: { nhan: "Không phải", chinh: "CỨ CÓ TIỀN", phu: "là mua được" }, C: PC01 },
  { id: "PC02", ten: "Mây chữ", nhom: "talking-head", dungKhi: "Câu cảm xúc, chiêm nghiệm; mở đầu hoặc kết", suKien: "keyword.highlight", mauThu: { chinh: "không gian", phu: "sống lý tưởng", ma: "BÌNH YÊN", nho: ["nếu bạn", "đang tìm", "một", "cho cả nhà"] }, C: PC02 },
  { id: "PC03", ten: "Neon thở", nhom: "talking-head", dungKhi: "Từ khoá cần nổi bật trên nền tối", suKien: "keyword.highlight", mauThu: { phu: "đã đến lúc", chinh: "THAY ĐỔI", nhan: "cách chọn nhà" }, C: PC03 },
  { id: "PC04", ten: "Chữ ma", nhom: "talking-head", dungKhi: "Câu có từ khoá + lời bình; tạo chiều sâu", suKien: "keyword.slide", mauThu: { chinh: "nếu có thể", phu: "cuộc sống", ma: "SẼ TỐT HƠN" }, C: PC04 },
  { id: "PC05", ten: "Số lớn", nhom: "talking-head", dungKhi: "Con số trong lời nói: tiền, diện tích, số căn", suKien: "number.reveal", mauThu: { chinh: "180", nhan: "vốn ban đầu", so: 180, donVi: "triệu", phu: "đã có thể tính chuyện mua nhà" }, C: PC05 },
  { id: "PC06", ten: "Vàng sang", nhom: "sang-trong", dungKhi: "Tên dự án, thương hiệu, sản phẩm cao cấp", suKien: "title.major", mauThu: { phu: "Ra mắt", chinh: "Sky Garden", nhan: "Trung tâm thành phố" }, C: PC06 },
  { id: "PC07", ten: "Nhãn viên thuốc", nhom: "viral-ui", dungKhi: "Từ khoá + một nhãn ngắn (ưu đãi, mới, hot)", suKien: "keyword.pop", mauThu: { chinh: "CĂN 2 NGỦ", nhan: "Gia đình 3–4 người", phu: "rộng rãi" }, C: PC07 },
  { id: "PC08", ten: "Nghiêng rơi", nhom: "talking-head", dungKhi: "Cả câu ngắn 4–6 từ cần hiện liền", suKien: "keyword.slide", mauThu: { chinh: "học cách sống", phu: "nghiêm túc hơn" }, C: PC08 },
  { id: "PC09", ten: "Hộp đỏ viral", nhom: "viral-ui", dungKhi: "Câu gây sốc, cảnh báo, móc câu 3 giây đầu", suKien: "warning", mauThu: { chinh: "Đừng mua nhà", phu: "khi chưa xem điều này" }, C: PC09 },
  { id: "PC10", ten: "Khung chọn", nhom: "viral-ui", dungKhi: "Phụ đề nhấn, kiểu đang chỉnh sửa trên máy", suKien: "ui.panel", mauThu: { chinh: "Tầng 1 cao 6 mét" }, C: PC10 },
  { id: "PC11", ten: "Bong bóng tin nhắn", nhom: "viral-ui", dungKhi: "Câu hỏi khách hay hỏi, lời nhắn", suKien: "ui.panel", mauThu: { nhan: "Khách hỏi", chinh: "Vốn ban đầu bao nhiêu ạ?" }, C: PC11 },
  { id: "PC12", ten: "Kính mờ", nhom: "viral-ui", dungKhi: "Tiêu đề phụ nhẹ nhàng, hiện đại", suKien: "keyword.slide", mauThu: { chinh: "Bàn giao điều hoà", phu: "miễn phí" }, C: PC12 },
  { id: "PC13", ten: "Vệt sáng", nhom: "sang-trong", dungKhi: "Khoảnh khắc 'wow', công bố", suKien: "title.major", mauThu: { phu: "Bất động sản", chinh: "ĐÁNG SỐNG" }, C: PC13 },
  { id: "PC14", ten: "Kim loại", nhom: "sang-trong", dungKhi: "Tên sản phẩm mạnh, công nghệ, xe, máy", suKien: "keyword.highlight", mauThu: { chinh: "CAO CẤP", phu: "đẳng cấp" }, C: PC14 },
  { id: "PC15", ten: "Ghim vị trí", nhom: "sang-trong", dungKhi: "Địa điểm, tiện ích, khoảng cách", suKien: "keyword.pop", mauThu: { chinh: "Trung tâm phường", phu: "5 phút tới chợ" }, C: PC15 },
  { id: "PC16", ten: "Dấu tích", nhom: "viral-ui", dungKhi: "Danh sách lợi ích, điều kiện đạt", suKien: "list.item", mauThu: { chinh: "Đủ điều kiện" }, C: PC16 },
  { id: "PC17", ten: "Thanh tìm kiếm", nhom: "viral-ui", dungKhi: "Từ khoá người xem hay tìm trên mạng", suKien: "ui.panel", mauThu: { chinh: "nhà ở xã hội gần đây" }, C: PC17 },
  { id: "PC18", ten: "Thẻ giá", nhom: "sang-trong", dungKhi: "Giá, vốn, ưu đãi — có con số", suKien: "number.reveal", mauThu: { chinh: "180", nhan: "chỉ từ", so: 180, donVi: "triệu đồng", phu: "* vốn ban đầu dự kiến" }, C: PC18 },
  { id: "PC19", ten: "Cầu vồng", nhom: "hieu-ung", dungKhi: "Nội dung vui, trẻ, sự kiện", suKien: "keyword.pop", mauThu: { chinh: "SIÊU HOT", phu: "tháng này" }, C: PC19 },
  { id: "PC20", ten: "Nhấp nháy", nhom: "hieu-ung", dungKhi: "Tiêu đề cổ điển, kịch tính", suKien: "title.major", mauThu: { chinh: "Bí mật", phu: "ít ai biết" }, C: PC20 },
];
export const phongCach = (id: string) => {
  const p = PHONG_CACH.find((x) => x.id === id);
  if (!p) throw new Error(`Không có phong cách ${id}`);
  return p;
};
