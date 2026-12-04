import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import catalog from "../../public/audio/sfx-hien-dai/catalog.json";

// Âm keyword HIỆN ĐẠI, TO RÕ (bộ tự tổng hợp public/audio/sfx-hien-dai, cân ~-14 LUFS ngắn hạn ≈ ngang giọng).
// Thay cho bộ pop/tick cũ (cân -26 LUFS, nghe nhỏ và "hoạt hình").
// amLuongDb: chỉnh to/nhỏ cả bộ. 0 = ngang giọng nói; +3 to hơn; -4 lùi xuống nền.
type Am = { id: string; file: string; gainDb: number; durationMs: number };
const AM = (catalog as { sounds: Am[] }).sounds;
const amCua = (id: string) => {
  const a = AM.find((x) => x.id === id);
  if (!a) throw new Error(`Không có âm ${id}`);
  return a;
};

// sự kiện (dùng chung với SfxCue["event"]) → âm hiện đại
export const AM_THEO_SU_KIEN: Record<string, string[]> = {
  "keyword.pop": ["kw-whoosh-hit"],
  "keyword.slide": ["kw-swipe"],
  "keyword.highlight": ["kw-bloom", "kw-shimmer"],
  "title.major": ["kw-riser-hit"],
  "number.reveal": ["kw-riser-hit"],
  "list.item": ["kw-list"],
  "ui.panel": ["kw-ui-tap"],
  warning: ["kw-glitch"],
  "cta.reveal": ["kw-cta"],
  "result.positive": ["kw-shimmer"],
  "transition.section": ["kw-swipe"],
  "logo.outro": ["kw-cta"],
};

export type DiemAm = { tai: number; suKien?: string; am?: string; them?: number /* dB riêng */ };

// Đặt âm theo frame. Âm "riser-hit" có đỉnh ở ~0,52 s → tự lùi sớm để cú đập trùng lúc chữ chạm.
const LUI_SOM: Record<string, number> = { "kw-riser-hit": 0.5, "kw-bloom": 0.38, "kw-whoosh-hit": 0.12 };
// cachToiThieu: hai âm cách nhau ít hơn số frame này thì bỏ âm sau (tránh dồn tiếng)
export const AmKeyword: React.FC<{ diem: DiemAm[]; fps: number; amLuongDb?: number; cachToiThieu?: number }> = ({ diem, fps, amLuongDb = 0, cachToiThieu = 5 }) => (
  <>
    {[...diem].sort((a, b) => a.tai - b.tai).filter((d, i, ds) => i === 0 || d.tai - ds[i - 1].tai >= cachToiThieu).map((d, i) => {
      const id = d.am ?? AM_THEO_SU_KIEN[d.suKien ?? "keyword.pop"]?.[0] ?? "kw-whoosh-hit";
      const a = amCua(id);
      const bat = Math.max(0, Math.round(d.tai - (LUI_SOM[id] ?? 0) * fps));
      const vol = Math.min(1, 10 ** ((a.gainDb + amLuongDb + (d.them ?? 0)) / 20));
      return (
        <Sequence key={i} from={bat} durationInFrames={Math.ceil((a.durationMs / 1000) * fps) + 2} layout="none" name={`Âm ${id}`}>
          <Audio src={staticFile(a.file)} volume={vol} />
        </Sequence>
      );
    })}
  </>
);
