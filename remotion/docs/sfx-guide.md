# Hướng dẫn thư viện SFX (40 âm)

Thư viện hiệu ứng âm thanh dùng lâu dài cho mọi video Remotion trong dự án này.

## Có gì, ở đâu

| Thứ | Vị trí |
|---|---|
| 40 file WAV 48 kHz 16-bit | `public/audio/sfx/<nhóm>/<id>.wav` (8 nhóm: pop, click, whoosh, impact, chime, riser, paper, utility) |
| Danh mục máy đọc | `public/audio/sfx/sfx-catalog.json` |
| Nguồn / giấy phép | `public/audio/sfx/SOURCES.md`, `LICENSES.md`, `licenses/` |
| Bộ chọn âm + gỡ va chạm | `src/sfx/ke-hoach.ts` (thuần TS, có test) |
| Component đặt âm | `src/sfx/SfxTrack.tsx` |
| Đọc + kiểm catalog lúc chạy | `src/sfx/thu-vien.ts` (zod) |
| Nghe thử 40 âm | composition `SfxAudition` (1920×1080, ~73 s) |
| Demo keyword dọc | composition `KeywordSfxDemo` (1080×1920, 24 s) |

## Kho gộp: bộ 40 + bộ 60 ngoài

| | Bộ 40 | Bộ 60 ngoài (Remotion-SFX-60-External) |
|---|---|---|
| Thư mục | `public/audio/sfx/` | `public/audio/sfx-external/` |
| Catalog | `sfx-catalog.json` | `sfx-catalog-external.json` (gốc của gói, **không sửa**) + `sfx-hieu-chinh.json` (hiệu chỉnh) |
| Nguồn | Kenney, Wikimedia Commons, remotion.media, tự tổng hợp | Kenney (33), artisticdude (10 swish), Voltiment555 (8 lật sách), Robin Lamb (8 âm nhạc cụ), railkill (1 kalimba) — tất cả CC0, đã tự mở trang nguồn kiểm |
| Giấy phép | `LICENSES.md`, `SOURCES.md` | `SOURCES-AND-LICENSES.md`, `licenses/` |

- **100 file, 92 âm khác nhau:** 8 âm của bộ 60 trùng file gốc Kenney với bộ 40 (vd. `ext-interface-glass-001` = `ding-short`).
  Chúng có `duplicateOf` và **không được tự chọn** (vẫn gọi được bằng `soundId`).
- **Mã băm:** 33 file Kenney của bộ 60 khớp đúng bản gốc tải từ kenney.nl.
- **Hiệu chỉnh** (`scripts/sfx/hieu-chinh-ngoai.py`): `syncPointMs` đo lại cùng cách với bộ 40 (9 âm lệch >1 frame so với
  ước lượng của gói, vd. `bookflip1` 568 → 144 ms vì lấy nhịp lật đầu tiên); `gainDb` cân lại cùng thang độ to với bộ 40
  (gói ghi phẳng −7/−10 dB). Giá trị gốc của gói vẫn giữ trong catalog gốc và trường `packDefaultGainDb`.
- **Không tự chọn:** `ext-books-bookflip7` (tràng lật sách 21 s — chỉ dùng làm nền, cắt đoạn); 5 âm bước chân chỉ ra
  khi cue là `scene.footstep`.
- Bộ nạp `src/sfx/thu-vien.ts` kiểm schema cả hai catalog bằng zod, báo lỗi nếu trùng id, file sai kho, thiếu dòng hiệu chỉnh.
- Nghe thử: composition `SfxAudition` (bộ 40) và `SfxAuditionExternal` (bộ 60, ~113 s). Nghe từng file: mở
  `tai-nguyen-sfx/goi-60-external/Remotion-SFX-60-External/NGHE-TUNG-AM.html` bằng trình duyệt.

## Dùng trong một video

```tsx
import { SfxTrack } from "../sfx/SfxTrack";
import type { SfxCue } from "../sfx/ke-hoach";

// atMs = lúc HÌNH đạt điểm nhấn (chữ bật tới cỡ đầy đủ, thẻ trượt tới chỗ), trên timeline đầu ra
const cues: SfxCue[] = [
  { id: "tieu-de", event: "title.major", atMs: 1200, ref: "HIỂU BẢN THÂN" },
  { id: "muc-1", event: "list.item", atMs: 3400, group: "ds-1" },
  { id: "muc-2", event: "list.item", atMs: 4700, group: "ds-1" }, // cùng group → cùng một âm
  { id: "cta", soundId: "click-dry", atMs: 9000, gainDb: -2 },     // ghi đè âm cụ thể
];

<SfxTrack cues={cues} config={{ sfxDensity: "balanced", seed: "ten-video" }} />
```

Đặt `<SfxTrack>` ở **gốc composition** (không lồng trong `<Sequence>`), vì `atMs` là thời gian toàn cục.
Neo `atMs` vào cùng biến số frame mà animation dùng — xem `src/sfx/demo-cues.ts` làm mẫu.

## Đồng bộ

Mỗi âm có `syncPointMs` (điểm nhấn bên trong file, đo từ dạng sóng):
`audioStartMs = atMs − syncPointMs`, rồi làm tròn về frame (sai lệch ≤ ½ frame ≈ 17 ms ở 30 fps).

- Pop/click/impact/chime: điểm nhấn = đỉnh transient (thường 1–25 ms).
- Whoosh: điểm nhấn = chỗ mạnh nhất giữa file → chữ tới chỗ đúng lúc gió mạnh nhất.
- Riser, whoosh-reverse, reverse-chime: điểm nhấn = cuối file → file tự bắt đầu sớm, cao trào khớp tiêu đề.
- marker-stroke, keyboard-short: điểm nhấn = lúc bắt đầu kéo bút / gõ phím đầu tiên.
- Cue sát đầu video (audioStart âm): tự cắt đầu file (`trimBefore`), điểm nhấn vẫn đúng chỗ.

Đo trên bản render WAV: lệch khởi phát trung vị **1,1 ms**.

## Tự chọn âm theo sự kiện

| event | Âm (biến thể) | Ưu tiên |
|---|---|---|
| keyword.pop | pop-warm, pop-soft, ext-interface-drop-001, ext-musicui-click-2, pop-crisp | 2 |
| keyword.slide | whoosh-short, ext-swishes-swish-1/4/8, whoosh-soft | 1 |
| keyword.highlight | marker-stroke, tick-light | 1 |
| list.item | click-soft, tick-light, ext-musicui-click-3, tap-wood | 2 |
| title.major | impact-soft, impact-tight, ext-musicui-dum, impact-low | 3 |
| number.reveal | pop-deep, tap-wood | 2 |
| result.positive | chime-warm, ext-kalimba-kalimba, ding-short, ext-musicui-ding, chime-double | 3 |
| warning | impact-muted, pop-deep (không dùng chime "thành công") | 3 |
| document.reveal | ext-books-bookflip2, ext-books-bookflip4, page-turn, paper-slide | 2 |
| transition.section | whoosh-deep, ext-swishes-swish-7, whoosh-air, ext-swishes-swish-9, transition-swish | 2 |
| cta.reveal | click-dry, ext-musicui-click-2, ding-short | 3 |
| logo.outro | logo-resolve, ext-musicui-ding-deep | 3 |
| notify | ext-musicui-chimes, ext-musicui-ding, ding-short | 2 |
| list.scroll | ext-interface-scroll-001 | 1 |
| ui.panel | ext-interface-open-001, ext-interface-maximize-001 | 1 |
| scene.footstep | 3 âm bước chân — **chỉ cho cảnh có bước chân**, không gắn vào chữ | 2 |

Biến thể: mặc định `variantPer: "video"` — băm `seed + loại sự kiện` → **cả video dùng một âm cho mỗi loại sự kiện** (3–5 âm
chủ đạo, nhất quán). `variantPer: "cue"` — băm `seed + cue.id`, tránh lặp liền (video dài). Cùng dữ liệu luôn ra cùng âm;
đã kiểm: render tiếng hai lần cho mã băm giống hệt. Sửa bảng ở `MAPPING` trong `src/sfx/ke-hoach.ts`.

## Mật độ, gain, va chạm

| Cấu hình | Mặc định | Ý nghĩa |
|---|---|---|
| `sfxEnabled` | true | Tắt hết SFX |
| `sfxDensity` | balanced | subtle = chỉ ưu tiên 3 · balanced = ưu tiên ≥ 2 · rich = tất cả |
| `masterSfxGainDb` | 0 | Cộng cho mọi âm |
| `categoryGainDb` | {} | Vd. `{ whoosh: -3 }` |
| `minGapMs` | 250 | Khoảng nghỉ tối thiểu giữa hai điểm nhấn (mỗi âm còn có `minGapMs` riêng) |
| `maxConcurrentSfx` | 2 | Số âm được vang cùng lúc (tính cả đuôi) |
| `seed` | "mac-dinh" | Đổi seed để đổi bộ biến thể |
| `variantPer` | "video" | "video" = một âm/loại sự kiện cho cả video · "cue" = đổi theo từng cue |
| `allowImpacts`, `allowRisers` | true | Tắt nhóm mạnh (allowImpacts tắt cả bước chân) |
| `categoryGainDb` theo nhóm chung | — | pop · click · whoosh · impact · chime · riser · paper · utility · footstep (bộ 60: interface→click, swishes→whoosh, books→paper, musicui/kalimba→chime) |
| `talkRegionsMs`, `talkDuckDb` | —, −3 | Âm rơi vào vùng có thoại bị hạ thêm |
| `debugSfxCues` | false | In nhật ký lý do bỏ/giảm/cắt |

Va chạm: ưu tiên cao thắng; âm nhẹ sát âm khác (≥ 60% khoảng nghỉ) bị hạ 6 dB thay vì bỏ; hai âm mạnh (impact/riser/whoosh)
không đè nhau. Muốn chồng có chủ đích (whoosh-reverse dẫn vào impact): `allowOverlap: true`.

Gain: `defaultGainDb` của từng âm được cân để độ to ngắn hạn quanh −26 LUFS (thấp hơn giọng −16 khoảng 10 dB).
Đổi sang volume bằng `10^(dB/20)`, chặn ở 1. **Đây là mức khởi điểm do máy đo — phải nghe lại trong bản mix có giọng.**

Xem kế hoạch âm của một video mà không cần render: xem mẫu `scripts/sfx/in-ke-hoach-demo.mts`.

## Thêm / thay / tắt một âm

- **Thay âm:** thay nguồn trong mảng `M` của `scripts/sfx/xay-thu-vien.py` → `npm run sfx:build` → `npm run sfx:check` → `npm run sfx:docs`.
- **Thêm âm mới:** thêm một dòng vào `M` (id, nhóm, nguồn, kiểu đồng bộ), chạy ba lệnh trên; muốn tự chọn thì thêm id vào `MAPPING`.
- **Tắt một âm:** đổi `status` thành `missing` và `file` thành `null` trong catalog (hoặc bỏ khỏi `M`) — bộ chọn tự bỏ qua, không phát âm thay thế.
- Chỉ đưa vào thư viện file có giấy phép đã xác minh cho phép dùng thương mại.

## Lệnh

```bash
npm run dev
```

```bash
npm run sfx:test
```

```bash
node scripts/xuat.mjs KeywordSfxDemo out/sfx/KeywordSfxDemo.mp4
```

`scripts/xuat.mjs` render hình và tiếng WAV riêng rồi ghép bằng ffmpeg: MP4 do Remotion ghi thẳng bị tiếng chậm hơn hình
~43 ms (AAC không bù độ trễ đệm) — cách ghép này đo được lệch 0 ms. Thêm `--lufs -14` để chuẩn hoá cả bài.
