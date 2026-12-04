// Phiên âm video/âm thanh tiếng Việt ra phụ đề có mốc thời gian từng từ.
// Chạy máy nhà, không gửi gì lên mạng (chỉ tải whisper.cpp và mô hình ở lần đầu).
//
//   node scripts/phien-am.mjs <duong-dan-video> [--model large-v3-turbo] [--lang vi]
//
// Đầu ra, đặt trong public/phu-de/:
//   <ten>.json  — mảng Caption của @remotion/captions (mốc từng từ, dùng cho keyword/tô sáng)
//   <ten>.srt   — phụ đề theo cụm câu, mở được bằng mọi trình phát / CapCut / YouTube

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";
import { serializeSrt } from "@remotion/captions";

const WHISPER_VERSION = "1.9.2";
const WHISPER_DIR = path.resolve("whisper.cpp");

const args = process.argv.slice(2);
const layCo = (ten, macDinh) => {
  const i = args.indexOf(ten);
  if (i === -1) return macDinh;
  const giaTri = args[i + 1];
  args.splice(i, 2);
  return giaTri;
};
const model = layCo("--model", "large-v3-turbo");
const lang = layCo("--lang", "vi");
const chiCaiDat = args.includes("--chi-cai-dat");
const dauVao = args.filter((a) => a !== "--chi-cai-dat")[0];

// Bản zip whisper.cpp cho Windows bung ra thư mục Release\, nhưng @remotion/install-whisper-cpp
// lại tìm buildin\whisper-cli.exe → tự dời cho khớp (nếu không, lần chạy thứ hai sẽ báo thiếu file).
const doiThuMucWhisper = () => {
  const rel = path.join(WHISPER_DIR, "Release");
  const bin = path.join(WHISPER_DIR, "build", "bin");
  if (existsSync(path.join(rel, "whisper-cli.exe")) && !existsSync(path.join(bin, "whisper-cli.exe"))) {
    mkdirSync(path.dirname(bin), { recursive: true });
    renameSync(rel, bin);
  }
};
const caiWhisper = async () => {
  doiThuMucWhisper();
  await installWhisperCpp({ to: WHISPER_DIR, version: WHISPER_VERSION });
  doiThuMucWhisper();
  await downloadWhisperModel({ folder: WHISPER_DIR, model });
};

if (chiCaiDat) {
  await caiWhisper();
  console.log("Da cai xong Whisper va mo hinh " + model);
  process.exit(0);
}

if (!dauVao || !existsSync(dauVao)) {
  console.error("Cach dung: node scripts/phien-am.mjs <duong-dan-video>");
  process.exit(1);
}

const ten = path
  .basename(dauVao, path.extname(dauVao))
  .normalize("NFD")
  .replace(/[̀-ͯ]/g, "")
  .replace(/đ/g, "d")
  .replace(/Đ/g, "D")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const thuMucRa = path.resolve("public", "phu-de");
const thuMucTam = path.resolve(".tam-phien-am");
mkdirSync(thuMucRa, { recursive: true });
mkdirSync(thuMucTam, { recursive: true });

await caiWhisper();

// whisper.cpp chỉ nhận WAV 16 kHz mono
const wav = path.join(thuMucTam, `${ten}.wav`);
console.log("Tach am thanh 16 kHz...");
execFileSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", dauVao, "-vn", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav],
  { stdio: "inherit" },
);

console.log(`Phien am bang ${model} (${lang})...`);
const batDau = Date.now();
const ketQua = await transcribe({
  inputPath: wav,
  whisperPath: WHISPER_DIR,
  whisperCppVersion: WHISPER_VERSION,
  model,
  language: lang,
  tokenLevelTimestamps: true,
  splitOnWord: true,
  printOutput: false,
  onProgress: (p) => process.stdout.write(`\r  ${Math.round(p * 100)}%`),
});
process.stdout.write("\n");
const { captions } = toCaptions({ whisperCppOutput: ketQua });

// Gom từ thành cụm cho SRT: ngắt ở dấu câu, khoảng lặng > 0,6 s, hoặc cụm đã dài
const cum = [];
let hienTai = [];
for (const c of captions) {
  const truoc = hienTai[hienTai.length - 1];
  const lang = truoc ? c.startMs - truoc.endMs : 0;
  const dai = hienTai.length ? c.endMs - hienTai[0].startMs : 0;
  if (hienTai.length && (lang > 600 || dai > 3500 || hienTai.length >= 10)) {
    cum.push(hienTai);
    hienTai = [];
  }
  hienTai.push(c);
  if (/[.!?,;:…]$/.test(c.text.trim()) && hienTai.length >= 3) {
    cum.push(hienTai);
    hienTai = [];
  }
}
if (hienTai.length) cum.push(hienTai);

writeFileSync(path.join(thuMucRa, `${ten}.json`), JSON.stringify(captions, null, 2), "utf8");
writeFileSync(path.join(thuMucRa, `${ten}.srt`), serializeSrt({
    lines: cum.map((dong) => dong.map((c, i) => (i === 0 ? { ...c, text: c.text.trimStart() } : c))),
  }), "utf8");
rmSync(thuMucTam, { recursive: true, force: true });

const giay = ((Date.now() - batDau) / 1000).toFixed(0);
console.log(`Xong sau ${giay} giay: ${captions.length} tu, ${cum.length} cum.`);
console.log(`  public/phu-de/${ten}.json`);
console.log(`  public/phu-de/${ten}.srt`);
