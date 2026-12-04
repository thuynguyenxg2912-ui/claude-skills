import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import catalog from "../../public/audio/sfx-mau/catalog.json";

// Bộ 37 âm hiệu ứng tách từ video mẫu người dùng gửi (public/audio/sfx-mau, scripts/sfx/tach-sfx-mau.py).
// 6 nhóm: cong-nghe · chuyen-canh · dien-anh · hanh-dong · hoat-hinh · game. Mỗi âm có dinhMs (điểm mạnh nhất):
// AmMau tự bắt âm sớm để ĐỈNH trùng đúng frame `tai` (lúc chữ/cảnh chạm).
// Mỗi file đã chuẩn đỉnh −1 dB; gainDb đưa độ to tức thời về ≈ −12 LUFS (ngang giọng −16 LUFS).
type Am = { id: string; ten: string; nhom: string; file: string; gainDb: number; durationMs: number; dinhMs: number };
export const AM_MAU = (catalog as { sounds: Am[] }).sounds;
const amCua = (id: string) => {
  const a = AM_MAU.find((x) => x.id === id);
  if (!a) throw new Error(`Không có âm ${id} trong sfx-mau`);
  return a;
};

// sự kiện dựng → âm trong bộ mẫu (đổi tuỳ video)
export const AM_MAU_THEO_SU_KIEN: Record<string, string> = {
  "keyword.pop": "mau-woosh-2",
  "keyword.slide": "mau-woosh-1",
  "title.major": "mau-hit",
  "hook.open": "mau-boom",
  "number.reveal": "mau-hit",
  "list.item": "mau-pop",
  "ui.panel": "mau-notification",
  warning: "mau-glitch",
  "transition.section": "mau-reverse-playback",
  "broll.cut": "mau-deep-woosh",
  "photo.cut": "mau-camera-shutter",
  "result.positive": "mau-remembering-woosh",
};

export type DiemAmMau = { tai: number; suKien?: string; am?: string; them?: number };

export const AmMau: React.FC<{ diem: DiemAmMau[]; fps: number; amLuongDb?: number; cachToiThieu?: number }> = ({ diem, fps, amLuongDb = 0, cachToiThieu = 5 }) => (
  <>
    {[...diem].sort((a, b) => a.tai - b.tai).filter((d, i, ds) => i === 0 || d.tai - ds[i - 1].tai >= cachToiThieu).map((d, i) => {
      const a = amCua(d.am ?? AM_MAU_THEO_SU_KIEN[d.suKien ?? "keyword.pop"] ?? "mau-woosh-2");
      const bat = Math.max(0, Math.round(d.tai - (a.dinhMs / 1000) * fps));
      const vol = Math.min(1, 10 ** ((a.gainDb + amLuongDb + (d.them ?? 0)) / 20));
      return (
        <Sequence key={i} from={bat} durationInFrames={Math.ceil((a.durationMs / 1000) * fps) + 2} layout="none" name={`Âm ${a.ten}`}>
          <Audio src={staticFile(a.file)} volume={vol} />
        </Sequence>
      );
    })}
  </>
);
