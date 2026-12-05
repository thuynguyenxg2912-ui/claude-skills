// Xuất video KHÔNG lệch tiếng: Remotion ghi AAC trong MP4 mà không bù độ trễ đệm của bộ mã hoá
// (đo được: tiếng chậm hơn hình ~43 ms). Cách xử lý: render hình + render tiếng WAV riêng, rồi để ffmpeg ghép
// (ffmpeg ghi bù trễ đúng chuẩn → lệch 0 ms, đã đo bằng tương quan chéo).
//
//   node scripts/xuat.mjs <CompositionId> <out.mp4> [--lufs -14] [--crf 18]
//
// --lufs: chuẩn hoá độ to cả bài (loudnorm, true peak -1.5 dBTP). Bỏ qua nếu không truyền.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const lay = (ten, md) => {
  const i = args.indexOf(ten);
  if (i === -1) return md;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const lufs = lay("--lufs", null);
const crf = lay("--crf", "18");
const [comp, out] = args;
if (!comp || !out) {
  console.error("Cach dung: node scripts/xuat.mjs <CompositionId> <out.mp4> [--lufs -14] [--crf 18]");
  process.exit(1);
}
const tam = path.join(path.dirname(out), `.tam-${comp}`);
mkdirSync(tam, { recursive: true });
const hinh = path.join(tam, "hinh.mp4");
const tieng = path.join(tam, "tieng.wav");
// Windows: npx là file .cmd nên phải qua shell → tự đặt ngoặc kép cho từng tham số
const q = (s) => (/[\s"&|<>^]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s);
// REMOTION_BROWSER=<đường dẫn chrome>: dùng trình duyệt có sẵn trên máy (vd máy chạy sau proxy cần tin chứng chỉ riêng)
const trinhDuyet = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
const chay = (cmd, a) =>
  process.platform === "win32"
    ? execFileSync([cmd, ...a].map(q).join(" "), { stdio: "inherit", shell: true })
    : execFileSync(cmd, a, { stdio: "inherit" });

chay("npx", ["remotion", "render", comp, hinh, `--crf=${crf}`, "--muted", "--log=error", ...trinhDuyet]);
chay("npx", ["remotion", "render", comp, tieng, "--codec=wav", "--log=error", ...trinhDuyet]);
const af = lufs ? ["-af", `loudnorm=I=${lufs}:TP=-1.5:LRA=11`, "-ar", "48000"] : [];
chay("ffmpeg", ["-y", "-v", "error", "-i", hinh, "-i", tieng, "-map", "0:v", "-map", "1:a", "-c:v", "copy", ...af, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
rmSync(tam, { recursive: true, force: true });
console.log(`Xong: ${out}`);
