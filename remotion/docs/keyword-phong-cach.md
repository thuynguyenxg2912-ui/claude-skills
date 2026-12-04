# Bộ 40 phong cách keyword (PC01–PC40)

Code: `src/keyword-mix/phong-cach.tsx` (PC01–PC20) + `phong-cach-2.tsx` (PC21–PC40), tra theo mã bằng `layPhongCach()` ở `danh-muc.ts`.
Xem mẫu: Studio → `PhongCach-BoSuuTap`, hoặc video `out/keyword-mix/2026-10-01_bo-suu-tap-40-phong-cach.mp4` (mỗi mẫu 2,5 giây, có mã ở dưới).
Skill Claude: `~/.claude/skills/remotion-keyword-phong-cach` (bộ cài tự chép) — mọi phiên Claude tự biết bộ này.

## Nguồn gốc

Phong cách tham khảo từ các mẫu keyword phổ biến trên Reels/TikTok/CapCut. Mọi mẫu tự viết bằng code;
font Google Fonts giấy phép OFL (Montserrat, Playfair Display, Great Vibes, Inter, Be Vietnam Pro, Dancing Script, Anton), đều có
bộ chữ tiếng Việt; âm thanh tự tổng hợp. Lưu ý: font tải từ Google Fonts lúc dựng → máy cần mạng khi xuất video.

## Cách dùng

```tsx
import { layPhongCach } from "./keyword-mix/danh-muc";
const P = layPhongCach("PC05").C;
<Sequence from={tuFrame} durationInFrames={dai}>
  <P chu={{ chinh: "180", nhan: "vốn ban đầu", so: 180, donVi: "triệu" }} soFrame={dai} y={720} mau="#A3E635" />
</Sequence>
```

Trường chữ (`ChuMau`): `chinh` (bắt buộc) · `phu` (dòng phụ, thường viết tay) · `ma` (chữ to mờ phía sau) ·
`nho[]` (từ vệ tinh) · `so` + `donVi` (đếm số) · `nhan` (nhãn nhỏ). Mẫu nào không dùng trường nào thì bỏ qua.
Mỗi mẫu có `suKien` — gợi ý âm hiệu ứng cho `<SfxTrack>`.

Nguyên tắc giữ nguyên như mọi video: **chữ lấy đúng lời người nói**, neo vào mốc từng từ của Whisper.

## Danh mục

| Mã | Tên | Nhóm | Dùng khi | Trường hay dùng |
|---|---|---|---|---|
| PC01 | Trộn chữ TikTok | hiệu ứng | Câu 2–3 vế, nhấn một từ giữa | nhan · chinh · phu |
| PC02 | Mây chữ | talking head | Câu cảm xúc, mở/kết | chinh · phu · ma · nho[] |
| PC03 | Neon thở | talking head | Từ khoá nổi trên nền tối | phu · chinh · nhan |
| PC04 | Chữ ma | talking head | Từ khoá + lời bình, tạo chiều sâu | chinh · phu · ma |
| PC05 | Số lớn | talking head | Con số: tiền, diện tích, số căn | so · donVi · nhan · phu |
| PC06 | Vàng sang | sang trọng | Tên dự án, thương hiệu cao cấp | phu · chinh · nhan |
| PC07 | Nhãn viên thuốc | viral/UI | Từ khoá + nhãn ngắn (hot, mới) | chinh · nhan · phu |
| PC08 | Nghiêng rơi | talking head | Câu ngắn 4–6 từ hiện liền | chinh · phu |
| PC09 | Hộp đỏ viral | viral/UI | Móc câu 3 giây đầu, cảnh báo | chinh · phu |
| PC10 | Khung chọn | viral/UI | Phụ đề nhấn kiểu đang chỉnh sửa | chinh |
| PC11 | Bong bóng tin nhắn | viral/UI | Câu khách hay hỏi | nhan · chinh |
| PC12 | Kính mờ | viral/UI | Tiêu đề phụ hiện đại | chinh · phu |
| PC13 | Vệt sáng | sang trọng | Khoảnh khắc công bố | phu · chinh |
| PC14 | Kim loại | sang trọng | Sản phẩm mạnh, công nghệ, xe | chinh · phu |
| PC15 | Ghim vị trí | sang trọng | Địa điểm, tiện ích (bất động sản) | chinh · phu |
| PC16 | Dấu tích | viral/UI | Danh sách lợi ích, điều kiện | chinh |
| PC17 | Thanh tìm kiếm | viral/UI | Từ khoá người xem hay tìm | chinh |
| PC18 | Thẻ giá | sang trọng | Giá, vốn, ưu đãi có con số | nhan · so · donVi · phu |
| PC19 | Cầu vồng | hiệu ứng | Nội dung vui, sự kiện | chinh · phu |
| PC20 | Nhấp nháy | hiệu ứng | Tiêu đề cổ điển, kịch tính | chinh · phu |
| PC21 | Thanh tiêu đề dưới | sang trọng | Giới thiệu mục; `mau="vang"` cho bộ vàng | nhan · chinh |
| PC22 | Danh sách số 3D | viral/UI | 3–4 ý có thứ tự | phu · chinh · nho[] |
| PC23 | Viền rồi tô | hiệu ứng | Từ khoá/con số cú "bùm" | phu · chinh/so · nhan |
| PC24 | Số khổng lồ phía sau | sang trọng | Xếp hạng, "số 1" | nhan (chữ số) · chinh · phu |
| PC25 | Gạch ngang | hiệu ứng | Phản bác quan niệm sai → điều đúng | chinh (sai) · phu (đúng) |
| PC26 | Tia sáng | sang trọng | Tên dự án, công bố | chinh · phu |
| PC27 | Lấp lánh quét | sang trọng | Spa, làm đẹp, cưới | phu · chinh |
| PC28 | Bảng game | viral/UI | Lợi ích kiểu trò chơi | phu · nho[] |
| PC29 | Cổng sáng | sang trọng | Số nổi bật + đơn vị | nhan (số) · chinh · phu |
| PC30 | Vòng tiến độ | viral/UI | Phần trăm, tiến độ | chinh · so · donVi |
| PC31 | Đếm người | viral/UI | Số người/căn/lượt | chinh · so |
| PC32 | Hộp nét đứt + con trỏ | viral/UI | Chọn đáp án | chinh |
| PC33 | Danh sách ✗/✓ | viral/UI | Sai/đúng (mục đầu là sai) | chinh · nho[] |
| PC34 | Thẻ hồ sơ | viral/UI | Kêu gọi theo dõi/liên hệ | chinh · phu · nhan |
| PC35 | Biểu đồ tăng | viral/UI | Tăng trưởng (số liệu thật) | chinh · so · donVi · phu "đầu\|cuối" |
| PC36 | Khung liên hệ | sang trọng | Thẻ kết có SĐT THẬT | phu · chinh · nhan (SĐT) |
| PC37 | Tách màu RGB | hiệu ứng | Bất ngờ, công nghệ | chinh · phu |
| PC38 | Nhãn có đường chỉ | viral/UI | Chú thích vật trong hình | chinh · phu |
| PC39 | Dấu hỏi trang trí | talking head | Câu hỏi, "bí quyết" | chinh · phu |
| PC40 | Bảng xếp hạng | viral/UI | Top lựa chọn | nhan · nho[] |

## Chuyển động (chép nhịp từ video mẫu, soi 10 khung/giây)

- `GoPhong` — từng ký tự hiện ra và lớn dần tại chỗ (0.2 → 1, hơi vượt), mờ → nét; khi thoát **xoá ngược** từ cuối.
- `VietTay` — chữ viết tay lộ dần trái → phải + **nét uốn dài tự vẽ** bên dưới.
- `TuMo` — các từ hiện lần lượt từ mờ nhoè xám → nét sáng.
- `SaoChoi` — vệt sao chổi sáng chạy cung tròn quanh chữ (PC06, PC26).

## Âm hiệu ứng keyword — to rõ, hiện đại

`<AmKeyword diem={[{ tai, suKien }]} fps={30} amLuongDb={0} />` (file `am-keyword.tsx`), âm ở `public/audio/sfx-hien-dai/`
(11 âm tự tổng hợp bằng `scripts/sfx/tao-am-keyword-hien-dai.py`, không bản quyền bên thứ ba):
whoosh+thụp · vuốt · trầm boom · lấp lánh · glitch · gõ phím · riser+hit · chạm UI · nở sáng · mục danh sách · kêu gọi.
Cân ~-14 LUFS ngắn hạn ≈ **ngang giọng** (giọng chuẩn -16 LUFS). Bộ 40 cũ cân -26 LUFS → nhỏ hơn giọng ~10 dB, nghe "quê" — không dùng cho keyword nữa.
Riser-hit/nở sáng tự bắt sớm để cú đập trùng lúc chữ chạm.

## Đi kèm (cùng thư mục)

- `KeywordMix.tsx` — động cơ "trộn chữ" (6 kiểu dòng), `NenPunch` (nền phóng vào mặt người nói + đen trắng/tối),
  `PhuDeNho` (phụ đề karaoke nhỏ, tự ẩn khi keyword lớn hiện).

## Bài học khi dựng

- Chữ tô dải màu (`background-clip: text`) **cắt mất dấu** trên chữ hoa (Ứ, Ế, Í) → nới hộp `padding` 0.3em phía trên
  rồi bù `margin` âm (`HOP_DAU`). Mẫu mới dùng dải màu phải nhớ cái này.
- Người nói đứng xa máy: phóng quanh tâm khung sẽ phóng vào trần nhà → `NenPunch` nhận toạ độ mặt (`mat`) và kéo mặt về
  ~40% chiều cao, có chặn để không lộ mép đen.
- Chữ trắng mảnh trên tường/áo trắng → luôn kèm viền mảnh + bóng đổ đậm.
