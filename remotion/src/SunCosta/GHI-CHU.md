# Video "Sun Costa Residence — cách biển Mỹ Khê 3 phút đi bộ, tiến độ thực tế" — ghi chú dựng (v1, 06/12/2026)

**Nguồn:** thư mục Drive người dùng gửi: 16 clip DJI (dọc 1728×3072, 60 fps) + 6 ảnh.
- Nói trước máy: c4 (hook), c5 (khởi công, cất nóc, Vương Thừa Vũ – Hồ Nghinh), c8 (sold out, 42 năm, câu hỏi), c15 (kêu gọi).
- **Chỉ có giọng** (máy quay công trình, không thấy người nói): c2 0–19 s (tháng 12/2026, CENTRAL, lắp kính, nội thất, bàn giao), c16 (quỹ đất khan hiếm, dòng tiền; máy để trong túi) → trám cảnh hết.
- Bỏ: c3 đầu (dặn người quay), c6 (câu dở "dòng tiền đều đặn…", đã có bản đủ ở c16), c7 (nói chuyện ngoài lề). c15 dừng ở "…hàng tháng", phần sau "thì anh chị hãy…" nói dở.
- **Đoạn kịch bản không có lần quay**: "Thuý nghĩ điều khiến quý khách hàng quan tâm nhất… thời điểm nhận nhà… tâm điểm du lịch Mỹ Khê" → 4,6 s cảnh biển + chữ, nhạc nâng lên.
- **6 ảnh phối cảnh là của dự án "Sun Saphia Residence"** (ghi rõ trên bản đồ, watermark SRT, 1 tòa tháp) — KHÁC dự án Sun Costa → không dùng.
- Cảnh trám: c1, c2, c3, c6, c7, c10, c11 (công trình), c12 (đường biển), c13, c14 (biển Mỹ Khê). Quét freezedetect: không có chỗ đứng hình.

**Khuôn:** kênh mẫu @thaytranduc + PC15 (ghim), PC05 (42 năm), PC39 (câu hỏi), PC11 (comment). Tiêu đề lớn chỉ trong 10 giây đầu. Độ dài 63,0 s.

## Lời nói — chữ máy nghe đã sửa
Whisper large-v3 (máy nhầm câu khi nhiễu, c15 phải chạy không gợi ý). Sửa: "tá tháp" → "tòa tháp", "cất lóc/kết nóc" → "cất nóc", "Vương Thủ Vũ" → "Vương Thừa Vũ", "hoàn bất" → "hoàn tất", "nắp kính" → "lắp kính", "lộ thất" → "nội thất", "Suncota" → "Sun Costa", "show out bảng hà" → "sold out bảng hàng", "nhà hông tư" → "nhà đầu tư", "quy đất" → "quỹ đất", "Lời anh chị" → "Nếu anh chị".
Lời thật khác kịch bản: hook nói "3 phút di chuyển" (phụ đề theo lời nói, tiêu đề vẫn "3 phút đi bộ" như c8).

## Âm thanh
Demucs htdemucs → RNNoise cho mọi đoạn nói; nền chỗ ngừng nói từ −25 dB xuống dưới −55 dB. Cảnh trám tắt tiếng gốc. Nhạc nền tự tổng hợp 96 bpm, thấp hơn giọng ~13 dB. Cả bài −14 LUFS. Đã đo khớp tiếng–miệng: lệch ≤ 10 ms.

## Dựng lại
```
# tải: drive.usercontent.google.com/download?id=<id>&export=download&confirm=t  (c1..c16.mov, anh1..6.jpg)
for c in c4 c5 c2 c8 c16 c15: ffmpeg -i $c.mov -vn -ac 1 -ar 48000 $c-tieng.wav
python -m demucs --two-stems=vocals -n htdemucs -o tam public/nguon/sun-costa/$c-tieng.wav
ffmpeg -i tam/htdemucs/$c-tieng/vocals.wav -ar 48000 -ac 1 v.wav && python scripts/am-thanh/tach-giong.py v.wav public/nguon/sun-costa/$c-giong-tach.wav
python scripts/sun-costa/lam-tram.py
python scripts/sun-costa/cat-giong.py scripts/sun-costa/phien-am.json
python scripts/nhac/tao-nhac-nen.py public/nguon/sun-costa/nhac-nen.wav 64 96
node scripts/xuat.mjs SunCosta out/sun-costa-v1.mp4 --lufs -14
```
(Máy cloud: REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome để tải font qua proxy.)
