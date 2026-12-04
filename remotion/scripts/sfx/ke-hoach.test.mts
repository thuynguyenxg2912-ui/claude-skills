// Chạy: node --test scripts/sfx/ke-hoach.test.ts   (Node 24 tự bỏ kiểu TypeScript)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lapKeHoachSfx, MAC_DINH, MAPPING, msSangFrame, type SfxEvent, type SfxSound } from "../../src/sfx/ke-hoach.ts";
import { existsSync } from "node:fs";

// Gộp hai kho giống src/sfx/thu-vien.ts (node không import được json theo kiểu bundler nên dựng lại ở đây)
const bo40: SfxSound[] = JSON.parse(readFileSync("public/audio/sfx/sfx-catalog.json", "utf8")).sounds.map((s: SfxSound) => ({ ...s, pack: "sfx-40" }));
const hc = JSON.parse(readFileSync("public/audio/sfx-external/sfx-hieu-chinh.json", "utf8")).sounds;
const NHOM: Record<string, string> = { impact: "impact", interface: "click", swishes: "whoosh", books: "paper", musicui: "chime", kalimba: "chime" };
const bo60: SfxSound[] = JSON.parse(readFileSync("public/audio/sfx-external/sfx-catalog-external.json", "utf8")).sounds.map((s: any) => ({
  ...s, pack: "sfx-external-60", category: s.id.includes("footstep") ? "footstep" : NHOM[s.category],
  syncPointMs: hc[s.id].syncPointMs, defaultGainDb: hc[s.id].gainDb, commercialUseStatus: "allowed-verified",
  roles: hc[s.id].roles, autoSelect: hc[s.id].autoSelect, duplicateOf: hc[s.id].duplicateOf,
}));
const thuVien: SfxSound[] = [...bo40, ...bo60];
const am = (id: string) => thuVien.find((s) => s.id === id)!;

test("syncPointMs: file bắt đầu sớm hơn điểm nhấn hình đúng bằng syncPoint, quy đổi frame đúng", () => {
  const w = am("whoosh-soft"); // điểm mạnh nằm giữa file
  const { phat } = lapKeHoachSfx([{ id: "a", atMs: 2000, soundId: "whoosh-soft" }], thuVien);
  assert.equal(phat[0].startMs, 2000 - w.syncPointMs);
  assert.equal(msSangFrame(phat[0].startMs, 30), Math.round(((2000 - w.syncPointMs) / 1000) * 30));
});

test("riser: cao trào ở cuối file khớp tiêu đề → bắt đầu trước gần trọn thời lượng", () => {
  const r = am("riser-short");
  const { phat } = lapKeHoachSfx([{ id: "r", atMs: 5000, soundId: "riser-short" }], thuVien);
  assert.ok(Math.abs(phat[0].startMs - (5000 - r.syncPointMs)) < 1e-6);
  assert.ok(r.syncPointMs > r.durationMs * 0.9);
});

test("cue sát frame 0: không ép về 0 — cắt đầu file để điểm nhấn vẫn đúng chỗ", () => {
  const { phat, nhatKy } = lapKeHoachSfx([{ id: "dau", atMs: 100, soundId: "whoosh-reverse" }], thuVien);
  const r = am("whoosh-reverse");
  assert.equal(phat[0].startMs, 0);
  assert.ok(Math.abs(phat[0].trimBeforeMs - (r.syncPointMs - 100)) < 1e-6);
  assert.ok(nhatKy.some((d) => d.includes("cắt")));
});

test("hai cue sát nhau: ưu tiên cao được giữ, cue kia bị bỏ hoặc hạ gain, có ghi lý do", () => {
  const cfg = { ...MAC_DINH, sfxDensity: "rich" as const };
  const { phat, nhatKy } = lapKeHoachSfx(
    [
      { id: "tieu-de", atMs: 1000, event: "title.major" },
      { id: "keyword", atMs: 1060, event: "keyword.pop" },
    ],
    thuVien,
    cfg,
  );
  assert.ok(phat.some((p) => p.cueId === "tieu-de"));
  const k = phat.find((p) => p.cueId === "keyword");
  assert.ok(!k || k.gainDb < am(k.soundId).defaultGainDb);
  assert.ok(nhatKy.some((d) => d.startsWith("keyword:")));
});

test("âm có đuôi dài: cue đè lên đuôi âm mạnh bị giới hạn bởi maxConcurrentSfx", () => {
  const cfg = { ...MAC_DINH, sfxDensity: "rich" as const, maxConcurrentSfx: 1, minGapMs: 50 };
  const { phat } = lapKeHoachSfx(
    [
      { id: "chuong", atMs: 1000, soundId: "bell-soft", priority: 3 },
      { id: "pop", atMs: 1400, soundId: "pop-soft", priority: 2 }, // chuông còn vang ~1,4 s
    ],
    thuVien,
    cfg,
  );
  assert.deepEqual(phat.map((p) => p.cueId), ["chuong"]);
});

test("soundId thiếu: bỏ cue, ghi nhật ký, không tạo đường dẫn giả", () => {
  const { phat, nhatKy } = lapKeHoachSfx([{ id: "x", atMs: 500, soundId: "khong-ton-tai" }], thuVien);
  assert.equal(phat.length, 0);
  assert.ok(nhatKy[0].includes("khong-ton-tai"));
});

test("biến thể theo video (mặc định): cùng loại sự kiện → cùng một âm cả video; render lại không đổi", () => {
  const cues = Array.from({ length: 8 }, (_, i) => ({ id: `kw-${i}`, atMs: 1000 + i * 1000, event: "keyword.pop" as const }));
  const a = lapKeHoachSfx(cues, thuVien, { ...MAC_DINH, seed: "video-A" }).phat.map((p) => p.soundId);
  const b = lapKeHoachSfx(cues, thuVien, { ...MAC_DINH, seed: "video-A" }).phat.map((p) => p.soundId);
  assert.deepEqual(a, b);
  assert.equal(new Set(a).size, 1);
  assert.ok(MAPPING["keyword.pop"].includes(a[0]));
});

test("biến thể theo cue: xác định theo seed, không lặp cùng sample hai lần liền", () => {
  const cues = Array.from({ length: 12 }, (_, i) => ({ id: `kw-${i}`, atMs: i * 1000, event: "keyword.pop" as const }));
  const cfg = { ...MAC_DINH, seed: "s1", variantPer: "cue" as const };
  const a = lapKeHoachSfx(cues, thuVien, cfg).phat.map((p) => p.soundId);
  assert.deepEqual(a, lapKeHoachSfx(cues, thuVien, cfg).phat.map((p) => p.soundId));
  for (let i = 1; i < a.length; i++) assert.notEqual(a[i], a[i - 1]);
});

test("kho gộp: 100 file có thật trên đĩa, id không trùng, 8 âm trùng nguồn không được tự chọn", () => {
  assert.equal(thuVien.length, 100);
  assert.equal(new Set(thuVien.map((s) => s.id)).size, 100);
  for (const s of thuVien) assert.ok(s.file && existsSync("public/" + s.file), s.id);
  const trung = thuVien.filter((s) => s.duplicateOf);
  assert.equal(trung.length, 8);
  for (const s of trung) assert.equal(s.autoSelect, false);
});

test("mọi id trong MAPPING đều có thật, ready, và không phải âm trùng", () => {
  for (const [ev, ids] of Object.entries(MAPPING)) for (const id of ids) {
    const s = thuVien.find((x) => x.id === id);
    assert.ok(s && s.status === "ready" && s.autoSelect !== false, `${ev} → ${id}`);
  }
});

test("bước chân không bao giờ được chọn cho sự kiện chữ; chỉ ra khi cue là scene.footstep", () => {
  const chu: SfxEvent[] = ["keyword.pop", "keyword.slide", "keyword.highlight", "list.item", "title.major", "number.reveal", "result.positive", "cta.reveal"];
  for (const ev of chu) for (const seed of ["a", "b", "c", "d", "e"]) {
    const { phat } = lapKeHoachSfx([{ id: "x", atMs: 1000, event: ev }], thuVien, { ...MAC_DINH, seed, sfxDensity: "rich" });
    assert.ok(!phat[0] || phat[0].category !== "footstep", `${ev}/${seed}`);
  }
  const { phat } = lapKeHoachSfx([{ id: "buoc", atMs: 1000, event: "scene.footstep" }], thuVien);
  assert.equal(phat[0].category, "footstep");
});

test("mật độ subtle chỉ giữ cue ưu tiên 3; dB đổi sang volume tuyến tính, không truyền dB âm trực tiếp", () => {
  const cues = [
    { id: "kw", atMs: 1000, event: "keyword.pop" as const },
    { id: "cta", atMs: 3000, event: "cta.reveal" as const },
  ];
  const { phat } = lapKeHoachSfx(cues, thuVien, { ...MAC_DINH, sfxDensity: "subtle" });
  assert.deepEqual(phat.map((p) => p.cueId), ["cta"]);
  assert.ok(phat[0].volume > 0 && phat[0].volume <= 1);
  assert.ok(Math.abs(phat[0].volume - Math.min(1, 10 ** (phat[0].gainDb / 20))) < 1e-9);
});

test("group: các mục cùng một danh sách dùng chung một âm", () => {
  const cues = [0, 1, 2].map((i) => ({ id: `muc-${i}`, atMs: 1000 + i * 1300, event: "list.item" as const, group: "ds" }));
  const ids = new Set(lapKeHoachSfx(cues, thuVien).phat.map((p) => p.soundId));
  assert.equal(ids.size, 1);
});
