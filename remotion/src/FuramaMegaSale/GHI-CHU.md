# Video "Săn sale hàng hiệu trong resort 5 sao — Đà Nẵng Holiday Mega Sale 2026" — ghi chú dựng (v3, 05/12/2026)

**Nguồn:** 12 clip DJI trong thư mục Drive người dùng gửi (dọc 1728×3072, 60 fps).
- Lời nói dùng: c1 (đoạn 1, trước băng rôn Mega Sale), c8 (đoạn 3, lần nói trọn vẹn nhất), c9 + c10 (đoạn 4).
- Bỏ: c6, c7 (lần nói hỏng / nói lại: "Lại, lại, lại", "Bị lỗi rồi"), câu "Ok ok!" cuối c1.
- **Đoạn 2 kịch bản** ("Ngay lúc này, Đà Nẵng Holiday Mega Sale 2026… 300 thương hiệu… vào cửa miễn phí") **không có lần quay nào** → làm thành 5,5 s cảnh trám + chữ (không lời, nhạc nâng lên).
- Cảnh biển: `bien-goc.mp4` (người dùng gửi thêm vào Drive, flycam đường ven biển Võ Nguyên Giáp, 576×1024 → phóng lên 1080×1920 thành `bien.mp4`).
- Cảnh trám: c2, c3 (hội trường đông), c4 (băng rôn UP TO 70% OFF + thương hiệu), c5 (ALDO sale 50%), c11 (KRIK 99K), c12 (PRANO).

**Khuôn:** phong cách kênh mẫu @thaytranduc (phụ đề HOA condensed, keyword kem → cam, tiêu đề kim loại xanh) + PC15 (ghim vị trí), PC05 (số lớn), PC11 (bong bóng tin nhắn). Tiêu đề lớn chỉ trong 10 giây đầu.

**Độ dài:** 43,3 s.

## Dàn dựng (giây đầu ra)
| Giây | Hình | Chữ |
|---|---|---|
| 0–2,4 | Hội trường đông nghịt (c2) | Tiêu đề "Săn hàng hiệu / GIẢM TỚI 80%" |
| 2,4–7,6 | Thuý trước băng rôn Mega Sale (c1) | "Ngay trong / RESORT 5 SAO" |
| 7,6–13,1 | Băng rôn 70% (c4) → hội trường (c2) → ALDO (c5) → PRANO (c12), không lời | "Đà Nẵng Holiday / MEGA SALE 2026", ghim "Furama Resort · Đà Nẵng", "Hơn 300+ thương hiệu lớn", "Vào cửa / MIỄN PHÍ" |
| 13,1–16,0 | Thuý nói (quầy KRIK) | "Không chỉ / HÀNG HIỆU GIÁ HỜI" |
| 16,0–19,6 | Quầy KRIK 99K, đông khách (c11) | "Mua sắm + / NGHỈ DƯỠNG" |
| 19,6–23,3 | Thuý nói | "Nhiều nơi / RÉT BUỐT, Ô NHIỄM" |
| 23,3–26,7 | Flycam đường ven biển Võ Nguyên Giáp | Ghim "Cung đường tỷ đô · Nắng vẫn đẹp" |
| 26,7–30,1 | Hội trường (c3) | "Lễ hội liên tục / ĐẾN CUỐI NĂM" |
| 30,1–33,7 | Thuý nói (quầy Coolmate) | "Chỉ đến hết / 6/12" |
| 33,7–36,3 | Hội trường đèn chùm (c2) | "Tranh thủ / SĂN SALE NHÉ" |
| 36,3–37,3 | Thuý nói | — |
| 37,3–39,8 | Flycam đường ven biển | "Không gian nghỉ dưỡng / CUNG ĐƯỜNG TỶ ĐÔ" |
| 39,8–43,3 | Thuý nói | Bong bóng "Comment bên dưới để nhận thông tin" |

## Lời nói — chữ máy nghe đã sửa (Thuý nghe lại giúp)
Nhận giọng bằng Whisper large-v3. Đã sửa: "Thủy" → "Thuý", "giá hởi" → "giá hời", "rét bước" → "rét buốt".
Lời nói thật khác kịch bản một chút (phụ đề theo lời nói thật): "đến hết ngày 6 tháng 12" (không có "ngày mai"); "comment xuống bên dưới để em… gửi thông tin" thay cho "nhắn cho mình".

## Sửa ở v2 (người dùng báo "miệng không khớp lời")
- **Lỗi v1:** khoảng câm 5,5 s (đoạn 2) lấy hình đệm từ c1 8,3 s trở đi, nhưng c1 chỉ dài 11,2 s → hình đệm chỉ được 2,9 s, hình nói ngắn hơn tiếng 2,5 s → từ giây 7,6 trở đi miệng chạy trước lời. Đã đổi hình đệm sang c2 (đủ dài).
- Mọi mốc cắt đặt đúng biên khung hình (bội số 1/30 s) để hình và tiếng dài bằng nhau (1300 khung = 43,33 s).
- RNNoise trả giọng chậm ~21 ms → đọc sớm lên 21 ms để bù.
- Đã đo lại: giọng trong bản dựng khớp tiếng gốc của máy quay từng đoạn, lệch ≤ 3 ms.
- **Bài học:** đoạn đệm phải kiểm độ dài clip nguồn; sau khi ghép luôn so số khung hình với độ dài tiếng.

## Sửa ở v3 (người dùng báo "video cứ giật giật")
Đo độ khác giữa các khung liên tiếp, tìm ra 3 nguyên nhân:
1. **Clip gốc DJI tự đứng hình** vài chỗ 0,2–0,9 s (c2 6,42–6,72 / 11,60–12,02; c3 2,58–3,47 / 9,20–10,12 / 12,28–12,50; c4 4,35–4,58 / 8,57–8,92; c5 6,12–6,63). v2 cắt trúng c3 12,3 s (cảnh giây 27) và c2 11,6–12 s (cảnh giây 34).
2. **Cảnh trám cầm tay lia nhanh**, hạ 60 → 30 fps nên càng giật.
3. Mỗi cảnh trám được tua tới giữa clip → khung đầu bị lặp.

Cách sửa (`scripts/furama-sale/lam-tram.py`, danh sách `tram.json`): chống rung vidstab 2 lượt từ bản gốc 60 fps; cảnh cầm tay chạy chậm 0,5× (60 khung gốc → 30 khung đầu ra, mượt); cắt sẵn từng cảnh thành file riêng phát từ khung 0; né mọi chỗ đứng hình; zoom trôi của cảnh trám giảm còn 1 → 1,03. Phần nói (c1, c8, c9, c10) chống rung nhẹ, giữ tốc độ thật nên vẫn khớp tiếng.
**Bài học:** trước khi chọn cảnh trám, quét clip gốc tìm chỗ đứng hình; cảnh cầm tay quay 60 fps nên dùng chậm 0,5×.

## Âm thanh
Theo yêu cầu tách tiếng bên ngoài: giọng tách bằng mô hình **Demucs htdemucs** (tách giọng khỏi nhạc / nền hội trường) rồi **RNNoise** (bỏ tiếng ồn, đám đông còn sót). Đo ở chỗ ngừng nói: nền từ −24 dB còn khoảng −77 dB. Cảnh trám tắt tiếng gốc. Nhạc nền lo-fi tự tổng hợp (`scripts/nhac/tao-nhac-nen.py`, 100 bpm), thấp hơn giọng ~13 dB, nâng lên ở đoạn không lời. SFX bộ sfx-mau ở điểm cắt và lúc chữ hiện. Cả bài −14 LUFS.

## Dựng lại
```
# tách giọng (mỗi clip nói c1 c8 c9 c10)
python -m demucs --two-stems=vocals -n htdemucs -o tam public/nguon/furama-sale/c8-tieng.wav
ffmpeg -i tam/htdemucs/c8-tieng/vocals.wav -ar 48000 -ac 1 tam/v8.wav
python scripts/am-thanh/tach-giong.py tam/v8.wav public/nguon/furama-sale/c8-giong-tach.wav
# chống rung + cắt sẵn cảnh trám (tạo tram/*.mp4 và cN-on.mp4)
python scripts/furama-sale/lam-tram.py
# ghép lời + phụ đề, rồi xuất
python scripts/furama-sale/cat-giong.py scripts/furama-sale/phien-am.json
node scripts/xuat.mjs FuramaMegaSale out/furama-mega-sale-v3.mp4 --lufs -14
node scripts/xuat.mjs FuramaMegaSale-KhongNhac out/furama-mega-sale-v3-khong-nhac.mp4 --lufs -14
```
(Máy chạy sau proxy: đặt `REMOTION_BROWSER=<đường dẫn chrome có sẵn>` để trình duyệt tin chứng chỉ khi tải font.)
