// In kế hoạch SFX của KeywordSfxDemo từ ĐÚNG dữ liệu cue video dùng: node --no-warnings scripts/sfx/in-ke-hoach-demo.mts
import { readFileSync } from "node:fs";
import { lapKeHoachSfx, MAC_DINH } from "../../src/sfx/ke-hoach.ts";
import { cues } from "../../src/sfx/demo-cues.ts";
const thuVien = JSON.parse(readFileSync("public/audio/sfx/sfx-catalog.json", "utf8")).sounds;
const { phat, nhatKy } = lapKeHoachSfx(cues, thuVien, { ...MAC_DINH, sfxDensity: "balanced", seed: "keyword-demo" });
console.log(`cue: ${cues.length}, phát: ${phat.length}`);
for (const p of phat) console.log(`  ${(p.hitMs / 1000).toFixed(2)}s  ${p.soundId.padEnd(16)} ${p.gainDb.toFixed(1)} dB  <- ${p.ref ?? p.cueId}`);
for (const d of nhatKy) console.log("  - " + d);
