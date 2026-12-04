---
name: remotion-keyword-phong-cach
description: Bộ 40 phong cách keyword popup (PC01–PC40) + âm hiệu ứng hiện đại to rõ cho video Reels/TikTok dọc dựng bằng Remotion ở C:\REMOTION. Dùng khi người dùng nói "dùng PC05", "keyword kiểu neon / vàng sang / số lớn / hộp đỏ / thẻ giá / bảng xếp hạng…", "thêm keyword như mẫu", "hiệu ứng chữ như TikTok/CapCut", "âm keyword to lên", hoặc khi dựng video có chữ nổi theo lời nói. Đi cùng skill remotion-cinematic-editor.
---

# Bộ phong cách keyword PC01–PC40

> **Vị trí dự án:** trên máy Windows của người dùng là `C:\REMOTION` (cài theo `remotion/HUONG-DAN-CAI-DAT.md`). Trong repo `claude-skills` (phiên cloud), cùng dự án nằm ở thư mục `remotion/` — mọi đường dẫn `C:\REMOTION\...` bên dưới hiểu là `remotion/...`.

Dự án: `C:\REMOTION` (Remotion 4.0.530). Mọi thứ đã cài sẵn, chỉ việc dùng.

| Thứ | Ở đâu |
|---|---|
| Danh mục + cách gọi | `C:\REMOTION\docs\keyword-phong-cach.md` — **đọc trước** |
| Code PC01–PC20 | `src/keyword-mix/phong-cach.tsx` (kèm công cụ chung: `GoPhong`, `VietTay`, `TuMo`, `SaoChoi`, `Khung`…) |
| Code PC21–PC40 | `src/keyword-mix/phong-cach-2.tsx` |
| Tra theo mã | `layPhongCach("PC05")` trong `src/keyword-mix/danh-muc.ts` |
| Âm hiệu ứng to rõ | `<AmKeyword>` trong `src/keyword-mix/am-keyword.tsx`, âm ở `public/audio/sfx-hien-dai/` |
| Trộn chữ TikTok + nền punch-in + phụ đề karaoke nhỏ | `src/keyword-mix/KeywordMix.tsx` |
| Video mẫu + bảng ảnh 40 kiểu + bảng chọn nhanh cho BĐS | `remotion/docs/mau-40-kieu-chu/` (README.md, bang-40-kieu.jpg) — mở ảnh để nhìn hình dáng trước khi chọn |
| Xem tất cả mẫu | Studio → `PhongCach-BoSuuTap`; video `xem-mau-40-phong-cach_720p.mp4` trong gói cài |

## Cách dùng trong một video

```tsx
import { layPhongCach } from "../keyword-mix/danh-muc";
import { AmKeyword } from "../keyword-mix/am-keyword";
const P = layPhongCach("PC05");
<Sequence from={tu} durationInFrames={den - tu}>
  <P.C chu={{ chinh: "180", nhan: "vốn ban đầu", so: 180, donVi: "triệu" }} soFrame={den - tu} y={720} />
</Sequence>
<AmKeyword fps={30} diem={[{ tai: tu + 4, suKien: P.suKien }]} />
```

- `chu`: `chinh` (bắt buộc) · `phu` (dòng viết tay) · `ma` (chữ mờ phía sau) · `nho[]` (từ vệ tinh / mục danh sách) ·
  `so` + `donVi` (đếm số) · `nhan` (nhãn nhỏ). Bảng trong docs ghi mẫu nào dùng trường nào.
- `tu`/`den` neo vào **mốc từng từ Whisper** (hàm `k(clip, "từ")` trong timeline của video). Chữ hiện đúng lúc nói.
- Mỗi cụm dài tối thiểu ~1 giây (30 frame) để kịp gõ chữ + xoá ngược khi thoát.

## Quy tắc bắt buộc

0. **Không chạy phụ đề suốt video.** Người dùng chỉ muốn keyword hiện ở chỗ quan trọng, phần còn lại hình sạch.
   Không đặt `<PhuDe>`/`<PhuDeNho>` trừ khi được yêu cầu rõ (file `.srt` riêng vẫn xuất được).
1. **Chữ lấy đúng lời người nói.** Không bịa số liệu, số điện thoại, tên. PC36 (khung liên hệ), PC35 (biểu đồ), PC31 (đếm) chỉ điền số
   người dùng đưa hoặc có trong lời nói — chữ mẫu trong bộ sưu tập chỉ là ví dụ.
2. **Âm hiệu ứng phải nghe rõ.** Dùng `<AmKeyword>` (bộ `sfx-hien-dai`, cân ~-14 LUFS ≈ ngang giọng -16 LUFS). `amLuongDb` mặc định 0;
   người dùng chê nhỏ → +2…+3; chê ồn → -3. **Không** dùng lại pop/tick của bộ 40 cũ cho keyword — người dùng đã chê "quê, nhỏ".
3. Mỗi video chọn **3–5 phong cách chủ đạo** cho nhất quán, đừng rải đủ 40 kiểu.
4. Video có người nói đứng xa máy: bọc nền bằng `NenPunch` (`KeywordMix.tsx`) với `mat: [x, y]` = toạ độ mặt để phóng vào người, không phóng vào trần.
5. Chữ tô dải màu phải giữ dấu tiếng Việt (dùng `toMau()` — đã có `HOP_DAU`). Mẫu mới tự viết cũng phải dùng nó.
6. Xuất bằng `node scripts/xuat.mjs <Comp> <out.mp4> --lufs -14` (không render MP4 thẳng — lệch tiếng ~43 ms).
7. Font lấy từ Google Fonts lúc dựng → cần mạng khi xuất.

## Gợi ý chọn nhanh

- Talking head cảm xúc: PC02 Mây chữ · PC03 Neon thở · PC04 Chữ ma · PC08 Nghiêng rơi · PC39 Dấu hỏi
- Con số: PC05 Số lớn · PC18 Thẻ giá · PC23 Viền rồi tô · PC29 Cổng sáng · PC30 Vòng tiến độ · PC31 Đếm người
- Bất động sản / sang: PC06 Vàng sang · PC13 Vệt sáng · PC15 Ghim vị trí · PC21 Thanh tiêu đề dưới · PC24 Số khổng lồ · PC26 Tia sáng
- Danh sách: PC16 Dấu tích · PC22 Danh sách số 3D · PC28 Bảng game · PC33 ✗/✓ · PC40 Xếp hạng
- Móc câu / cảnh báo: PC09 Hộp đỏ · PC25 Gạch ngang · PC37 Tách màu RGB
- Kêu gọi cuối video: PC34 Thẻ hồ sơ · PC36 Khung liên hệ (cần số thật)

## Nguồn gốc

Phong cách tham khảo từ các mẫu keyword phổ biến trên Reels/TikTok/CapCut. Mọi hình, chữ, biểu tượng, âm thanh đều tự tạo bằng code (âm: `scripts/sfx/tao-am-keyword-hien-dai.py`).
