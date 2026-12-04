# Xưởng dựng video Remotion (dự án mẫu)

Dựng video bằng code (React). Claude viết cảnh, bạn xem và duyệt trong Studio.

## Ba việc hay làm

| Việc | Cách làm |
|---|---|
| Xem / tua video đang dựng | Nhấp đôi `MO-STUDIO.bat` → trình duyệt mở `http://localhost:3000` |
| Tách phụ đề tiếng Việt từ video | Kéo thả file video vào `PHIEN-AM.bat` → ra `public/phu-de/<ten>.json` và `.srt` |
| Xuất video | `npx remotion render <TenComposition> out/<ten>.mp4` |

## Đã cài

- Remotion 4.0.530 (khoá cứng phiên bản — nâng cấp bằng `npm run upgrade`, đừng cài lẻ từng gói)
- Gói hiệu ứng: transitions, google-fonts, layout-utils, noise, motion-blur, light-leaks,
  animation-utils, shapes, sfx, captions, media
- Whisper chạy trên máy: whisper.cpp 1.9.2 + mô hình `large-v3-turbo` (tiếng Việt), trong `whisper.cpp/`.
  Tải về khi cài (~1,6 GB). Tốc độ tham khảo: CPU i5 đời 14 xử lý 66 giây giọng trong 49 giây.
- FFmpeg (đo độ to LUFS, chuyển mã) — trình cài kiểm tra và cài nếu thiếu

## Thư viện âm thanh hiệu ứng (bộ 40 + bộ 60 ngoài = 100 file, 92 âm khác nhau)

Xem `docs/sfx-guide.md`. Nghe thử: composition `SfxAudition` (bộ 40), `SfxAuditionExternal` (bộ 60). Demo: `KeywordSfxDemo`, `KeywordSfxDemo2`. Xuất video không lệch tiếng: `node scripts/xuat.mjs <Comp> <out.mp4>`.

## Keyword kit (100 preset · 30 kiểu chữ · 20 cách phối)

Xem `docs/keyword-kit-guide.md`. Chọn mẫu theo ID: composition `KeywordPopup-Doc` / `-Ngang` / `-Vuong`. Bảng mẫu: `KK-BangPhoi`, `KK-BangMau`, `KK-BangKieuChu`, `KK-BangKho`. Kiểm tự động: `KK-KiemTraBoCuc`. Demo: `KeywordKitDemo`.

## Quy ước thư mục

- `public/nguon/` — video, ảnh, nhạc gốc chép vào để dựng (không đưa vào git vì nặng)
- `public/phu-de/` — phụ đề do `PHIEN-AM.bat` sinh ra
- `src/` — code các cảnh; mỗi video một thư mục con
- `out/` — video đã xuất

Nên bật git (`git init`) để mỗi lần sửa là một mốc, quay lại bản cũ được.

## Giấy phép

Remotion miễn phí cho cá nhân và doanh nghiệp tối đa 3 người; đông hơn phải mua Company License.
Xem https://github.com/remotion-dev/remotion/blob/main/LICENSE.md

## Xuất video

Dùng `XUAT-VIDEO.bat` hoặc `node scripts/xuat.mjs <Comp> <out.mp4> --lufs -14`. Đừng dùng `npx remotion render` thẳng ra MP4: tiếng sẽ chậm hơn hình ~43 ms.
