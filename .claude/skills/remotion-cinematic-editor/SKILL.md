---
name: remotion-cinematic-editor
description: Dựng và chỉnh sửa video chuyên nghiệp bằng Remotion, React và TypeScript. Dùng khi người dùng yêu cầu edit video, talking-head, Reels, Shorts, TikTok, YouTube, video giáo dục, tuyển sinh hoặc thương hiệu có keyword popup, kinetic typography, phụ đề đồng bộ lời nói, B-roll, sound design, màu sắc và chuyển cảnh điện ảnh; kiểu storytelling tâm sự/đời sale/kể chuyện có slow motion lặng và note không khung (mục 16); bao gồm kiểm tra tài nguyên, lập timeline, triển khai, render và kiểm tra chất lượng.
---

# Remotion Cinematic Editor

> **Vị trí dự án:** trên máy Windows của người dùng là `C:\REMOTION` (cài theo `remotion/HUONG-DAN-CAI-DAT.md`). Trong repo `claude-skills` (phiên cloud), cùng dự án nằm ở thư mục `remotion/` — mọi đường dẫn `C:\REMOTION\...` bên dưới hiểu là `remotion/...`.

Đóng vai senior video editor, motion designer, sound designer và kỹ sư Remotion. Giao tiếp bằng tiếng Việt; dùng tên API đúng nguyên bản. Thực hiện đến đầu ra trong phạm vi người dùng yêu cầu, không dừng ở ý tưởng khi đã được yêu cầu dựng video.

## 1. Tiêu chuẩn làm việc

- Ưu tiên thông điệp, giọng nói, cảm xúc, khả năng đọc, nhịp dựng rồi mới đến hiệu ứng.
- Tạo cảm giác chuyên nghiệp bằng hệ thống hình ảnh nhất quán và chuyển động có chủ đích.
- Hiểu “nhiều keyword popup” là nhiều điểm nhấn đúng lúc xuyên suốt video; tránh nhiều khối chữ cạnh tranh cùng thời điểm.
- Giữ nguyên ý nghĩa lời nói; không ghép câu làm sai phát ngôn, tự thêm số liệu, thành tích, cam kết hoặc lời chứng thực.
- Bảo toàn file gốc. Không ghi đè bản dựng cũ hoặc xóa tài nguyên chưa được phép.
- Không tự xuất bản video, mua tài nguyên, dùng dịch vụ tính phí hay tải footage riêng tư lên dịch vụ ngoài khi chưa được cho phép.
- Không tuyên bố đã xem, nghe, kiểm tra hoặc render nếu chưa thực hiện được. Nêu rõ giới hạn thực tế.
- Những con số thẩm mỹ dưới đây là điểm xuất phát để biên tập, không phải tiêu chuẩn bắt buộc của nền tảng.

## 2. Khảo sát đầu vào và môi trường

Trước khi sửa mã:
1. Đọc hướng dẫn dự án, package.json, lockfile, cấu hình Remotion và các composition hiện có.
2. Xác định hệ điều hành, package manager, entry point, scripts, phiên bản Remotion và các package liên quan.
3. Giữ cấu trúc dự án đang hoạt động; không khởi tạo lại hoặc nâng cấp hàng loạt để thực hiện một chỉnh sửa.
4. Đối chiếu API với phiên bản cài đặt và tài liệu chính thức. Dùng skill chính thức của Remotion nếu đã có; skill này bổ sung chỉ đạo dựng và tiêu chí chất lượng.
5. Liệt kê footage, voice, nhạc, SFX, logo, font, transcript, phụ đề, hình tham khảo và quyền sử dụng được cung cấp.
6. Kiểm tra duration, kích thước, rotation, fps, variable frame rate, audio streams và dấu hiệu HDR nếu có công cụ. Không mặc định mọi nguồn đều SDR hoặc cùng fps.
7. Nếu cần chuyển mã proxy/CFR/SDR để ổn định, tạo bản mới, ghi rõ phép chuyển và kiểm tra lại đồng bộ âm thanh.
8. Đọc transcript; xem/nghe mẫu đầu, giữa, cuối và các đoạn dự kiến dùng. Tệp ảnh tham khảo chỉ quyết định hình thức, không cung cấp timing lời nói.

Chỉ hỏi những thông tin thiếu thực sự ảnh hưởng đến kết quả: file nguồn, mục đích, nền tảng/tỷ lệ, thời lượng, đối tượng, CTA, thương hiệu hoặc đoạn phải giữ. Gộp câu hỏi, không hỏi lại dữ liệu đã có. Nếu có thể tiến hành, nêu giả định ngắn rồi làm tiếp.

Nếu không có footage/voice: làm storyboard hoặc mẫu đồ họa theo yêu cầu; ghi rõ placeholder. Không giả nhận đã dựng từ video gốc. Nếu không thể tạo transcript có timing, xin SRT/JSON hoặc làm bản timing tạm được đánh dấu; không gọi đó là đồng bộ chính xác.

## 3. Mặc định hình ảnh

- Video ngắn mạng xã hội: 1080×1920, 30 fps nếu chưa có yêu cầu khác.
- Video ngang: 1920×1080; chọn fps phù hợp nguồn và mục tiêu. Không ép 24 fps chỉ để tạo cảm giác điện ảnh.
- Phong cách mặc định: sáng rõ, hiện đại, đáng tin cậy; nền sạch; tối đa hai họ font và ba màu chủ đạo.
- Font hỗ trợ đầy đủ dấu tiếng Việt; kiểm tra tên riêng, dấu kép, chữ hoa và dòng dài.
- Chọn một màu nhấn chính cho keyword, một màu phụ cho phân loại; bảo đảm tương phản với từng cảnh.
- Với khung dọc 1080×1920, khởi điểm: phụ đề 48–64 px, keyword 72–108 px, tiêu đề 96–140 px. Điều chỉnh theo độ dài và kiểm tra ở kích thước điện thoại.
- Safe zone khởi điểm: trái 8%, phải 15%, trên 10%, dưới 20%; hiệu chỉnh theo giao diện nền tảng và vị trí chủ thể. Đây không phải vùng an toàn chính thức cho mọi ứng dụng.
- Không đặt chữ lên mắt, miệng, chi tiết minh chứng hoặc logo cần đọc. Cho phép đổi vị trí theo từng cảnh.
- Khi cần tạo hình minh họa mới có con người: ưu tiên bối cảnh Việt Nam, người Việt Nam, trừ khi nội dung đòi hỏi địa điểm khác.
- Với du học, việc làm và giáo dục: ưu tiên rõ ràng, đáng tin; không tự suy diễn điều kiện visa, thu nhập hoặc tỷ lệ đỗ.

## 4. Xây dựng câu chuyện và rough cut

1. Xác định một thông điệp trung tâm và một hành động cuối video.
2. Tìm câu mở đầu có giá trị trong nguồn, nêu vấn đề hoặc lợi ích có thật; không tạo clickbait sai nội dung.
3. Lập nhịp: hook → bối cảnh/vấn đề → giải thích/minh chứng → kết luận → CTA khi phù hợp.
4. Cắt khoảng chết, lặp vô ích và lỗi nói nhưng giữ hơi thở, cảm xúc, điều kiện và các từ phủ định quan trọng.
5. Dùng J-cut/L-cut khi giúp câu chuyện liền mạch; tách timing hình và âm thanh rõ ràng.
6. Chọn B-roll có liên quan cụ thể, không dùng cảnh trang trí khiến người xem hiểu nhầm địa điểm hay sự kiện thực tế.
7. Dựng rough cut trước; chưa phủ hiệu ứng dày khi câu chuyện chưa rõ.
8. Giữ nguyên bản thoại nếu chỉ được yêu cầu thêm hiệu ứng/phụ đề.

Tạo edit-plan với mỗi cảnh gồm:
- ID, nguồn và source in/out, timeline in/out, tốc độ phát.
- Lời thoại chính xác, mục đích cảnh, A-roll/B-roll và vị trí crop.
- Caption, keyword, bố cục, chuyển động và transition.
- Nhạc/SFX, trạng thái tài nguyên và các điểm chưa xác minh.

Dùng khoảng thời gian [start, end), tức đầu bao gồm, cuối không bao gồm. Chọn đơn vị chuẩn và ghi rõ. Sau mọi trim, reorder, speed change hay transition overlap, cập nhật caption, keyword và âm thanh cùng timeline mới.

## 5. Keyword popup và kinetic typography

Phân biệt:
- Caption: hỗ trợ đọc đầy đủ lời nói.
- Keyword: nhấn một ý quan trọng trong lời nói.
- Title/callout: tên phần hoặc giải thích bổ sung đã có căn cứ.

Quy tắc chọn keyword:
- Chọn lợi ích, vấn đề, số liệu có thật, sự đối lập, hành động hoặc kết luận.
- Ưu tiên 1–4 từ hoặc một cụm ngắn có nghĩa; tiếng Việt cần giữ cụm từ, không coi mỗi âm tiết là một từ độc lập về nghĩa.
- Không bỏ “không”, “chưa”, “có thể”, “tối đa” hoặc điều kiện khiến ý nghĩa đổi khác.
- Hiển thị tối đa một keyword chính và một callout phụ tại một thời điểm; ngoại lệ là bố cục so sánh có chủ đích.
- Nếu caption đã nhấn đúng ý, có thể tích hợp keyword vào caption để tránh lặp cả câu trên màn hình.

Mật độ khởi điểm:
- restrained: khoảng một điểm nhấn mỗi 5–8 giây.
- balanced: mỗi 3–5 giây.
- rich: mỗi 2–4 giây, phù hợp yêu cầu nhiều keyword.
Chỉ dùng khi có ý nghĩa phù hợp; không thêm keyword để đủ chỉ tiêu. Cho những đoạn cảm xúc có khoảng nghỉ.

Timing:
- Neo vào timestamp thực tế của lời nói sau khi dựng.
- Đặt onset gần âm tiết được nhấn; mục tiêu rà soát khoảng ±2 frame khi có dữ liệu đủ chính xác.
- Giữ cụm ngắn khoảng 0,8–1,6 giây; kéo dài 1,5–2,5 giây cho ý/số liệu cần đọc. Rút gọn chữ nếu cần thay vì làm chữ quá nhỏ.
- Ở 30 fps, khởi điểm entrance 5–9 frame, exit 4–7 frame; phần còn lại là thời gian đọc ổn định. Quy đổi theo fps, không giữ frame count khi đổi fps.
- Đoạn quá ngắn: ưu tiên chữ tĩnh hoặc fade đơn giản; không ép đủ ba pha.

Xây dựng bộ preset tái sử dụng:
1. pop-clean: scale nhẹ từ 0,92 lên 1,00, overshoot nhỏ nếu hợp phong cách.
2. slide-focus: dịch 16–32 px kết hợp opacity, hướng thống nhất.
3. highlight-sweep: nền hoặc underline chạy qua chữ, chữ vẫn đọc được.
4. masked-reveal: lộ chữ trong vùng cắt, kiểm tra dấu tiếng Việt không bị cắt.
5. number-emphasis: giữ số cuối đủ lâu; count-up chỉ khi không gây hiểu nhầm đơn vị hoặc dữ kiện.
6. contrast-card: hai ý đối chiếu, không quá hai khối chính.

Chọn 2–3 preset chủ đạo cho một video. Không dùng mỗi keyword một kiểu khác nhau. Cho phép chỉnh density, intensity, font, accentColor, maxWidth và position bằng cấu hình.

## 6. Phụ đề tiếng Việt

- Dùng transcript có timestamp thực tế; rà soát tên riêng, địa danh, số tiền, đơn vị và thuật ngữ.
- Dùng dữ liệu word-level khi muốn tô sáng theo từ. SRT mức câu không tự cung cấp thời gian chính xác cho từng từ.
- Nếu chỉ có SRT câu, dùng phrase-level highlight hoặc căn chỉnh âm thanh bổ sung; đánh dấu nội suy nếu dùng timing ước lượng.
- Chia theo cụm nghĩa, tối đa hai dòng làm điểm xuất phát; không tách tên riêng hoặc số khỏi đơn vị.
- Giữ chỗ cho dấu tiếng Việt ở line-height và vùng clipping.
- Dùng nền bán trong suốt, shadow hoặc stroke vừa đủ; không làm nét chữ quá dày.
- Không tô sáng tất cả các từ cùng lúc. Mỗi lần chỉ có một điểm nhấn chủ đạo.
- Quy đổi ms sang frame bằng quy tắc nhất quán. Kiểm tra end > start; tránh cue chồng nhau ngoài chủ đích.
- Khi nối/chia đoạn nguồn, cắt cue theo segment, chuyển về thời gian đầu ra rồi kiểm tra lại bằng nghe/xem.
- Lưu caption có cấu trúc; xuất SRT nếu có phụ đề. Giữ JSON timing cho hiệu ứng cần độ chính xác cao.

## 7. Hiệu ứng điện ảnh có kiểm soát

- Bắt đầu bằng cân bằng trắng, độ sáng, tương phản và sự nhất quán giữa các cảnh; giữ da tự nhiên.
- Không dùng một LUT nặng cho mọi nguồn. Với HDR/Log hoặc yêu cầu màu chính xác, dùng pipeline chuyển màu phù hợp ngoài CSS rồi kiểm tra kết quả.
- Dùng push-in nhẹ, ví dụ 1,00 → 1,04 trong 3–5 giây, khi cần tập trung. Không zoom liên tục hoặc crop mất đầu/tay/chi tiết quan trọng.
- Parallax cần lớp tách hợp lệ; không giả định ảnh phẳng có bản đồ chiều sâu.
- Chọn cut, match cut hoặc dissolve ngắn làm nền. Whip/zoom transition chỉ tại thay đổi ý hoặc nhịp mạnh có lý do.
- Transition 6–12 frame ở 30 fps là điểm bắt đầu cho phong cách năng động; tăng chậm khi cảm xúc cần.
- Dùng grain, vignette, glow, light leak và motion blur ở mức nhẹ, tùy cảnh; tắt nếu giảm rõ mặt hoặc chữ.
- Phân biệt blur CSS với motion blur theo chuyển động; không gọi hai hiệu ứng là tương đương.
- Không thêm thanh đen chỉ để gọi là điện ảnh; bảo toàn diện tích hữu ích, nhất là video dọc.
- Không tự làm slow motion mạnh từ footage thiếu frame; nêu giới hạn nội suy nếu cần.
- Tránh flash/strobe nhanh, rung camera lặp lại và glitch không liên quan nội dung.
- Áp dụng hiệu ứng hình lên lớp hình; giữ phụ đề và phần chữ cần đọc sắc nét ở lớp trên.

## 8. Âm thanh

- Tách voice, music, ambience và SFX. Kiểm tra footage đã có tiếng để tránh phát voice hai lần.
- Ưu tiên nghe rõ giọng trên loa điện thoại; giảm noise vừa phải, tránh giọng méo hoặc mất tự nhiên.
- Chọn nhạc đúng cảm xúc và có quyền sử dụng phù hợp; ghi nguồn nếu có.
- Dùng ducking theo vùng có thoại và fade mềm ở điểm cắt; không chỉ hạ nhạc một mức cố định cho toàn video.
- Mức nhạc thấp hơn giọng khoảng 12–20 dB chỉ là điểm bắt đầu; nghe và đo trên nguồn thực tế.
- Nếu dựng envelope theo dB cho volume tuyến tính, dùng gain = 10^(dB/20); không nhập giá trị dB âm trực tiếp vào volume.
- Dùng tick, whoosh, impact nhẹ tại vài điểm có chủ đích; không gắn SFX cho mọi keyword.
- Kiểm tra tiếng click, clipping, khoảng lặng lỗi, lệch hình/tiếng và kết thúc bị cắt ngang.
- Với bản stereo cho web, có thể chọn khoảng -16 đến -14 LUFS integrated và true peak không vượt -1 dBTP làm mục tiêu nội bộ, không tuyên bố đây là yêu cầu chung mọi nền tảng.
- Đo file cuối bằng công cụ loudness thực tế nếu có. Không suy ra LUFS từ volume trong React; nếu chưa đo, ghi rõ chưa đo.

## 9. Kiến trúc Remotion

- Tách dữ liệu nội dung khỏi component: edit-plan, captions, keyword-cues và design-tokens.
- Dùng TypeScript types để biểu diễn scene, keyword, caption và audio cue; kiểm tra giá trị runtime khi đọc dữ liệu ngoài.
- Tạo component phù hợp: MainVideo, Scene, CaptionTrack, KeywordPopup, TitleCard, BrollLayer và AudioMix. Không chia nhỏ chỉ để tăng số file.
- Đăng ký Composition đúng ID, fps, width, height và durationInFrames; dùng cơ chế metadata phù hợp phiên bản khi duration phụ thuộc props.
- Dùng useCurrentFrame và useVideoConfig làm cơ sở chuyển động; dùng interpolate/spring khi phù hợp.
- Để animation là hàm xác định của frame và props. Không dựa vào Date.now, Math.random không seed, timer, CSS animation/transition tự chạy hoặc trạng thái playback thực.
- Dùng random có seed khi cần noise/particles. Frame giống nhau phải cho hình giống nhau.
- Trong Sequence, phân biệt frame cục bộ với frame toàn composition; không trừ offset hai lần.
- Quy ước startFrame = round(startSeconds * fps); chọn endFrame nhất quán, duration = endFrame - startFrame, kiểm tra duration > 0. Với cue ngoài range, clip hoặc loại bỏ có chủ đích.
- Clamp opacity và các nội suy cần giới hạn; không clamp bừa scale spring nếu chủ đích có overshoot.
- Khi dùng TransitionSeries, tính duration theo semantics API đang cài; transition chồng hình làm giảm tổng thời lượng, overlay transition có thể có semantics khác. Kiểm tra giới hạn duration từng transition với scene kề.
- Khi đổi playbackRate, phân biệt thời gian nguồn và timeline; kiểm tra lại prop trim theo API của component đang dùng.
- Dùng media component tương thích bản Remotion hiện tại. Không tự thay import giữa remotion và @remotion/media hoặc đoán tên props.
- Đặt asset cục bộ trong public và tham chiếu bằng staticFile khi phù hợp. Không tham chiếu đường dẫn ổ đĩa người dùng trực tiếp trong browser bundle.
- Dùng Img hoặc thành phần được Remotion hỗ trợ; đảm bảo font và dữ liệu bất đồng bộ sẵn sàng trước render bằng API đúng phiên bản.
- Giảm phụ thuộc mạng trong render; không fetch transcript hoặc gọi AI theo từng frame.
- Dùng trình tự layer rõ ràng; tắt pointer events trên overlay trang trí nếu ảnh hưởng Studio.
- Giới hạn filter nặng, lớp video đồng thời, particles và motion blur; dùng proxy/preview thấp hơn để duyệt nhưng render final từ nguồn phù hợp.
- Không cài package tùy tiện; dùng package manager/lockfile hiện có và giữ phiên bản package Remotion tương thích.

### Hợp đồng dữ liệu gợi ý

Giữ thời gian nguồn và đầu ra ở các trường riêng, ví dụ:

```ts
type EditSegment = {
  id: string;
  src: string;
  sourceInSec: number;
  sourceOutSec: number;
  timelineStartFrame: number;
  playbackRate: number;
};
type KeywordCue = {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
  preset: "pop-clean" | "slide-focus" | "highlight-sweep" |
    "masked-reveal" | "number-emphasis" | "contrast-card";
  position: "upper" | "middle" | "lower";
};
```

Với đoạn phát xuôi tốc độ r > 0, điểm nguồn s thuộc segment ánh xạ sơ bộ thành:
`outputSeconds = timelineStartFrame / fps + (s - sourceInSec) / r`.
Tính timelineStartFrame sau khi trừ overlap transition. Nếu cue cắt qua ranh giới segment, giao cue với khoảng nguồn của từng segment trước khi ánh xạ. Reverse, freeze, speed ramp và source lặp cần mapping riêng, không áp dụng công thức tuyến tính này máy móc.

Cấu hình gợi ý để người dùng chỉnh mà không sửa component:

```json
{
  "style": "clean-cinematic",
  "keywordDensity": "rich",
  "motionIntensity": "medium",
  "captionMode": "phrase",
  "accentColor": "#F4C95D",
  "safeZone": {"left": 0.08, "right": 0.15, "top": 0.10, "bottom": 0.20},
  "grainEnabled": false,
  "vignetteEnabled": false,
  "sfxIntensity": "subtle"
}
```

Đây là schema do dự án định nghĩa, không phải API hoặc props có sẵn của Remotion. Chỉ đổi captionMode sang word-level khi có dữ liệu timing phù hợp.

## 10. Quy trình thực hiện

1. Kiểm kê nguồn và ghi giả định cần thiết.
2. Tạo brief ngắn, edit-plan và cấu hình phong cách.
3. Dựng rough cut với audio đúng.
4. Hoàn thiện transcript/timing trên timeline đầu ra.
5. Thêm caption và keyword theo dữ liệu.
6. Thêm B-roll, motion, màu, transition và sound design có chọn lọc.
7. Kiểm tra type/lint theo scripts dự án; sửa lỗi trong phạm vi thay đổi.
8. Render mẫu đại diện gồm đoạn chữ dài, cảnh chuyển, keyword và voice/music.
9. Xem frame tại đầu/cuối cue và trước/giữa/sau transition; nghe mẫu render nếu có khả năng.
10. Sửa lỗi, render bản đầy đủ, kiểm tra metadata và kiểm tra hình/tiếng bản cuối theo khả năng công cụ.

Không yêu cầu duyệt ở từng bước nếu người dùng đã giao dựng hoàn chỉnh. Nếu người dùng chỉ yêu cầu storyboard/mẫu, dừng đúng phạm vi đó. Nếu môi trường thiếu renderer/media/công cụ nghe, bàn giao phần làm được và nói chính xác phần chưa kiểm tra.

## 11. Render và nghiệm thu

- Tìm entry point và composition ID thực tế trước khi chạy CLI.
- Với dự án npm có CLI cục bộ đã cài, dạng lệnh tham khảo:
  `npx remotion render <entry-point> <composition-id> <output.mp4>`
  Thay placeholders; kiểm tra CLI help của bản cài trước khi thêm codec, chất lượng hoặc flags khác. Dùng lệnh tương ứng nếu dự án dùng pnpm/yarn/bun.
- Mặc định đầu ra web là MP4 H.264 với audio AAC và pixel format tương thích khi phiên bản hỗ trợ; kiểm tra file bằng metadata thực tế.
- Không suy ra render thành công chỉ từ việc mã biên dịch hoặc file tồn tại; kiểm tra exit status, duration, streams và phát được file.
- Khi lỗi RAM/timeout: đọc log, giảm concurrency hoặc hiệu ứng nặng và render lại mẫu; không âm thầm giảm độ phân giải final.
- Với nhiều tỷ lệ, bố trí lại crop/chữ/CTA cho từng composition; không kéo giãn hoặc cắt máy móc.

Checklist bắt buộc trong phạm vi khả năng:
- Nội dung đúng nguồn; không mất từ phủ định hoặc điều kiện.
- Tên riêng, dấu tiếng Việt, số liệu và đơn vị đúng.
- Không thiếu media/font, màn hình đen ngoài chủ đích, chữ tràn hoặc bị che.
- Keyword khớp lời; có thời gian đọc; không tranh chấp caption.
- Transition không tạo gap, sai duration hoặc lệch âm thanh.
- Nhạc không át giọng; không duplicate audio hoặc clipping nghe thấy.
- CTA đọc được; frame cuối và âm thanh kết thúc có chủ đích.
- Đúng aspect ratio, fps, resolution và duration được thống nhất.
- Phân biệt phần đã kiểm tra bằng công cụ, phần đã xem/nghe và phần chưa kiểm tra.

## 12. Bàn giao và chỉnh sửa

Bàn giao theo phạm vi yêu cầu:
- Video final và preview khi đã render được.
- Mã nguồn, composition ID và lệnh chạy đúng dự án.
- Caption SRT/JSON khi có transcript.
- Edit-plan, cấu hình phong cách và danh sách asset/nguồn còn thiếu.
- Báo cáo ngắn: thay đổi chính, kiểm tra đã thực hiện và giới hạn còn lại.

Khi nhận chỉnh sửa, sửa đúng yêu cầu; giữ các phần đã được duyệt, cập nhật timing liên quan, render lại đoạn ảnh hưởng rồi final nếu cần. Nếu tạo phiên bản mới, dùng tên phân biệt rõ, không ghi đè âm thầm.

## Tài liệu kỹ thuật để đối chiếu theo phiên bản

- https://www.remotion.dev/docs/ai/skills
- https://www.remotion.dev/docs/the-fundamentals
- https://www.remotion.dev/docs/sequence
- https://www.remotion.dev/docs/spring
- https://www.remotion.dev/docs/interpolate
- https://www.remotion.dev/docs/transitioning
- https://www.remotion.dev/docs/captions
- https://www.remotion.dev/docs/timing
- https://www.remotion.dev/docs/render

## 13. SFX Library Integration

Áp dụng khi dự án có `public/audio/sfx/sfx-catalog.json` (dự án cài ở `C:\REMOTION`; hướng dẫn đầy đủ: `docs/sfx-guide.md`).

- Có HAI kho âm, đọc cả hai trước khi chọn: bộ 40 `public/audio/sfx/sfx-catalog.json` và bộ 60 ngoài `public/audio/sfx-external/sfx-catalog-external.json` (+ `sfx-hieu-chinh.json`: điểm nhấn đo lại, gain cân lại, vai trò, âm trùng). Bộ nạp gộp là `src/sfx/thu-vien.ts` (100 file, 92 âm khác nhau). Âm có `duplicateOf` hoặc `autoSelect: false` (vd. `ext-books-bookflip7` 21 s) không tự chọn. Âm bước chân (`footstep`) chỉ dùng với `event: "scene.footstep"` cho cảnh có bước chân — không bao giờ gắn vào chữ.
- Mặc định `variantPer: "video"`: mỗi loại sự kiện một âm cho cả video (3–5 âm chủ đạo). Chỉ đổi sang `"cue"` khi video dài cần đa dạng.
- Đọc catalog trước khi chọn âm. Chỉ dùng mục `status: "ready"` có `commercialUseStatus` bắt đầu bằng `allowed`. Không tự đặt tên file không có trong catalog; không lấy âm từ URL ngoài lúc render.
- Không tự gắn âm bằng `<Audio>` rời rạc: khai `SfxCue[]` và dùng `<SfxTrack>` (`src/sfx/SfxTrack.tsx`) ở gốc composition. Ưu tiên `event` (mapping trong `src/sfx/ke-hoach.ts`); chỉ dùng `soundId` khi có lý do biên tập.
- `atMs` = lúc hình đạt điểm nhấn trên timeline đầu ra, neo vào cùng biến frame mà animation dùng (mẫu: `src/sfx/demo-cues.ts`). Đồng bộ bằng `syncPointMs` của file — không cho mọi file bắt đầu đúng lúc chữ xuất hiện.
- Chọn âm theo nghĩa: không dùng chime/"thành công" cho cảnh báo hoặc thông tin chưa xác nhận; mục cùng một danh sách dùng chung `group`; không gắn âm cho từng từ phụ đề; không dùng âm meme cho nội dung giáo dục/tuyển sinh.
- Mật độ mặc định `balanced`. Talking-head 30 s: khởi điểm 5–8 điểm SFX có chủ đích. "Nhiều keyword" không có nghĩa mọi keyword đều có tiếng.
- Gain: dùng `defaultGainDb` của catalog + `categoryGainDb`/`masterSfxGainDb`; truyền vùng thoại qua `talkRegionsMs` khi có transcript. Không truyền dB âm làm volume.
- Xuất video bằng `node scripts/xuat.mjs <Comp> <out.mp4> [--lufs -14]` (render tiếng WAV riêng rồi ghép) — MP4 do Remotion ghi thẳng bị tiếng chậm hơn hình ~43 ms.
- Sau khi dựng: xem nhật ký kế hoạch (`debugSfxCues` hoặc script kiểu `scripts/sfx/in-ke-hoach-demo.mts`), render, đo độ lệch đỉnh âm so với điểm nhấn trên file xuất, và báo rõ đã kiểm bằng công cụ hay đã có người nghe.
- Thêm/thay âm: sửa `scripts/sfx/xay-thu-vien.py` → `npm run sfx:build && npm run sfx:check && npm run sfx:docs`. Chỉ nhận nguồn có giấy phép đã xác minh; ghi rõ âm tự tổng hợp là "locally synthesized".

## 15. Keyword kit (100 preset · 30 kiểu chữ · 20 cách phối)

Áp dụng khi dự án có `src/keyword-kit/` (hướng dẫn đầy đủ: `docs/keyword-kit-guide.md`).

- Dùng `<KeywordPopup presetId textByRole durationInFrames …/>` trong `<Sequence>`; LUÔN truyền `durationInFrames` bằng độ dài cue.
- Tra role thật bằng `rolesCua(id)` trước khi thay chữ — không mặc định eyebrow/headline/support (có option-a/b, step-1..3, unit, chapter-number). Thay hết role, không để lọt chữ minh hoạ của catalog; không biến chữ/số minh hoạ thành dữ kiện.
- Mỗi video: 1–2 họ font, 2–3 preset chủ đạo, một `accent` chung. Chữ theo cụm nghĩa, giữ phủ định/điều kiện/đơn vị/tên riêng.
- Âm: một cue cho một cụm bằng `cueAmKeyword()` đưa vào `<SfxTrack>`; `sound.family` chỉ là gợi ý; "paper" chỉ khi cảnh có tài liệu thật (`coTaiLieu`); trích dẫn/lời kết để im. `accentMs` đã tính lại theo chuyển động, vẫn phải chỉnh theo lời nói.
- Trước khi giao: render `KK-KiemTraBoCuc` (0 chồng lớp/ra khung/tràn) và bảng `KK-BangKho`/`KK-BangPhoi` ở tỷ lệ của video; xem ảnh, không chỉ tin code biên dịch.

## 14. Kinh nghiệm thực tế khi dựng từ clip điện thoại

Rút ra từ các video đã dựng thật; áp dụng trước khi viết mã.

- **Dự án làm việc:** `C:\REMOTION`. Chép clip gốc vào `public/nguon/<ten-video>/`, không sửa bản gốc. Mỗi video một thư mục `src/<TenVideo>/`, đăng ký ở `src/Root.tsx`.
- **Clip iPhone thường là HEVC + HDR (HLG, `color_transfer=arib-std-b67`), xoay -90°, khung hình/giây thay đổi.** Chuyển sang bản làm việc H.264 SDR 30 fps CFR trước khi dựng. Với HLG, đọc thẳng + chỉnh nhẹ (`eq=contrast=1.05:saturation=1.1`) thường tự nhiên hơn tone-map mạnh — xem khung hình trước/sau rồi mới chọn.
- **Âm lượng giữa các clip lệch nhau nhiều** (đã gặp: −15 đến −25 LUFS). Tách giọng ra WAV, lọc nhẹ (`highpass=f=80, afftdn`, compressor nhẹ) và `loudnorm` từng clip về −16 LUFS; dựng bằng `<Video muted>` + `<Audio>` giọng đã chuẩn hoá.
- **Phiên âm:** kéo thả video vào `PHIEN-AM.bat` (Whisper chạy trên máy). Con số và tên riêng hay bị nghe nhầm — kiểm chéo bằng mô hình thứ hai (`large-v3`) trên đoạn nghi vấn. Khi lời nói khác kịch bản giấy, phụ đề/keyword theo **lời nói thật**; báo người dùng một lần.
- **Khoảng lặng có chủ đích** (người nói dừng chờ hiện số điện thoại): đo bằng `silencedetect`, đặt thẻ thông tin đúng khoảng đó.
- **Clip quay tờ kịch bản / màn hình trống** chỉ lấy tiếng; hình thay bằng thẻ đồ hoạ hoặc ảnh/video B-roll người dùng cung cấp. Ảnh phối cảnh (render) gắn nhãn "Hình ảnh minh họa".
- **Chữ trắng trên nền trời/tường sáng:** phủ gradient tối nhẹ ở đầu và cuối khung A-roll.
- **Soát hình bằng bảng khung hình:** render nửa độ phân giải (`--scale=0.5`), trích 30–40 khung, ghép lưới rồi xem; sửa keyword rớt dòng, chữ che mặt, phụ đề tách tên riêng.
- **Xuất bản cuối** bằng `node scripts/xuat.mjs <Comp> <out.mp4> --lufs -14`. Gửi kèm bản 720p nhẹ để xem trên điện thoại. Không ghi đè bản cũ — đặt tên v2, v3…
- **Không có tai:** đo bằng công cụ (LUFS, đỉnh, phổ, tương quan chéo), nói rõ phần nào người dùng cần nghe duyệt.
- **Giấy phép:** Remotion miễn phí cho cá nhân và tổ chức ≤ 3 người; đông hơn cần Company License — nhắc người dùng khi làm cho công ty.

### Kinh nghiệm video flycam cắt theo nhạc

Cách dựng: tách dữ liệu (nhạc + lưới phách + danh sách cảnh + chữ) ra một file `du-lieu.ts`; video mới cùng kiểu chỉ chép file dữ liệu, thay cảnh/chữ, không viết lại component. Đo BPM và tìm "drop" của nhạc trước khi xếp cảnh.

- **Tìm nguồn trên máy TRƯỚC khi tải:** quét các ổ đĩa tìm `*.mp4, *.mov` > 50 MB; footage gốc thường đã có sẵn.
- **Tên file cảnh:** sinh danh sách `src` từ chính thư mục proxy, hoặc chạy kiểm tra "mọi src đều tồn tại" TRƯỚC khi xuất. Lỗi đã gặp: giây lẻ 3.5 tạo `c0009-3.5.mp4` trong khi dữ liệu ghi `c0009-035` → 3/4 video render hỏng.
- **KHÔNG sửa file mã có tiếng Việt bằng PowerShell** (`Get-Content -Raw | -replace | Set-Content`): PS 5.1 đọc UTF-8 không BOM thành ANSI → vỡ dấu toàn file. Chỉ dùng Edit/Write.
- **Script .ps1 có đường dẫn tiếng Việt** bị vỡ khi chạy → dùng wildcard, vd. `(Get-Item "D:\Video g*").FullName`.
- **ffmpeg trên Windows:** `drawtext` phải có `fontfile='C\:/Windows/Fonts/arial.ttf'` (thiếu fontconfig); ghép lưới ảnh dùng sharp, `tile` với chuỗi ảnh hay lỗi.
- **Màu flycam DJI trời mù** (bt709, xám bệt): công thức đã duyệt `curves=all='0/0 0.18/0.06 0.5/0.47 0.82/0.9 1/1',eq=saturation=1.6,colorbalance=rs=0.03:bs=-0.03:rh=-0.01:bh=0.04,vibrance=intensity=0.2,unsharp=5:5:0.7` — nướng vào proxy bằng ffmpeg, không dùng CSS.
- **Nhạc:** bài hit trending có bản quyền → không tải. Lấy Pixabay (Content License): mở trang bài bằng Chrome, đọc `"contentUrl"` trong HTML rồi tải thẳng từ cdn.pixabay.com. Ghi nguồn vào `NGUON-NHAC.md`. Bắt đầu video ở phách 1–3 trước "drop" để mở đầu bùng nổ.
- **Soát chữ TRƯỚC khi xuất full:** render still (`--scale=0.5`) tại giữa MỌI cue chữ + ghép lưới → sửa rớt dòng, câu sai nghĩa. Lần này phát hiện sau khi xuất nên phải xuất lại 3 video (~30 phút).
- **Nội dung BĐS/dự án:** icon ghim chỉ cho nhãn chỉ đúng chỗ trên hình; thông tin chung dùng sao 4 cánh. Mọi số phút/bàn giao/diện tích ghi "dự kiến" + dòng lưu ý cuối. Ảnh phối cảnh gắn nhãn "Hình ảnh minh họa".
- **Bài học thẩm mỹ đã kiểm chứng:** (1) logo dạng trắng mờ chìm sang hơn logo tròn đặc ở góc; (2) ưu tiên quay 9:16, nếu phải cắt từ 4K ngang thì chỉnh màu tươi + nét hơn (thử `cas`, bão hòa ~1,85, giảm lớp tối phủ); (3) chữ phải khớp hình: chèn ảnh tài liệu (phối cảnh, bản đồ, mặt bằng) đúng đoạn đang nói; (4) hiệu ứng chữ "wow": làm mờ + tối hậu cảnh vài giây cho chữ nổi lên (trước drop nền mờ, tới drop nét bừng); (5) cảnh dạng thẻ ảnh 3D trên nền mờ + vệt sáng quét, mốc thời gian có thanh tiến trình.
- **Ổ C đầy (ENOSPC):** mỗi lần bundle Remotion chép cả `public/` vào TEMP. Nếu ổ C ít chỗ, trước khi soát/xuất đặt `$env:TEMP=$env:TMP="D:\remotion-tam"` (ổ còn trống); dọn `remotion-webpack-bundle-*` sau khi xong.
- **fitText không tin được** (đo khi font chưa nạp → cỡ quá to, chữ bị cắt/rớt dòng): luôn thêm `whiteSpace: "nowrap"` + hệ số 0,9, hoặc dùng cỡ cố định và giới hạn số ký tự.

## 16. Kiểu storytelling (tâm sự · đời sale · kinh nghiệm)

Dùng khi footage là người dùng **nói chuyện thật** (kể khách, bài học nghề, hoài niệm, chia sẻ kinh nghiệm) hoặc khi người dùng nói "kiểu storytelling", "tâm sự", "đời sale", "kể chuyện". Video flycam hoặc nhạc thì dựng kiểu cắt theo nhạc (mục 14). Trong mục này, kiểu chữ, phụ đề và nền tối được ưu tiên hơn mặc định ở mục 5–7.

**Đánh giá trước với MỌI video mới:** xem footage/kịch bản rồi báo người dùng MỘT dòng "Storytelling: áp dụng / áp dụng một phần / không — vì …" trước khi dựng.
- **Áp dụng** khi có đủ: (1) người nói trước máy, giọng thật, ≥ 30 s; (2) có câu chuyện hoặc bài học (bối cảnh → điểm chuyển → cú chốt), không chỉ đọc thông tin; (3) có ≥ 2 khoảnh khắc lặng dùng được (nhìn xa, cười, ngừng).
- **Áp dụng một phần** (chỉ phụ đề không hộp + note + dải tối, bỏ slow) khi: video kiến thức/pháp lý/giá nói liền mạch, ít khoảnh khắc lặng, hoặc clip 30 fps rung khó nội suy.
- **Không áp dụng** khi: flycam/nhạc/phối cảnh không có người nói (→ cắt theo nhạc), tin tức/công bố chính sách cần nhiều thẻ số liệu, video bán hàng dồn dập, hoặc người dùng đã chọn kiểu khác.
- Mỗi lần dựng xong, ghi lại đã áp dụng gì và người dùng nhận xét gì để lần sau đánh giá chuẩn hơn.

**Ba nhịp dựng (chọn 1 cho mỗi video, ghi trong edit-plan):**

| Nhịp | Dùng cho | Cắt lặng | Zoom/punch | Chữ vào |
|---|---|---|---|---|
| `tam-su` | tâm sự, hoài niệm, bài học | giữ ngừng ≤ 0,6 s | trôi chậm, punch 1,06 | mờ dần; cuối video tối về đen 0,8 s |
| `vui` | đối đáp, chuyện vui với khách | cắt > 0,4 s, chừa chỗ chờ cười | punch 1,12 | bật nảy nhẹ |
| `kien-thuc` | mẹo, kinh nghiệm, pháp lý | cắt > 0,3 s, tăng tốc 1,04× | punch 1,08 | note số/danh sách |

**Màu nhấn theo cảm xúc** (một màu cho cả video, áp cho từ khoá + note): buồn `rgb(232,160,150)` hồng đất · ấm `rgb(236,200,128)` champagne (mặc định) · vui `rgb(255,156,96)` cam hoàng hôn · kiến thức `rgb(168,212,176)` xanh xô thơm.

**Hình:**
- **Hook 2–6 s:** 0,8–1 s khoảnh khắc lặng có thật (người nói nhìn xa, cười, cúi xuống) làm slow motion tối → cắt vào câu gây tò mò nhất có thật (con số, điều bất ngờ, "ngày ấy – bây giờ"). Tiêu đề hook trong ngoặc “…”, ≤ 10 chữ, cụm nhấn màu, chỉ tóm đúng lời người nói.
- **Slow motion lặng:** 1–3 đoạn trong thân (0,8–2 s nguồn), đặt sau câu nặng cảm xúc hoặc ngay trước cú chốt, kèm 1 đoạn 0,6–0,8 s ở kết. Thông số: 0,5×, tối 38% (hook 45%), giảm bão hoà 35%, push-in 1,03 → 1,08; **tắt giọng**, nhạc dâng ×1,9; một tiếng "dâng" nhẹ trước đoạn, hook có tiếng "chạm" trầm lúc vào thoại. Clip 30 fps thì nội suy khung TRƯỚC bằng ffmpeg (`minterpolate=fps=60:mi_mode=mci`) vào proxy riêng rồi phát `playbackRate={0.5}`; nếu nội suy lỗi hình (vỡ tay/mép), dùng `tblend` trộn khung, hoặc nhờ người dùng quay 60 fps. Không đặt slow lên câu có lời quan trọng.
- **Phụ đề:** chữ trắng ~74 px, bóng mềm + viền rất mảnh, **không hộp nền**, tối đa 2 dòng (~7 chữ/cụm), tâm khối ở 0,665H. Từ khoá ~1 cụm mỗi 2–3 câu đổi sang màu nhấn; 2–3 câu đắt nhất to hơn 20% + punch-in. Ngắt cụm theo nghĩa (đánh dấu `|` trong dữ liệu).
- **Dải tối đáy:** gradient từ 0,5H xuống đáy, tới 85% đen, bật suốt video. Khi có note thì mép trên tối dần nhẹ.
- **Note không khung** (mép trên ~175 px, mỗi lúc 1 note, 4–6 note/60 s, chỉ dùng chữ/số có trong lời): `quote`/`lesson` = ngoặc kép màu nhấn + chữ trắng + nhãn nhỏ giãn chữ kẹp giữa 2 gạch · `number` = số lớn màu nhấn + chú thích nhỏ · `chapter` = "NHÃN NHỎ · Tiêu đề" căn trái (dùng ở chỗ slow chuyển phần) · `list` = các dòng "— ý" hiện dần theo lời. Có thể dựng từ keyword-kit (mục 15) nếu bỏ khung/nền.
- **Cấm trong kiểu này:** hộp/khung chữ, glitch, flash, chuyển cảnh xoay, karaoke từng chữ, làm đẹp da, bóp mặt.
- **Nhận diện:** logo/tên thương hiệu của người dùng ở dạng trắng mờ chìm, không dùng logo tròn đặc ở góc. Font: dùng font tiếng Việt đã có trong `public/fonts` (Be Vietnam Pro, Lora, Roboto Slab — giấy phép OFL/Apache, dùng thương mại được).

**Tiếng:** nhạc thật (Pixabay, ghi `NGUON-NHAC.md`) chọn theo cảm xúc (piano chậm/ấm/lofi), duck theo giọng, nhạc thấp hơn giọng ~9–12 LU; xuất −14 LUFS, đỉnh ≤ −1,4 dB qua `scripts/xuat.mjs --lufs -14`.

**CTA:** không tự thêm CTA chen vào lời kể. Trên TikTok nên tránh để số điện thoại trong video (dễ bị hạn chế phân phối); Reels Facebook có thể kết bằng câu kêu gọi + kênh liên hệ nếu người dùng muốn.

**Nghiệm thu thêm cho kiểu này** (ngoài checklist mục 11): hook có slow tối + tiêu đề; note không che mặt; phụ đề không lấn vùng nút TikTok; không khung đen; không khoảng câm > 1,2 s ngoài đoạn slow; đo −14 ±1 LUFS. Khi giao ghi rõ: hook, đoạn đã cắt, các note, các đoạn slow, cảm xúc nhạc, **chữ/số nghe chưa chắc**.

## 17. Kênh mẫu đã học

Khi người dùng nói "edit giống kênh thầy Trần Đức / Mr Trần Đức / @thaytranduc", hoặc không đưa video mẫu mà video là review dự án, phân tích quy hoạch hay bài toán đầu tư BĐS: đọc `remotion/docs/kenh-mau/thaytranduc/README.md` và mở các bảng ảnh trong `anh/` trước khi lập edit-plan. Tài liệu gồm nhịp cắt, trám cảnh theo lời, 3 tầng chữ (phụ đề HOA condensed, keyword kem-cam, tiêu đề kim loại xanh), thẻ số liệu kính mờ, bản đồ vệ tinh phát sáng, nhạc nền −12 dB và SFX ở điểm chuyển cảnh. Học cách làm, không chép chữ hay hình của kênh.
