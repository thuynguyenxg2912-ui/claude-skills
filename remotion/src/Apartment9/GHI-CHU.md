# Video "Tòa apartment 9 phòng studio — thu gần 85 triệu/tháng, chủ nhà còn lại bao nhiêu?" — ghi chú dựng (v2, 06/12/2026)

**Nguồn:** thư mục Drive người dùng gửi (id 1mzZzNFR0OL-gOgX9WcAm0pajVIHX_2yA): 18 clip DJI dọc 1728×3072, 60 fps. Danh sách id: `public/nguon/apartment-9/ten.tsv`.
- Nói trước máy: c9 (hook), c10 (vận hành từ đầu 2024), c17 (bài toán kinh doanh), c11 (không chỉ nhìn doanh thu), c13 (đầu tư không đơn giản), c18 (kêu gọi + ký tên).
- **Chỉ có giọng** (máy quay phòng/phố): c6 (nội thất, bếp), c14 (vị trí, vỉa hè), c16 (tiếng ồn công trình), c8 (giá thuê, doanh thu, mùa cao điểm, chi phí) → trám cảnh hết.
- Không có lời: c1–c5, c15 (phố, lối vào Hi Home, công trình bên cạnh, xe đẩy cà phê vỉa hè), c7 (phòng ngủ, có câu giá thuê nói dở) → làm cảnh trám.
- Bỏ: c12 (lần quay trước của c13, vấp "đều đoạn"), c7 phần lời (bản c8 đủ hơn).
- c8 có câu "chi phí như là **điện, nước,** sale…" rồi lại nói "chưa bao gồm điện nước" → cắt 2 từ "điện, nước," cho khớp kịch bản.
- Thứ tự theo kịch bản; lời thoại giữ như lúc nói. Độ dài 142,2 s.

## Hình
- A-roll: thu 1080×1920 30 fps → **trang điểm tự nhiên** `scripts/mau/trang-diem-tu-nhien.py` (Face Landmarker: mịn da giữ kết cấu, sáng mặt, sáng quầng mắt, môi hồng đất, má hồng nhẹ; không đổi dáng mặt, không làm tối nền). Mô hình: storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task. Máy cloud cần `apt-get install libegl1 libgles2`.
- Cảnh trám: 29 cảnh, kế hoạch trong `scripts/apartment-9/cat-giong.py` (TRAM), cắt bằng `lam-tram.py`. Script tự kiểm: đoạn chỉ giọng không hở hình.

## Âm thanh
Demucs htdemucs → RNNoise cho mọi đoạn nói (bỏ tiếng xe, phố, công trình). Cảnh trám tắt tiếng gốc. Nhạc nền tự tổng hợp 92 bpm, thấp hơn giọng ~13 dB. Cả bài −14 LUFS.

## Chữ máy nghe đã sửa (Whisper turbo trên giọng đã tách)
"lội thất"→"nội thất", "khách về nưu trú"→"khách thuê lưu trú", "lò ví sóng"→"lò vi sóng", "máy rặt"→"máy giặt", "những cây thực tế"→"những con số thực tế", "giao động"→"dao động", "toạn phòng"→"dọn phòng", "rật rộn xấy"→"giặt sấy", "bài toán viên danh"→"bài toán kinh doanh", "Đồng tư"→"Đầu tư", "cân hộ cho tuê"→"căn hộ cho thuê", "thì nghĩ rằng"→"Thuý nghĩ rằng", "lên đi khảo sát"→"nên đi khảo sát", "để chúng có thể"→"để Thuý có thể", "về trường"→"về thị trường", "giá thu"→"giá thuê".

## Dựng lại
```
# tải: drive.usercontent.google.com/download?id=<id>&export=download&confirm=t  (c1..c18.mov theo ten.tsv)
for c in c6 c8 c9 c10 c11 c13 c14 c16 c17 c18: ffmpeg -i $c.mov -vn -ac 1 -ar 48000 $c-tieng.wav
python -m demucs --two-stems=vocals -n htdemucs -o tam public/nguon/apartment-9/$c-tieng.wav
ffmpeg -i tam/htdemucs/$c-tieng/vocals.wav -ar 48000 -ac 1 v.wav && python scripts/am-thanh/tach-giong.py v.wav public/nguon/apartment-9/$c-giong-tach.wav
bash scripts/apartment-9/lam-a-roll.sh face_landmarker.task
python scripts/apartment-9/cat-giong.py scripts/apartment-9/phien-am.json   # → lam-viec.mp4, giong.wav, loi-noi.json, tram.json
python scripts/apartment-9/lam-tram.py
python scripts/nhac/tao-nhac-nen.py public/nguon/apartment-9/nhac-nen.wav 150 92
node scripts/xuat.mjs Apartment9 out/apartment-9-v1.mp4 --lufs -14
```
(Máy cloud: REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome.)

## v2 (người dùng góp ý v1)
- **Lệch tiếng–hình nửa sau video:** đoạn chỉ giọng lấy hình đệm từ c10-on (10,7 s) nhưng đoạn c8 dài 14,3 s / 11,7 s → ffmpeg trim hụt 4,5 s, hình trôi sớm dần so với tiếng. Sửa: hình đệm từ c18-on (28,9 s), cắt theo số khung (start_frame/end_frame) + tpad chốt đúng độ dài từng đoạn → lam-viec.mp4 đúng 4265 khung = độ dài tiếng.
- **Chữ che mặt đoạn đầu:** mặt ở c9 nằm thấp (y 1226–1394) đúng chỗ phụ đề y 1290 → phụ đề đoạn c9 xuống y 1465. Đo mặt mọi clip A-roll, dời các khung PC22/PC28/PC33/PC34/keyword ra khỏi vùng mặt; đẩy cận giữ mặt tại chỗ (dich = mat).
