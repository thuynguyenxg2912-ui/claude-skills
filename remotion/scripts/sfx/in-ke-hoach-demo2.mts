// In kế hoạch SFX của KeywordSfxDemo2 (kho gộp): node --no-warnings scripts/sfx/in-ke-hoach-demo2.mts
import { readFileSync } from "node:fs";
import { lapKeHoachSfx, MAC_DINH, type SfxSound } from "../../src/sfx/ke-hoach.ts";
import { cues2 } from "../../src/sfx/demo2-cues.ts";
const bo40 = JSON.parse(readFileSync("public/audio/sfx/sfx-catalog.json", "utf8")).sounds;
const hc = JSON.parse(readFileSync("public/audio/sfx-external/sfx-hieu-chinh.json", "utf8")).sounds;
const N: Record<string, string> = { impact: "impact", interface: "click", swishes: "whoosh", books: "paper", musicui: "chime", kalimba: "chime" };
const bo60 = JSON.parse(readFileSync("public/audio/sfx-external/sfx-catalog-external.json", "utf8")).sounds.map((s: any) => ({ ...s, category: s.id.includes("footstep") ? "footstep" : N[s.category], syncPointMs: hc[s.id].syncPointMs, defaultGainDb: hc[s.id].gainDb, commercialUseStatus: "allowed-verified", autoSelect: hc[s.id].autoSelect, duplicateOf: hc[s.id].duplicateOf }));
const { phat, nhatKy } = lapKeHoachSfx(cues2, [...bo40, ...bo60] as SfxSound[], { ...MAC_DINH, sfxDensity: "balanced", seed: "keyword-demo-2" });
console.log(`cue: ${cues2.length}, phát: ${phat.length}, nhóm: ${[...new Set(phat.map((p) => p.category))].join(", ")}`);
for (const p of phat) console.log(`  ${(p.hitMs / 1000).toFixed(2)}s  ${p.soundId.padEnd(26)} ${p.category.padEnd(6)} ${p.gainDb.toFixed(1)} dB  <- ${p.ref ?? p.cueId}`);
for (const d of nhatKy) console.log("  - " + d);
