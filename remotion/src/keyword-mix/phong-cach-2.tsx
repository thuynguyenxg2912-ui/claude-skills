import React from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import type { PhongCach, PhongCachProps } from "./phong-cach";
import { dinhDangSo, GoPhong, Khung, kep, mont, moNet, nay, phat, playfair, SaoChoi, toMau, TungChu, VANG, vibes, VietTay, vien, inter } from "./phong-cach";

// Phong cách tham khảo từ các mẫu keyword phổ biến trên Reels/TikTok/CapCut; mọi hình, chữ, âm đều tự tạo bằng code.
// đều tự vẽ bằng code. Không dùng file, font, hình, âm thanh của họ.

const ICON = {
  nha: "M12 3 L2 11 H5 V20 H10 V14 H14 V20 H19 V11 H22 Z",
  nguoi: "M12 12 A5 5 0 1 0 12 2 A5 5 0 1 0 12 12 Z M3 22 C3 16 7 14 12 14 C17 14 21 16 21 22 Z",
  tim: "M12 21 C5 15 2 12 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 12 19 15 12 21 Z",
  dt: "M6 2 H10 L12 7 L9 9 C10.5 12 12 13.5 15 15 L17 12 L22 14 V18 C22 20 20 22 18 22 C9 22 2 15 2 6 C2 4 4 2 6 2 Z",
};
const BieuTuong: React.FC<{ d: string; size: number; mau: string }> = ({ d, size, mau }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d={d} fill={mau} /></svg>
);

// PC21 · Thanh tiêu đề dưới — lục giác biểu tượng + thanh chữ trượt ra, hai bộ màu (xanh mặc định, vàng khi mau="vang")
const PC21: React.FC<PhongCachProps> = ({ chu, soFrame, y = 1240, mau = "xanh" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vang = mau === "vang";
  const nen = vang ? "linear-gradient(90deg, #FFE27A, #F2B705)" : "linear-gradient(90deg, #7DE3FF, #1E8BFF)";
  const s = nay(f, 0, fps, 220);
  const keo = interpolate(f, [6, 16], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ width: 130, height: 130, clipPath: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)", background: nen, display: "flex", alignItems: "center", justifyContent: "center", scale: String(s), rotate: `${(1 - s) * -90}deg`, zIndex: 2, filter: `drop-shadow(0 0 16px ${vang ? "#F2B70588" : "#1E8BFF88"})` }}>
          <BieuTuong d={ICON.nha} size={66} mau="#FFFFFF" />
        </div>
        <div style={{ marginLeft: -26, clipPath: `inset(0 ${(1 - keo) * 100}% 0 0)`, background: "#FFFFFF", padding: "16px 40px 16px 46px", clipRule: "evenodd", borderRadius: "0 14px 14px 0", boxShadow: "0 10px 26px rgba(0,0,0,0.4)" }}>
          {chu.nhan ? <div style={{ display: "inline-block", fontFamily: mont, fontWeight: 700, fontSize: 24, color: "#FFFFFF", background: nen, padding: "3px 14px", borderRadius: 999, marginBottom: 4 }}>{chu.nhan.toUpperCase()}</div> : null}
          <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 50, color: "#0B1220", whiteSpace: "nowrap" }}>{chu.chinh.toUpperCase()}</div>
        </div>
      </div>
    </Khung>
  );
};

// PC22 · Danh sách số 3D — ô số nổi khối + thanh chữ, từng mục hiện lần lượt (dùng nho[])
const PC22: React.FC<PhongCachProps> = ({ chu, soFrame, y = 600, mau = "#2F7BFF" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const muc = chu.nho ?? [chu.chinh];
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.phu ? <VietTay chu={chu.phu} tu={0} style={{ fontFamily: vibes, fontSize: 96, color: "#FFFFFF", marginBottom: -30, translate: "-140px 0" }} /> : null}
      <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 70, marginBottom: 30, ...toMau("linear-gradient(180deg, #FFF3A0, #F5B800)"), ...moNet(f, 2, 8) }}>{chu.chinh.toUpperCase()}</div>
      {muc.map((m, i) => {
        const s = nay(f, 8 + i * 6, fps, 230);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 22, opacity: Math.min(1, s * 2), translate: `${(1 - s) * -120}px 0` }}>
            <div style={{ width: 96, height: 96, borderRadius: 22, background: `linear-gradient(145deg, #FFFFFF 0%, ${mau} 45%, #0B2E7A 100%)`, boxShadow: `0 8px 0 #071E52, 0 0 22px ${mau}AA`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 64, color: "#FFFFFF", zIndex: 2 }}>{i + 1}</div>
            <div style={{ marginLeft: -16, width: 520, padding: "16px 30px", borderRadius: 14, background: "linear-gradient(180deg, #FFFFFF, #CFE0FF)", fontFamily: mont, fontWeight: 900, fontSize: 40, color: "#C98A00", textAlign: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}>{m.toUpperCase()}</div>
          </div>
        );
      })}
    </Khung>
  );
};

// PC23 · Viền rồi tô — chữ to hiện dạng viền rỗng giãn rộng, rồi co lại và tô đầy màu
const PC23: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#FFD21F" }) => {
  const f = useCurrentFrame();
  const co = interpolate(f, [0, 14], [18, 0], { ...kep, easing: Easing.out(Easing.cubic) });
  const to = interpolate(f, [10, 20], [0, 1], kep);
  const chuHien = chu.so !== undefined ? dinhDangSo(interpolate(f, [8, 24], [0, chu.so], { ...kep, easing: Easing.out(Easing.cubic) })) : chu.chinh.toUpperCase();
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.phu ? <VietTay chu={chu.phu} tu={14} style={{ fontFamily: vibes, fontSize: 100, color: "#FFFFFF", marginBottom: -50, translate: "-180px 0", zIndex: 2, position: "relative" }} /> : null}
      <div style={{ position: "relative", fontFamily: mont, fontWeight: 900, fontSize: 150, letterSpacing: co, whiteSpace: "nowrap" }}>
        <span style={{ color: "transparent", WebkitTextStroke: "3px rgba(255,255,255,0.9)", opacity: 1 - to * 0.7 }}>{chuHien}</span>
        <span style={{ position: "absolute", inset: 0, ...toMau(`linear-gradient(180deg, #FFFBE0, ${mau} 60%, #B07A00)`), clipPath: `inset(0 ${(1 - to) * 100}% 0 0)`, filter: `drop-shadow(0 0 20px ${mau}88)` }}>{chuHien}</span>
      </div>
      {chu.nhan ? <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 34, color: "#1A1205", background: mau, padding: "6px 20px", borderRadius: 999, marginTop: -6, ...moNet(f, 20, 8) }}>{chu.nhan}</div> : null}
    </Khung>
  );
};

// PC24 · Số khổng lồ phía sau — một chữ số rất to tô vàng đứng sau, dòng chữ đè ngang
const PC24: React.FC<PhongCachProps> = ({ chu, soFrame, y = 720 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 0, fps, 160);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", width: 900, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", left: 60, fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 420, lineHeight: 1, ...toMau("linear-gradient(180deg, #FFE08A, #F59E0B 60%, #9A4A00)"), opacity: 0.95, scale: String(0.6 + 0.4 * s), filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }}>{chu.nhan ?? "1"}</div>
        <div style={{ position: "relative", marginLeft: 120, textAlign: "left" }}>
          <GoPhong chu={chu.chinh.toUpperCase()} tu={6} style={{ fontFamily: mont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textShadow: `${vien(4, "#7A3A00")}, 0 8px 20px rgba(0,0,0,0.6)` }} />
          {chu.phu ? <VietTay chu={chu.phu} tu={12} style={{ fontFamily: vibes, fontSize: 104, color: "#FFFFFF", marginTop: -36, marginLeft: 40, textShadow: "0 0 16px rgba(255,255,255,0.5), 0 4px 10px rgba(0,0,0,0.7)" }} /> : null}
        </div>
      </div>
    </Khung>
  );
};

// PC25 · Gạch ngang — chữ cũ đỏ neon bị một nét gạch quét qua, chữ mới bật lên bên dưới
const PC25: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#FF2E3A" }) => {
  const f = useCurrentFrame();
  const gach = interpolate(f, [8, 16], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 116, color: mau, textShadow: phat(mau, 0.7), opacity: 1 - gach * 0.35, ...moNet(f, 0, 6) }}>{chu.chinh}</div>
        <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 10, background: "#FFFFFF", borderRadius: 5, rotate: "-6deg", transformOrigin: "0 50%", scale: `${gach} 1`, boxShadow: "0 0 12px #FFFFFF" }} />
      </div>
      {chu.phu ? <TungChu chu={chu.phu} tu={16} seed="pc25" style={{ fontFamily: mont, fontWeight: 900, fontSize: 104, color: "#FFFFFF", textShadow: `${vien(4)}, 0 0 24px rgba(80,255,140,0.55)` }} /> : null}
    </Khung>
  );
};

// PC26 · Tia sáng — chùm tia vàng toả từ dưới lên sau chữ in đậm vàng
const PC26: React.FC<PhongCachProps> = ({ chu, soFrame, y = 800, mau = "#FFC83D" }) => {
  const f = useCurrentFrame();
  const sang = interpolate(f, [0, 12], [0, 1], kep) * (0.85 + 0.15 * Math.sin(f / 5));
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 40, width: 900, height: 420, opacity: sang, background: `repeating-conic-gradient(from 270deg at 50% 100%, ${mau}00 0deg, ${mau}AA 3deg, ${mau}00 7deg)`, WebkitMaskImage: "radial-gradient(ellipse at 50% 100%, #000 10%, transparent 70%)", maskImage: "radial-gradient(ellipse at 50% 100%, #000 10%, transparent 70%)", rotate: "180deg", filter: "blur(2px)" }} />
        <SaoChoi tu={6} mau="#FFE08A" />
        <div style={{ position: "relative", fontFamily: mont, fontWeight: 900, fontSize: 120, letterSpacing: 2, ...toMau("linear-gradient(180deg, #FFFBE6, #FFD34D 50%, #E39B00)"), filter: `drop-shadow(0 0 22px ${mau}AA) drop-shadow(0 6px 10px rgba(0,0,0,0.6))`, ...moNet(f, 2, 10) }}>{chu.chinh.toUpperCase()}</div>
      </div>
      {chu.phu ? <VietTay chu={chu.phu} tu={12} style={{ fontFamily: vibes, fontSize: 84, color: "#FFFFFF", marginTop: -10, textShadow: "0 4px 12px rgba(0,0,0,0.7)" }} /> : null}
    </Khung>
  );
};

// PC27 · Lấp lánh quét — một vệt hạt lấp lánh quét qua, chữ lộ ra sau vệt
const PC27: React.FC<PhongCachProps> = ({ chu, soFrame, y = 790, mau = "#FF5FB4" }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 20], [-5, 105], { ...kep, easing: Easing.inOut(Easing.quad) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative" }}>
        {chu.phu ? <div style={{ fontFamily: vibes, fontSize: 92, color: mau, marginBottom: -40, translate: "-120px 0", textShadow: phat(mau, 0.4), clipPath: `inset(-40% ${100 - x}% -40% -10%)` }}>{chu.phu}</div> : null}
        <div style={{ fontFamily: playfair, fontWeight: 700, fontSize: 130, color: "#FFFFFF", textShadow: `${phat(mau, 0.6)}`, clipPath: `inset(-40% ${100 - x}% -40% -10%)` }}>{chu.chinh}</div>
        {Array.from({ length: 26 }).map((_, i) => {
          const tre = random(`t${i}`) * 8;
          const sx = x - random(`x${i}`) * 18;
          const op = interpolate(f, [tre, tre + 4, tre + 18], [0, 1, 0], kep);
          return <div key={i} style={{ position: "absolute", left: `${sx}%`, top: `${10 + random(`y${i}`) * 80}%`, width: 6 + random(`s${i}`) * 10, height: 6 + random(`s${i}`) * 10, borderRadius: "50%", background: i % 3 ? "#FFF3B0" : "#FFFFFF", boxShadow: "0 0 10px #FFE58A, 0 0 20px #FFD34D", opacity: op }} />;
        })}
      </div>
    </Khung>
  );
};

// PC28 · Bảng game — khung xanh góc vát kiểu giao diện game, nhãn viết tay trên, số tròn ở góc
const PC28: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#2A4BFF" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const muc = chu.nho ?? [chu.chinh];
  return (
    <Khung y={y} soFrame={soFrame}>
      {muc.map((m, i) => {
        const s = nay(f, i * 6, fps, 220);
        return (
          <div key={i} style={{ position: "relative", width: 760, marginBottom: 26, padding: "14px 40px 18px", background: `linear-gradient(180deg, #4B6BFF, ${mau})`, clipPath: "polygon(4% 0, 100% 0, 100% 72%, 96% 100%, 0 100%, 0 28%)", boxShadow: "inset 0 0 0 3px #8FB4FF", opacity: Math.min(1, s * 2), translate: `${(1 - s) * 200}px 0` }}>
            {chu.phu ? <div style={{ fontFamily: vibes, fontSize: 52, color: "#FFFFFF", lineHeight: 1 }}>{chu.phu}</div> : null}
            <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 50, color: "#FFFFFF", textAlign: "center", textShadow: "0 3px 0 #0A1A70" }}>{m.toUpperCase()}</div>
            <div style={{ position: "absolute", right: 18, bottom: 12, width: 56, height: 56, borderRadius: 28, border: "4px solid #BFD3FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mont, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>{i + 1}</div>
          </div>
        );
      })}
    </Khung>
  );
};

// PC29 · Cổng sáng — chữ số vàng đứng trên vòng tròn hồng phát sáng, chữ phụ hai bên
const PC29: React.FC<PhongCachProps> = ({ chu, soFrame, y = 720, mau = "#FF2E9A" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 0, fps, 170);
  const vong = interpolate(f, [0, 12], [0.2, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", width: 800, height: 460, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div style={{ position: "absolute", bottom: 10, width: 360, height: 90, borderRadius: "50%", border: `8px solid ${mau}`, boxShadow: `0 0 30px ${mau}, inset 0 0 30px ${mau}`, scale: `${vong} ${vong}`, background: `radial-gradient(ellipse, ${mau}66, transparent 70%)` }} />
        <div style={{ position: "relative", bottom: 40, fontFamily: mont, fontWeight: 900, fontSize: 340, lineHeight: 1, ...toMau(VANG), translate: `0 ${(1 - s) * 200}px`, opacity: Math.min(1, s * 2), filter: "drop-shadow(0 0 20px rgba(255,210,100,0.5))" }}>{chu.nhan ?? "1"}</div>
        <div style={{ position: "absolute", right: 70, top: 150, textAlign: "left", fontFamily: mont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, whiteSpace: "pre-line", ...toMau(VANG), ...moNet(f, 10, 8) }}>{chu.chinh}</div>
        {chu.phu ? <div style={{ position: "absolute", left: 90, top: 180, fontFamily: vibes, fontSize: 72, color: "#FFFFFF", ...moNet(f, 14, 8) }}>{chu.phu}</div> : null}
      </div>
    </Khung>
  );
};

// PC30 · Vòng tiến độ — vòng tròn tự chạy đầy, số đếm ở giữa, nhãn bên dưới
const PC30: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#1FA2FF" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [2, 26], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const R = 120;
  const C = 2 * Math.PI * R;
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", width: 300, height: 300 }}>
        <svg width="300" height="300" viewBox="0 0 300 300" style={{ rotate: "-90deg", filter: `drop-shadow(0 0 18px ${mau})` }}>
          <circle cx="150" cy="150" r={R} stroke="rgba(255,255,255,0.15)" strokeWidth="26" fill="none" />
          <circle cx="150" cy="150" r={R} stroke={mau} strokeWidth="26" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - t * ((chu.so ?? 100) <= 100 ? (chu.so ?? 100) / 100 : 1))} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mont, fontWeight: 900, fontSize: 104, color: "#FFFFFF" }}>{dinhDangSo((chu.so ?? 100) * t)}{chu.donVi ?? ""}</div>
      </div>
      <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 52, color: "#FFFFFF", marginTop: 16, ...moNet(f, 10, 8) }}>{chu.chinh}</div>
    </Khung>
  );
};

// PC31 · Đếm người — ô tối có biểu tượng người, số đếm lên (người quan tâm, số căn, lượt đăng ký)
const PC31: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 8], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const so = interpolate(f, [4, 26], [0, chu.so ?? 0], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "18px 50px 18px 28px", borderRadius: 18, background: "linear-gradient(180deg, #5A5F66, #2E3237)", border: "3px solid rgba(255,255,255,0.6)", boxShadow: "0 0 30px rgba(255,255,255,0.25)", opacity: t, scale: String(0.85 + 0.15 * t) }}>
        <BieuTuong d={ICON.nguoi} size={90} mau={mau} />
        <div style={{ fontFamily: inter, fontWeight: 500, fontSize: 96, color: "#FFFFFF", minWidth: 220, textAlign: "center" }}>{dinhDangSo(so)}</div>
      </div>
      <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 44, color: "#FFFFFF", marginTop: 14, textShadow: "0 3px 10px rgba(0,0,0,0.7)", ...moNet(f, 10, 8) }}>{chu.chinh}</div>
    </Khung>
  );
};

// PC32 · Hộp nét đứt + con trỏ — chữ trong khung nét đứt, con trỏ bay tới bấm, chữ đổi màu
const PC32: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#E040FB" }) => {
  const f = useCurrentFrame();
  const den = interpolate(f, [4, 16], [0, 1], { ...kep, easing: Easing.inOut(Easing.cubic) });
  const bam = f >= 17 && f < 22;
  const daBam = f >= 17;
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", padding: "20px 46px", border: `3px dashed ${daBam ? "#FFFFFF" : "rgba(255,255,255,0.5)"}`, background: daBam ? `${mau}33` : "transparent", scale: bam ? "0.96" : "1" }}>
        <div style={{ fontFamily: playfair, fontWeight: 700, fontSize: 72, color: daBam ? "#FFFFFF" : mau, textShadow: daBam ? phat(mau, 0.5) : "none" }}>{chu.chinh.toUpperCase()}</div>
        <svg width="70" height="80" viewBox="0 0 24 28" style={{ position: "absolute", right: -50, bottom: -60, translate: `${(1 - den) * 300}px ${(1 - den) * 200}px`, scale: bam ? "0.85" : "1", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
          <path d="M9 2 V15 L6 12 L3 14 L8 20 H18 L20 12 L17 11 V9 L14 8.5 V8 L11 7.5 V2 Z" fill="#FFFFFF" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </Khung>
  );
};

// PC33 · Danh sách ✗/✓ — khung trắng, mục đầu gạch đỏ, các mục sau tích xanh lần lượt (dùng nho[], mục đầu là cái sai)
const PC33: React.FC<PhongCachProps> = ({ chu, soFrame, y = 640 }) => {
  const f = useCurrentFrame();
  const muc = chu.nho ?? [chu.chinh];
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 56, color: "#FF3B3B", marginBottom: 6, ...moNet(f, 0, 6) }}>{chu.chinh.toUpperCase()}</div>
      <div style={{ padding: "20px 26px", border: "4px solid #FFFFFF", background: "rgba(0,0,0,0.55)" }}>
        {muc.map((m, i) => {
          const t = interpolate(f, [6 + i * 6, 12 + i * 6], [0, 1], kep);
          const sai = i === 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: i < muc.length - 1 ? 16 : 0, opacity: t, translate: `${(1 - t) * 40}px 0` }}>
              <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 64, width: 60, textAlign: "center", color: sai ? "#FF3B3B" : "#3DDC84" }}>{sai ? "✗" : "✓"}</div>
              <div style={{ width: 560, padding: "12px 24px", background: sai ? "#6B6B6B" : "#D9D9D9", fontFamily: mont, fontWeight: 800, fontSize: 40, color: sai ? "#CCCCCC" : "#111111", textDecoration: sai ? "line-through" : "none" }}>{m}</div>
            </div>
          );
        })}
      </div>
    </Khung>
  );
};

// PC34 · Thẻ hồ sơ — thẻ kính có ảnh đại diện tròn, tên, nút "Theo dõi" được con trỏ bấm → đổi trạng thái (lời kêu gọi liên hệ)
const PC34: React.FC<PhongCachProps> = ({ chu, soFrame, y = 780, mau = "#1E88FF" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 0, fps, 200);
  const bam = f >= 20;
  const tro = interpolate(f, [8, 19], [0, 1], { ...kep, easing: Easing.inOut(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", width: 760, padding: "30px 34px", borderRadius: 30, background: "rgba(20,24,32,0.82)", border: "2px solid rgba(255,255,255,0.35)", boxShadow: "0 18px 40px rgba(0,0,0,0.5)", scale: String(0.8 + 0.2 * s), opacity: Math.min(1, s * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: `conic-gradient(${mau}, #E040FB, ${mau})`, padding: 5 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 60, background: "#1B2230", display: "flex", alignItems: "center", justifyContent: "center" }}><BieuTuong d={ICON.nguoi} size={70} mau="#DDE6F5" /></div>
          </div>
          <div>
            <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 54, color: "#FFFFFF" }}>{chu.chinh} <span style={{ color: mau }}>●</span></div>
            {chu.phu ? <div style={{ fontFamily: inter, fontWeight: 500, fontSize: 32, color: "rgba(255,255,255,0.75)" }}>{chu.phu}</div> : null}
          </div>
        </div>
        <div style={{ marginTop: 24, padding: "16px 0", borderRadius: 14, textAlign: "center", fontFamily: inter, fontWeight: 700, fontSize: 38, color: "#FFFFFF", background: bam ? "rgba(255,255,255,0.18)" : mau, scale: f >= 20 && f < 24 ? "0.96" : "1" }}>
          {bam ? "✓ Đã theo dõi" : (chu.nhan ?? "Theo dõi")}
        </div>
        <div style={{ position: "absolute", left: "50%", bottom: 30, width: 40, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.85)", translate: `${(1 - tro) * 300}px ${(1 - tro) * 240}px`, opacity: tro > 0 && f < 30 ? 1 : 0, boxShadow: "0 0 0 6px rgba(255,255,255,0.25)" }} />
      </div>
    </Khung>
  );
};

// PC35 · Biểu đồ tăng — thẻ tối, đường biểu đồ tự vẽ đi lên, con số đếm lên ở góc
const PC35: React.FC<PhongCachProps> = ({ chu, soFrame, y = 760, mau = "#3DDC84" }) => {
  const f = useCurrentFrame();
  const ve = interpolate(f, [4, 28], [1, 0], { ...kep, easing: Easing.inOut(Easing.cubic) });
  const so = interpolate(f, [4, 28], [0, chu.so ?? 0], { ...kep, easing: Easing.out(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ width: 780, padding: "26px 30px", borderRadius: 26, background: "rgba(14,17,22,0.88)", border: "2px solid rgba(255,255,255,0.3)", ...moNet(f, 0, 6) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 38, color: "#FFFFFF" }}>{chu.chinh}</div>
          <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 60, color: mau }}>{dinhDangSo(so)}{chu.donVi ? ` ${chu.donVi}` : ""}</div>
        </div>
        <svg width="720" height="240" viewBox="0 0 720 240" style={{ marginTop: 10 }}>
          <defs><linearGradient id="pc35" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mau} stopOpacity="0.45" /><stop offset="1" stopColor={mau} stopOpacity="0" /></linearGradient></defs>
          <path d="M0 220 C 120 210, 200 200, 300 170 S 480 120, 560 80 S 680 30, 720 20 L720 240 L0 240 Z" fill="url(#pc35)" opacity={1 - ve} />
          <path d="M0 220 C 120 210, 200 200, 300 170 S 480 120, 560 80 S 680 30, 720 20" stroke={mau} strokeWidth="7" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={ve} style={{ filter: `drop-shadow(0 0 8px ${mau})` }} />
        </svg>
        {chu.phu ? <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,0.6)" }}><span>{chu.phu.split("|")[0]}</span><span>{chu.phu.split("|")[1] ?? ""}</span></div> : null}
      </div>
    </Khung>
  );
};

// PC36 · Khung liên hệ — "Liên hệ ngay" viết tay + tên + ô số điện thoại cam (chỉ điền số thật do người dùng cung cấp)
const PC36: React.FC<PhongCachProps> = ({ chu, soFrame, y = 820, mau = "#FF6A13" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 10, fps, 220);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ fontFamily: vibes, fontSize: 90, color: mau, translate: "-120px 0", marginBottom: -24, textShadow: "0 4px 10px rgba(0,0,0,0.6)", ...moNet(f, 0, 8) }}>{chu.phu ?? "Liên hệ ngay"}</div>
      <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 70, color: "#FFFFFF", textShadow: "0 4px 12px rgba(0,0,0,0.7)", ...moNet(f, 4, 8) }}>{chu.chinh}</div>
      {chu.nhan ? (
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 10, padding: "12px 34px", background: mau, borderRadius: 6, scale: String(s), boxShadow: `0 8px 24px ${mau}88` }}>
          <BieuTuong d={ICON.dt} size={48} mau="#FFFFFF" />
          <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 60, color: "#FFFFFF", letterSpacing: 2 }}>{chu.nhan}</div>
        </div>
      ) : null}
    </Khung>
  );
};

// PC37 · Tách màu RGB — chữ rung tách ba lớp đỏ/xanh rồi chập lại (glitch nhẹ)
const PC37: React.FC<PhongCachProps> = ({ chu, soFrame, y = 800 }) => {
  const f = useCurrentFrame();
  const lech = f < 14 ? (random(`g${f}`) - 0.5) * 30 : f % 30 < 2 ? 10 : 0;
  const lop = (mau: string, dx: number, blend: React.CSSProperties["mixBlendMode"]) => (
    <div style={{ position: "absolute", inset: 0, fontFamily: mont, fontWeight: 900, fontSize: 130, color: mau, translate: `${dx}px 0`, mixBlendMode: blend, whiteSpace: "nowrap" }}>{chu.chinh.toUpperCase()}</div>
  );
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative", ...moNet(f, 0, 4) }}>
        <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 130, color: "transparent", whiteSpace: "nowrap" }}>{chu.chinh.toUpperCase()}</div>
        {lop("#FF0040", -lech, "screen")}
        {lop("#00E5FF", lech, "screen")}
        {lop("#FFFFFF", 0, "normal")}
      </div>
      {chu.phu ? <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 44, color: "#00E5FF", letterSpacing: 6, marginTop: 6, ...moNet(f, 12, 8) }}>{chu.phu.toUpperCase()}</div> : null}
    </Khung>
  );
};

// PC38 · Nhãn có đường chỉ — nhãn khung tròn góc, đường cong kéo xuống chỉ vào vật trong hình
const PC38: React.FC<PhongCachProps> = ({ chu, soFrame, y = 700 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 8], [0, 1], { ...kep, easing: Easing.out(Easing.cubic) });
  const ve = interpolate(f, [6, 18], [1, 0], { ...kep, easing: Easing.inOut(Easing.cubic) });
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ padding: "14px 40px", borderRadius: 16, background: "#111111", border: "3px solid #FFFFFF", fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 60, color: "#FFFFFF", opacity: t, scale: String(0.8 + 0.2 * t) }}>{chu.chinh.toUpperCase()}</div>
      <svg width="200" height="180" viewBox="0 0 200 180">
        <path d="M100 0 C 100 60, 60 80, 70 130 C 74 150, 90 160, 96 176" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={ve} />
        <circle cx="96" cy="172" r="8" fill="#FFFFFF" opacity={ve < 0.05 ? 1 : 0} />
      </svg>
      {chu.phu ? <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, color: "#FFFFFF", marginTop: -10, textShadow: "0 3px 10px rgba(0,0,0,0.8)", ...moNet(f, 16, 8) }}>{chu.phu}</div> : null}
    </Khung>
  );
};

// PC39 · Dấu hỏi trang trí — chữ nghiêng đậm xanh ngọc phát sáng, dấu "?" to mờ đè góc phải
const PC39: React.FC<PhongCachProps> = ({ chu, soFrame, y = 800, mau = "#2EF2D0" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = nay(f, 8, fps, 180);
  return (
    <Khung y={y} soFrame={soFrame}>
      <div style={{ position: "relative" }}>
        <GoPhong chu={chu.chinh} style={{ fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 130, color: "#E9FFFB", textShadow: phat(mau, 0.75) }} />
        <div style={{ position: "absolute", right: -70, top: -60, fontFamily: playfair, fontWeight: 900, fontSize: 200, color: "rgba(255,255,255,0.55)", rotate: `${(1 - s) * 60 + 12}deg`, scale: String(s), textShadow: "0 0 20px rgba(255,255,255,0.3)" }}>?</div>
      </div>
      {chu.phu ? <VietTay chu={chu.phu} tu={14} style={{ fontFamily: vibes, fontSize: 84, color: "#FFFFFF", marginTop: -20 }} /> : null}
    </Khung>
  );
};

// PC40 · Bảng xếp hạng — các hàng tối có biểu tượng + tên, nhãn chéo cam "#01", "#02" (dùng nho[])
const PC40: React.FC<PhongCachProps> = ({ chu, soFrame, y = 700, mau = "#FF7A1A" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const muc = chu.nho ?? [chu.chinh];
  return (
    <Khung y={y} soFrame={soFrame}>
      {chu.nhan ? <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 52, color: "#FFFFFF", marginBottom: 20, ...moNet(f, 0, 6) }}>{chu.nhan}</div> : null}
      {muc.map((m, i) => {
        const s = nay(f, 4 + i * 6, fps, 220);
        return (
          <div key={i} style={{ display: "flex", alignItems: "stretch", width: 760, marginBottom: 18, borderRadius: 16, overflow: "hidden", background: "linear-gradient(90deg, #3A3D42, #23262A)", border: "2px solid rgba(255,255,255,0.15)", opacity: Math.min(1, s * 2), translate: `${(1 - s) * -160}px 0` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, flex: 1, padding: "14px 22px" }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: "#555B63", display: "flex", alignItems: "center", justifyContent: "center" }}><BieuTuong d={ICON.nha} size={38} mau="#FFFFFF" /></div>
              <div style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, color: "#FFFFFF" }}>{m}</div>
            </div>
            <div style={{ width: 150, background: `linear-gradient(135deg, #FFB067, ${mau})`, clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mont, fontStyle: "italic", fontWeight: 900, fontSize: 46, color: "#FFFFFF" }}>#{String(i + 1).padStart(2, "0")}</div>
          </div>
        );
      })}
    </Khung>
  );
};

export const PHONG_CACH_2: PhongCach[] = [
  { id: "PC21", ten: "Thanh tiêu đề dưới", nhom: "sang-trong", dungKhi: "Giới thiệu mục, đặc điểm; mau=\"vang\" cho bộ vàng", suKien: "ui.panel", mauThu: { nhan: "Căn 2 phòng ngủ", chinh: "Tối ưu từng chi tiết" }, C: PC21 },
  { id: "PC22", ten: "Danh sách số 3D", nhom: "viral-ui", dungKhi: "Liệt kê 3–4 ý có thứ tự", suKien: "list.item", mauThu: { phu: "Bàn giao", chinh: "Thiết bị có sẵn", nho: ["Điều hoà", "Bình nóng lạnh", "Lavabo kèm tủ"] }, C: PC22 },
  { id: "PC23", ten: "Viền rồi tô", nhom: "hieu-ung", dungKhi: "Từ khoá/con số cần cú 'bùm' mạnh", suKien: "number.reveal", mauThu: { phu: "Chỉ từ", chinh: "180", so: 180, nhan: "triệu đồng" }, C: PC23 },
  { id: "PC24", ten: "Số khổng lồ phía sau", nhom: "sang-trong", dungKhi: "Xếp hạng, 'số 1', mục thứ N", suKien: "title.major", mauThu: { nhan: "1", chinh: "Nhà ở xã hội", phu: "đáng sống" }, C: PC24 },
  { id: "PC25", ten: "Gạch ngang", nhom: "hieu-ung", dungKhi: "Phản bác quan niệm sai → điều đúng", suKien: "warning", mauThu: { chinh: "Đi thuê trọ mãi", phu: "SỞ HỮU NHÀ" }, C: PC25 },
  { id: "PC26", ten: "Tia sáng", nhom: "sang-trong", dungKhi: "Tên dự án, khoảnh khắc công bố", suKien: "title.major", mauThu: { chinh: "Sky Garden", phu: "căn hộ mẫu" }, C: PC26 },
  { id: "PC27", ten: "Lấp lánh quét", nhom: "sang-trong", dungKhi: "Spa, làm đẹp, cưới, quà tặng", suKien: "keyword.highlight", mauThu: { phu: "Không gian", chinh: "Bình yên" }, C: PC27 },
  { id: "PC28", ten: "Bảng game", nhom: "viral-ui", dungKhi: "Danh sách lợi ích kiểu trò chơi (dùng nho[])", suKien: "list.item", mauThu: { phu: "Căn hộ", chinh: "lợi ích", nho: ["Không lo ngập", "Không tốn sửa chữa", "Không chờ đợi"] }, C: PC28 },
  { id: "PC29", ten: "Cổng sáng", nhom: "sang-trong", dungKhi: "Số nổi bật kèm đơn vị: '1 liệu trình', '3 toà'", suKien: "number.reveal", mauThu: { nhan: "3", chinh: "Toà\nchung cư", phu: "gồm" }, C: PC29 },
  { id: "PC30", ten: "Vòng tiến độ", nhom: "viral-ui", dungKhi: "Phần trăm, tiến độ, tỷ lệ", suKien: "number.reveal", mauThu: { chinh: "Ví dụ tỉ lệ", so: 85, donVi: "%" }, C: PC30 },
  { id: "PC31", ten: "Đếm người", nhom: "viral-ui", dungKhi: "Số người, số căn, lượt đăng ký", suKien: "number.reveal", mauThu: { chinh: "căn hộ", so: 500 }, C: PC31 },
  { id: "PC32", ten: "Hộp nét đứt + con trỏ", nhom: "viral-ui", dungKhi: "Chọn đáp án, nhấn mạnh lựa chọn", suKien: "ui.panel", mauThu: { chinh: "Chọn đúng nhà" }, C: PC32 },
  { id: "PC33", ten: "Danh sách ✗/✓", nhom: "viral-ui", dungKhi: "So sánh sai/đúng (mục đầu là sai)", suKien: "list.item", mauThu: { chinh: "Đừng chỉ nhìn", nho: ["Chỉ nhìn giá bán", "Xem vị trí thiết bị", "Xem danh mục bàn giao"] }, C: PC33 },
  { id: "PC34", ten: "Thẻ hồ sơ", nhom: "viral-ui", dungKhi: "Kêu gọi theo dõi/liên hệ cuối video", suKien: "cta.reveal", mauThu: { chinh: "Tên của bạn", phu: "Tư vấn bất động sản", nhan: "Theo dõi" }, C: PC34 },
  { id: "PC35", ten: "Biểu đồ tăng", nhom: "viral-ui", dungKhi: "Tăng giá trị, tăng trưởng (cần số liệu thật)", suKien: "result.positive", mauThu: { chinh: "Ví dụ tăng trưởng", so: 85, donVi: "%", phu: "Đầu kỳ|Cuối kỳ" }, C: PC35 },
  { id: "PC36", ten: "Khung liên hệ", nhom: "sang-trong", dungKhi: "Thẻ kết có tên + số điện thoại THẬT", suKien: "cta.reveal", mauThu: { phu: "Liên hệ ngay", chinh: "Tên của bạn", nhan: "0900 000 000" }, C: PC36 },
  { id: "PC37", ten: "Tách màu RGB", nhom: "hieu-ung", dungKhi: "Công nghệ, bất ngờ, 'lỗi' gây chú ý", suKien: "keyword.highlight", mauThu: { chinh: "Sự thật", phu: "ít ai nói" }, C: PC37 },
  { id: "PC38", ten: "Nhãn có đường chỉ", nhom: "viral-ui", dungKhi: "Chú thích một vật trong hình", suKien: "keyword.pop", mauThu: { chinh: "Trạm biến áp", phu: "đặt ở tầng 2" }, C: PC38 },
  { id: "PC39", ten: "Dấu hỏi trang trí", nhom: "talking-head", dungKhi: "Câu hỏi mở, 'bí quyết', 'vì sao'", suKien: "keyword.highlight", mauThu: { chinh: "Bí quyết", phu: "chọn nhà sau lũ" }, C: PC39 },
  { id: "PC40", ten: "Bảng xếp hạng", nhom: "viral-ui", dungKhi: "Top lựa chọn, xếp hạng (dùng nho[])", suKien: "list.item", mauThu: { nhan: "Loại căn được chọn nhiều", chinh: "xếp hạng", nho: ["Căn 2 phòng ngủ", "Căn studio", "Căn 3 phòng ngủ"] }, C: PC40 },
];
