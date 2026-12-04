# Keyword kit — 100 preset · 30 kiểu chữ · 20 cách phối

Nguồn: gói `Keyword-Popup-100-Styles-30-Pairings-20.zip` (bản giải nén giữ ở `tai-nguyen-keyword/`, ngoài git).
Gói ghi rõ chưa từng render Remotion / chưa xem trên trình duyệt — mọi kiểm tra dưới đây làm trên dự án này.

## Có gì, ở đâu

| Thứ | Vị trí |
|---|---|
| Catalog gốc (không sửa) | `src/keyword-kit/catalog/templates-100.json`, `typography-30.json`, `pairings-20.json` |
| Bộ đăng ký + kiểm tra + vá | `src/keyword-kit/dang-ky.ts` — `layPreset(id)`, `layKieuChu(id)`, `rolesCua(id)` |
| Font cục bộ + giấy phép | `public/fonts/keyword-kit/` (Be Vietnam Pro, Lora, Source Code Pro — OFL; Roboto Slab — Apache 2.0; `FONT-SOURCES.json`) |
| Tải font | `src/keyword-kit/font.ts` — đăng ký tên `KK …`, chặn render tới khi đủ 9 mặt font, không cần mạng |
| Chuyển động | `src/keyword-kit/dong-co.ts` (từ engine.ts của gói, đã sửa) |
| Bố cục theo khung | `src/keyword-kit/bo-cuc.ts` — đo chữ thật, ngắt dòng cân bằng, dàn hàng, ngưỡng cỡ chữ |
| Component | `src/keyword-kit/KeywordPopup.tsx` |
| Nối âm thanh | `src/keyword-kit/am-thanh.ts` — `cueAmKeyword()` → `SfxCue` cho `<SfxTrack>` |

## Dùng trong video

```tsx
import { KeywordPopup } from "../keyword-kit/KeywordPopup";
import { cueAmKeyword } from "../keyword-kit/am-thanh";

<Sequence from={120} durationInFrames={105}>
  <KeywordPopup
    presetId="P07"                 // K001–K100 hoặc P01–P20
    styleId="T15"                  // (tuỳ) ép một kiểu chữ cho mọi lớp
    textByRole={{ eyebrow: "TẬP TRUNG VÀO", headline: "SỞ THÍCH THẬT", support: "..." }}
    durationInFrames={105}         // TRUYỀN độ dài cue — phần thoát và co nhịp dựa vào nó
    transparent                    // đè lên footage
    nenDo="auto"                   // nền đỡ chữ khi transparent (tắt: false)
    accent="#FFC83D"               // đổi màu nhấn cho cả video
    neo="giua" lechY={-120}        // giua | tren | duoi + lệch px
    cuongDo="balanced"             // subtle | balanced | rich
  />
</Sequence>

// một cue âm cho cả cụm, thời gian toàn video
const cue = cueAmKeyword({ id: "kw-1", presetId: "P07", batDauFrame: 120, fps: 30, durationInFrames: 105 });
<SfxTrack cues={[cue!]} />
```

- **Role thật khác nhau theo mẫu:** 80 mẫu `eyebrow/headline/support`; 10 mẫu so sánh `option-a/option-b/support`;
  10 mẫu bước `step-1/2/3`; P06 thêm `unit`; P13 thêm `chapter-number`; **P09 đã đổi thành `option-a/option-b`**.
  Xem bằng `rolesCua("P09")`. Role không truyền thì giữ chữ minh hoạ của catalog — nhớ thay hết.
- `"\n"` trong chữ = ép xuống dòng; còn lại bố cục tự ngắt cân bằng.
- **Mỗi video:** 1–2 họ font, 2–3 preset chính, một màu nhấn. Demo dùng P01/P07/P12/P06/P19/P17 với T01·T15·T19 cùng
  Be Vietnam Pro, `accent` chung.

## Âm thanh

`sound.family` trong catalog chỉ là gợi ý → `cueAmKeyword` đổi sang sự kiện của hệ SFX:
pop → `keyword.pop`, whoosh → `keyword.slide`, click → `list.item`, paper → `document.reveal` **chỉ khi** `coTaiLieu: true`
(mặc định im), none (trích dẫn/lời kết) → im. Ghi đè bằng `event` (vd. `"title.major"`, `"result.positive"`,
`"number.reveal"`, `"cta.reveal"`) hoặc `soundId` (tra `sfx-catalog*.json`). Không bao giờ dùng âm bước chân cho chữ.

`visualAccentMs` của catalog ghi cứng 460 ms cho cả 120 mẫu → **đã tính lại** cho từng mẫu (`accentMs`): lớp chính đầu tiên
theo thứ tự đọc, lúc chuyển động đạt ~95%. `audioStartMs = cueStartMs + accentMs − syncPointMs` (do SfxTrack trừ).
Đo trên demo: 6 cụm, mỗi cụm một tiếng, lệch −5…+8 ms so với điểm nhấn hình. Vẫn cần chỉnh theo lời nói thật.

## Đã sửa so với mã/catalog của gói

- Thời gian tính theo độ dài cue thật (mã gốc dùng `durationMs` cố định → cắt cue ngắn là mất phần thoát);
  cue ngắn thì co delay/entrance để dòng cuối kịp hiện và đứng yên ≥ 700 ms; phần thoát về 0 đúng frame cuối.
- Chữ phụ chuyển động bằng ½ chữ chính; `subtle` bỏ blur/tilt.
- Viền chữ tỉ lệ theo cỡ chữ (1,4 px cố định quá mảnh ở 1080p).
- Bố cục: mẫu gốc scale một vùng 900×900 → chữ phụ 25 px ≈ 25 px thật trên video dọc (không đọc nổi).
  Nay có ngưỡng cỡ tối thiểu theo vai trò × tỷ lệ (dọc: tiêu đề 80, nhãn 34, giải thích 40 px), đo chữ bằng font thật,
  ngắt dòng cân bằng (không mồ côi), dàn hàng để lớp cao lên đẩy lớp dưới xuống, trang trí bám theo.
- Tên font trùng "Be Vietnam Pro" của Google Fonts → đăng ký `KK …`; weight chọn đúng file có thật (tránh giả đậm).
- Vá cấu trúc 5 cách phối (lý do ghi trong `VA_PHOI`): P02 tiêu đề 900 · P06 số + đơn vị sát nhau, đơn vị đậm ·
  P08 dòng viền 50 px · P09 hai vế cùng cấp · P13 số chương nổi bật.

## Xem, kiểm, render

| Composition | Dùng để |
|---|---|
| `KeywordPopup-Doc` / `-Ngang` / `-Vuong` | Xem một preset theo ID (đổi `presetId`, `textByRole`, `styleId`… trong ô Props của Studio), có âm |
| `KK-BangPhoi` (`tyLe`), `KK-BangMau` (`tu` 0/25/50/75), `KK-BangKieuChu`, `KK-BangKho` (`tyLe`) | Bảng mẫu tĩnh, khung nét đứt = hộp từng lớp |
| `KK-KiemTraBoCuc` | Kiểm tự động 120 preset × 3 tỷ lệ × (chữ gốc, chữ dài 2,2×): chồng lớp, ra khung, tràn, tiêu đề > 3 dòng |
| `KeywordKitDemo` | Demo dọc 24 s, 6 cụm, có âm — **chưa đồng bộ giọng nói** |

```bash
npx remotion still KK-BangPhoi out/kk/phoi-doc.png --props='{"tyLe":"doc"}'
```

```bash
npx remotion still KK-KiemTraBoCuc out/kk/kiem-tra-bo-cuc.png
```

```bash
node scripts/xuat.mjs KeywordKitDemo out/kk/KeywordKitDemo.mp4 --lufs -14
```

Kết quả kiểm lần cuối: 720 trường hợp, 0 chồng lớp, 0 ra khung, 0 tràn; 33 cảnh báo "tiêu đề 4–6 dòng" chỉ ở nhóm trích dẫn
(K071–K080, P11) khi chữ dài 2,2× — trích dẫn dài thì rút gọn chữ, đừng ép nhỏ.
