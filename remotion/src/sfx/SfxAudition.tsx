import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily, mau } from "../chung/theme";
import { SfxTrack } from "./SfxTrack";
import { catalog, type SfxEntry } from "./thu-vien";
import type { SfxCue } from "./ke-hoach";

// Nghe thử từng âm của một kho. Mỗi ô: 0,5 s chờ → điểm nhấn (chấm vàng nháy đúng lúc) → nghe hết đuôi
// (tối đa 4 s, âm dài hơn được fade) → 0,7 s nghỉ.
const FPS = 30;
const CHO = 0.5;
const NGHI = 0.7;
const TOI_DA = 4;

const taoNgheThu = (pack: string) => {
  const ds = catalog.filter((s) => s.pack === pack);
  const o = ds.map((s, i) => {
    const nghe = Math.min(s.durationMs / 1000, TOI_DA);
    const dai = Math.max(1.6, CHO + nghe + NGHI);
    return { s, i, soFrame: Math.round(dai * FPS), hitGiay: CHO + s.syncPointMs / 1000, catDuoi: s.durationMs / 1000 > TOI_DA };
  });
  const batDau = o.map((_, i) => o.slice(0, i).reduce((t, x) => t + x.soFrame, 0));
  const cues: SfxCue[] = o
    .filter((x) => x.s.status === "ready")
    .map((x) => ({
      id: `nghe-${x.s.id}`, soundId: x.s.id, atMs: ((batDau[x.i] + x.hitGiay * FPS) / FPS) * 1000, priority: 3 as const,
      ref: `#${x.i + 1}`, fadeOutMs: x.catDuoi ? 600 : 0,
    }));
  return { o, batDau, cues, frames: o.reduce((t, x) => t + x.soFrame, 0), tong: ds.length };
};
const kho40 = taoNgheThu("sfx-40");
const kho60 = taoNgheThu("sfx-external-60");
export const AUDITION_FRAMES = kho40.frames;
export const AUDITION_EXT_FRAMES = kho60.frames;

const O: React.FC<{ s: SfxEntry; i: number; tong: number; hitGiay: number; catDuoi: boolean }> = ({ s, i, tong, hitGiay, catDuoi }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hit = Math.round(hitGiay * fps);
  const nhay = interpolate(f, [hit - 1, hit, hit + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const thieu = s.status !== "ready";
  return (
    <AbsoluteFill style={{ backgroundColor: mau.nenDam, fontFamily, color: mau.chu, padding: 90, justifyContent: "center" }}>
      <div style={{ fontSize: 34, color: mau.phu, fontWeight: 700 }}>
        {String(i + 1).padStart(2, "0")} / {tong} · NHÓM {s.packCategory.toUpperCase()} → {s.category}
        {s.autoSelect === false ? " · CHỈ DÙNG KHI GHI soundId" : ""}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 10 }}>
        <div style={{ fontSize: 84, fontWeight: 900, color: thieu ? mau.canhBao : mau.nhan }}>{s.id}</div>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: mau.nhan, opacity: nhay, scale: String(0.6 + 0.6 * nhay) }} />
      </div>
      <div style={{ fontSize: 46, fontWeight: 800 }}>
        {s.displayName}
        {thieu ? " — MISSING (không phát âm thay thế)" : ""}
      </div>
      <div style={{ fontSize: 36, fontWeight: 500, marginTop: 16, maxWidth: 1600 }}>{s.description}</div>
      {s.duplicateOf ? <div style={{ fontSize: 34, fontWeight: 800, marginTop: 14, color: "#ffb3aa" }}>TRÙNG file gốc với “{s.duplicateOf}” của bộ 40</div> : null}
      {s.note ? <div style={{ fontSize: 30, fontWeight: 600, marginTop: 12, color: mau.phu, maxWidth: 1600 }}>{s.note}</div> : null}
      {catDuoi ? <div style={{ fontSize: 30, fontWeight: 700, marginTop: 10, color: mau.nhan }}>Âm dài {(s.durationMs / 1000).toFixed(1)} s — chỉ nghe {TOI_DA} s đầu</div> : null}
      <div style={{ position: "absolute", left: 90, bottom: 60, fontSize: 26, color: "rgba(255,255,255,0.6)" }}>
        {Math.round(s.durationMs)} ms · điểm nhấn {Math.round(s.syncPointMs)} ms · gain {s.defaultGainDb} dB · {s.creator ?? "—"} · {s.licenseName}
      </div>
    </AbsoluteFill>
  );
};

const NgheThu: React.FC<{ kho: ReturnType<typeof taoNgheThu> }> = ({ kho }) => (
  <AbsoluteFill>
    {kho.o.map((x, i) => (
      <Sequence key={x.s.id} from={kho.batDau[i]} durationInFrames={x.soFrame} name={x.s.id}>
        <O s={x.s} i={x.i} tong={kho.tong} hitGiay={x.hitGiay} catDuoi={x.catDuoi} />
      </Sequence>
    ))}
    {/* Nghe thử: không gộp/không bỏ để nghe đủ từng âm */}
    <SfxTrack cues={kho.cues} config={{ sfxDensity: "rich", minGapMs: 0, maxConcurrentSfx: 3, seed: "audition" }} />
  </AbsoluteFill>
);
export const SfxAudition: React.FC = () => <NgheThu kho={kho40} />;
export const SfxAuditionExternal: React.FC = () => <NgheThu kho={kho60} />;
