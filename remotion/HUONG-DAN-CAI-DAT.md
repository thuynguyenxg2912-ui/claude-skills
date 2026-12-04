# BỘ EDIT VIDEO TN — Dựng video bằng Claude + Remotion

Phiên bản 1.0 · 11/2026 · Đóng gói và chia sẻ bởi **Thiện Nguyễn Vinhomes**

Bộ này biến Claude thành một biên tập viên video: bạn đưa footage, Claude cắt, thêm phụ đề tiếng Việt, chữ nổi, âm hiệu ứng, nhạc nền, rồi xuất MP4 cho TikTok, Reels hoặc YouTube.

---

## ⚡ Cài nhanh: để Claude tự cài

Nếu bạn đã có **Claude Code** (tab Code trong Claude desktop), chỉ cần:
1. Giải nén file zip này.
2. Mở Claude Code, gõ: *"Cài giúp mình bộ này theo file HUONG-DAN-CAI-DAT.md trong thư mục [đường dẫn vừa giải nén]"*.
3. Bấm **Cho phép** mỗi khi Claude hỏi quyền cài Node.js, FFmpeg hoặc chép file.

Claude sẽ tự làm từ bước 2 đến bước 5 bên dưới. Phần hướng dẫn chi tiết phía sau chỉ để tra cứu khi cần.

---

## 1. Trong bộ có gì

| Thư mục | Nội dung |
|---|---|
| `skills/remotion-cinematic-editor` | Skill chính: quy trình dựng, phụ đề tiếng Việt, keyword, âm thanh, chuẩn âm lượng, nghiệm thu. Có thêm **kiểu storytelling** (tâm sự, đời sale, kể chuyện có slow motion) và kinh nghiệm dựng flycam cắt theo nhạc |
| `skills/remotion-keyword-phong-cach` | 40 phong cách chữ nổi PC01–PC40 (neon, vàng sang, số khổng lồ, thẻ giá, bảng xếp hạng…) kèm âm hiệu ứng |
| `du-an-remotion` | Dự án Remotion dựng sẵn: keyword kit (100 mẫu · 30 kiểu chữ · 20 cách phối), thư viện 100 âm hiệu ứng, phiên âm tiếng Việt chạy trên máy, lệnh xuất video chuẩn −14 LUFS |

**Video xem trước 40 phong cách chữ:** file `Xem-mau-40-kieu-chu-noi_720p.mp4` nằm cùng thư mục Drive với bộ này.

---

## 2. Cần có trước (Windows)

| Phần mềm | Cách cài |
|---|---|
| Claude (gói Pro trở lên) + **Claude Code** | Tải Claude desktop tại claude.ai/download, dùng tab **Code** |
| Node.js bản LTS | nodejs.org → tải bản LTS → Next liên tục |
| FFmpeg | Mở PowerShell, gõ: `winget install Gyan.FFmpeg` |

Máy nên còn trống **từ 5 GB** (dự án, thư viện và mô hình phiên âm).

---

## 3. Cài đặt (khoảng 10 phút)

**Bước 1 — Đặt dự án đúng chỗ.** Chép thư mục `du-an-remotion` ra ổ C, đổi tên thành `REMOTION` để có đường dẫn đúng là `C:\REMOTION`. Skill được viết theo đường dẫn này, nên đừng đổi chỗ khác.

**Bước 2 — Cài thư viện.** Mở PowerShell rồi gõ:
```
cd C:\REMOTION
npm ci
```

**Bước 3 — Cài skill.** Chép 2 thư mục trong `skills\` vào:
```
C:\Users\<tên-máy-bạn>\.claude\skills\
```
Nếu thư mục `.claude\skills` chưa có, bạn tự tạo. Khởi động lại Claude.

**Bước 4 (nên làm) — Cài skill chính thức của Remotion** để Claude tra cứu đúng API:
```
npx skills add remotion-dev/skills
```

**Bước 5 — Thử.** Nháy đúp `C:\REMOTION\MO-STUDIO.bat`. Trình duyệt mở `http://localhost:3000`. Chọn mục `PhongCach-BoSuuTap` để xem 40 phong cách chữ chạy thật.

---

## 4. Dùng hằng ngày

Mở Claude Code tại thư mục `C:\REMOTION`, rồi nói tự nhiên:

- *"Dựng video này thành Reels 9:16, phụ đề tiếng Việt, keyword nhiều"* (kèm đường dẫn video)
- *"Dựng kiểu storytelling, nhạc ấm"*
- *"Dùng PC06 vàng sang cho các con số"*
- *"Cắt flycam này theo nhạc, chữ nổi khớp phách"*

**3 tệp bấm nhanh trong `C:\REMOTION`:**

| Tệp | Việc |
|---|---|
| `MO-STUDIO.bat` | Mở Studio để xem và tua video đang dựng |
| `PHIEN-AM.bat` | Kéo thả video vào → ra phụ đề tiếng Việt (`public/phu-de/`). Lần đầu tự tải mô hình ~1,6 GB |
| `XUAT-VIDEO.bat` | Xuất MP4 hoàn chỉnh, âm lượng chuẩn −14 LUFS, tiếng khớp hình |

**Quy ước:** video, ảnh, nhạc gốc để vào `public/nguon/`, video xuất ra nằm ở `out/`.

---

## 5. Mẹo để ra video đẹp

- Quay **dọc 9:16**, 30 fps hoặc 60 fps nếu muốn slow motion mượt.
- Nhạc nền nên lấy từ **Pixabay Music** (miễn phí, dùng thương mại được). Không dùng nhạc hit có bản quyền.
- Trước khi xuất bản cuối, nhờ Claude *"soát chữ bằng bảng khung hình"* để bắt lỗi chữ rớt dòng hoặc che mặt.
- Claude không nghe được âm thanh, chỉ đo được. Bạn nên tự nghe lại bản cuối.

---

## 6. Gặp lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `npm` không nhận lệnh | Cài lại Node.js, đóng và mở lại PowerShell |
| Xuất video bị báo đầy ổ C | Nói với Claude: *"đặt TEMP sang ổ D rồi xuất lại"* |
| Phụ đề sai tên riêng, con số | Bình thường với máy phiên âm. Nhờ Claude soát lại hoặc tự sửa trong file `.srt` |
| Studio không mở | Kiểm tra cửa sổ đen của `MO-STUDIO.bat` có báo lỗi không, chụp gửi Claude |

---

## 7. Giấy phép

- **Remotion:** miễn phí cho cá nhân và công ty tối đa 3 người; đông hơn cần mua Company License (remotion.dev/license).
- **Âm hiệu ứng:** Kenney và OpenGameArt (CC0), cùng các âm tự tổng hợp. Dùng thương mại được, chi tiết trong `public/audio/*/LICENSES.md` và `SOURCES-AND-LICENSES.md`.
- **Font:** Be Vietnam Pro, Lora, Source Code Pro (OFL) và Roboto Slab (Apache 2.0). Dùng thương mại được.
- Bộ skill chia sẻ để dùng cá nhân. Vui lòng không bán lại.

---

*Cần hỗ trợ cài đặt? Nhắn Thiện Nguyễn Vinhomes trên Facebook.*
#thiennguyenvinhomes
