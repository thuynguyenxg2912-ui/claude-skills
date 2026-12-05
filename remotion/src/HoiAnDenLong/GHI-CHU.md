# Video "Tối cuối tuần ở Hội An mùa lễ hội đèn lồng" — ghi chú dựng (v1, 05/12/2026)

**Nguồn:** 8 clip DJI trong thư mục Drive người dùng gửi (quay dọc 1728×3072, 60 fps). Clip 6 (70 s) là lời Thuý nói trước máy; 7 clip còn lại là cảnh phố, đèn lồng, đám đông (chỉ có tiếng ồn, không lời).

**Khuôn:** phong cách kênh mẫu @thaytranduc (phụ đề HOA condensed nghiêng, keyword kem → cam, tiêu đề kim loại xanh) + PC11 (bong bóng tin nhắn), PC15 (ghim vị trí). Tiêu đề lớn chỉ trong 10 giây đầu.

**Độ dài:** 65,6 s (lời gốc 69,4 s). Chỉ cắt 2 chỗ ngập ngừng (trước "Đây cũng là…", trước "Nếu như mọi người…") và câu cuối "Rồi ok thế thôi".

## Dàn dựng (giây đầu ra, xấp xỉ)

| Giây | Hình | Chữ |
|---|---|---|
| 0–3,5 | Đèn lồng hình người (clip 2) | Tiêu đề "Chỉ mất / 30 PHÚT TỪ ĐÀ NẴNG" |
| 3,5–8,0 | Thuý nói (ghim hiện 4,6–6,8) | Ghim vị trí "Phố cổ Hội An · Tối cuối tuần" |
| 8,0–11,6 | Khinh khí cầu đèn lồng HAILAF (clip 1) | "Lễ hội đèn lồng quốc tế / 2026" (kim loại xanh) |
| 13,6–19,0 | Chợ đèn lồng (clip 3) → nhà vàng đèn lồng (clip 4) | "Mang đầy / DI SẢN" |
| 20,7–22,9 | Thuý nói | Bong bóng tin nhắn "Về miền Trung có buồn không?" |
| 24,3–26,1 | Thuý nói | "Chia sẻ thật là / KHÔNG HỀ!" |
| 28,4–31,2 | Thuý nói | "Cứ 1–2 tháng / MỘT LỄ HỘI" |
| 31,2–39,7 | Đông người xem biểu diễn (clip 7) → quán trang trí Giáng sinh (clip 5) | "NĂM MỚI", "GIÁNG SINH" |
| 43,0–48,6 | Khách trên phố (clip 3) → đám đông (clip 8) | "Khách quốc tế / VÀ TRONG NƯỚC" |
| 55,1–56,9 | Thuý nói | "Không chỉ du lịch / NGHỈ DƯỠNG" |
| 56,9–59,4 | Phố đèn lồng (clip 4), che người lạ đi sát máy | — |
| 63,7–65,6 | Thuý nói | "Đà Nẵng luôn / CHÀO ĐÓN MỌI NGƯỜI" |

## Lời nói — chữ máy nghe chưa chắc (cần Thuý duyệt)
Nhận giọng bằng Whisper (turbo + large-v3, soát chéo). Đã sửa theo ý đoán, Thuý nghe lại giúp:
- 0:18 "…đầy một **sắc màu rực rỡ** như thế này" (máy nghe "sắc sực sỡ" / "sức sừng rỡ")
- 0:49 "Và thậm chí là **đối với Thuý** cảm nhận Đà Nẵng…" (máy nghe "Đảng Bới Thúy" / "đảm bảo Thúy")
- 0:47 "khách quốc tế và **khách trong nước**" (máy nghe thêm chữ "cư")
- Tên: viết "Thuý".

## Âm thanh
**v2 (theo yêu cầu "tách âm thanh bên ngoài"):** giọng được tách khỏi tiếng phố, gió, đám đông bằng RNNoise (`scripts/am-thanh/tach-giong.py`), cắt rền trầm dưới 100 Hz, nén nhẹ; cảnh trám tắt tiếng gốc. v1 chỉ lọc ồn nhẹ. Nhạc nền lo-fi tự tổng hợp (không bản quyền bên thứ ba), thấp hơn giọng ~13 dB. Âm hiệu ứng lấy từ bộ sfx-mau ở điểm cắt cảnh và lúc chữ hiện. Cả bài chuẩn −14 LUFS. Bản không nhạc để thêm nhạc trong app TikTok.

## Caption gợi ý
Tối cuối tuần ở Hội An, chỉ 30 phút từ Đà Nẵng 🏮
Đang là tuần lễ hội đèn lồng quốc tế 2026, phố cổ rực rỡ đèn lồng, khách trong nước và quốc tế đông vui.
Nhiều người hỏi Thuý về miền Trung có buồn không? Không hề nhé, cứ 1–2 tháng lại có một lễ hội!
Cuối năm này anh chị muốn tìm nơi dừng chân, nghỉ dưỡng thì ghé Đà Nẵng nha.
#hoian #danang #lehoidenlong #nghiduong #nguyenthuybds

## Dựng lại
```
python scripts/am-thanh/tach-giong.py public/nguon/hoi-an-den-long/c6-tieng.wav public/nguon/hoi-an-den-long/c6-giong-tach.wav
python scripts/hoi-an/cat-giong.py <phien-am-large-v3.json>   # cắt giọng + sinh phụ đề
node scripts/xuat.mjs HoiAnDenLong out/hoi-an-den-long-v3.mp4 --lufs -14
```
