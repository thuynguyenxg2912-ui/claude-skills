import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { lapKeHoachSfx, MAC_DINH, msSangFrame, SfxConfig, SfxCue } from "./ke-hoach";
import { thuVienSfx } from "./thu-vien";

// Đặt SfxTrack ở gốc composition (frame toàn cục). Cue.atMs tính trên timeline đầu ra.
export const SfxTrack: React.FC<{ cues: SfxCue[]; config?: Partial<SfxConfig> }> = ({ cues, config }) => {
  const { fps } = useVideoConfig();
  const cfg = useMemo(() => ({ ...MAC_DINH, ...config }), [config]);
  const { phat, nhatKy } = useMemo(() => lapKeHoachSfx(cues, thuVienSfx, cfg), [cues, cfg]);
  if (cfg.debugSfxCues && nhatKy.length) console.log("[SFX]", nhatKy.join("\n"));
  return (
    <>
      {phat.map((p) => {
        const from = msSangFrame(p.startMs, fps);
        const dai = Math.max(1, Math.ceil(((p.endMs - p.startMs) / 1000) * fps) + 1);
        const vao = msSangFrame(p.fadeInMs, fps);
        const ra = msSangFrame(p.fadeOutMs, fps);
        return (
          <Sequence key={p.cueId} from={from} durationInFrames={dai} layout="none" name={`SFX ${p.soundId} ← ${p.ref ?? p.cueId}`}>
            <Audio
              src={staticFile(p.file)}
              trimBefore={p.trimBeforeMs > 0 ? msSangFrame(p.trimBeforeMs, fps) : undefined}
              volume={(f) => {
                const a = vao > 0 ? interpolate(f, [0, vao], [0, 1], { extrapolateRight: "clamp" }) : 1;
                const b = ra > 0 ? interpolate(f, [dai - ra, dai], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
                return p.volume * a * b;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
