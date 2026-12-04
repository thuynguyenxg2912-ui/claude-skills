import type { SfxCue } from "../sfx/ke-hoach";
import { layPreset, suKienAm } from "./dang-ky";
import { coThoiGian } from "./dong-co";

// Tạo MỘT cue âm cho một cụm chữ (không gắn âm cho từng lớp). Thời gian trên timeline TOÀN VIDEO.
//   atMs = lúc cue bắt đầu + mốc hình đạt điểm nhấn (đã co theo độ dài cue)
// Hệ SFX tự trừ syncPointMs của file âm → audioStartMs = cueStartMs + visualAccentMs − syncPointMs.
export const cueAmKeyword = (o: {
  id: string;
  presetId: string;
  batDauFrame: number; // frame toàn cục nơi đặt <Sequence>
  fps: number;
  durationInFrames?: number;
  soundId?: string; // ghi đè âm cụ thể (tra catalog thật)
  event?: SfxCue["event"]; // ghi đè loại sự kiện (vd. "title.major", "result.positive")
  coTaiLieu?: boolean; // preset gợi ý "paper" chỉ phát khi cảnh có tài liệu thật
  gainDb?: number;
  soundEnabled?: boolean;
  priority?: 1 | 2 | 3;
  group?: string;
}): SfxCue | null => {
  if (o.soundEnabled === false) return null;
  const p = layPreset(o.presetId);
  const event = o.event ?? suKienAm(p, o.coTaiLieu);
  if (!event && !o.soundId) return null; // mẫu trích dẫn/lời kết: im lặng có chủ đích
  const dauMs = o.durationInFrames ? (o.durationInFrames / o.fps) * 1000 : p.durationMs;
  const { k } = coThoiGian(p, dauMs);
  return {
    id: o.id,
    event: event ?? undefined,
    soundId: o.soundId,
    atMs: (o.batDauFrame / o.fps) * 1000 + p.accentMs * k,
    gainDb: o.gainDb,
    priority: o.priority,
    group: o.group,
    ref: `${o.presetId} ${o.id}`,
  };
};
