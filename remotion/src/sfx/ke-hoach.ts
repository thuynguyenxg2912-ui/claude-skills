// Bộ lập kế hoạch SFX — thuần TypeScript, không phụ thuộc Remotion/React để chạy test bằng node.
// Nhận danh sách cue (điểm nhấn hình ảnh) → trả về danh sách âm cần phát (đã chọn âm, căn điểm nhấn,
// lọc mật độ, gỡ va chạm) kèm nhật ký lý do.

export type SfxCategory = "pop" | "click" | "whoosh" | "impact" | "chime" | "riser" | "paper" | "utility" | "footstep";

export type SfxSound = {
  id: string;
  category: SfxCategory;
  file: string | null;
  status: "ready" | "missing";
  durationMs: number;
  syncPointMs: number;
  defaultGainDb: number;
  minGapMs: number;
  commercialUseStatus: string;
  pack?: string; // "sfx-40" | "sfx-external-60"
  roles?: string[];
  autoSelect?: boolean; // false → chỉ dùng khi cue ghi soundId
  duplicateOf?: string | null;
};

export type SfxEvent =
  | "keyword.pop"
  | "keyword.slide"
  | "keyword.highlight"
  | "list.item"
  | "title.major"
  | "number.reveal"
  | "result.positive"
  | "warning"
  | "document.reveal"
  | "transition.section"
  | "cta.reveal"
  | "logo.outro"
  | "notify"
  | "list.scroll"
  | "ui.panel"
  | "scene.footstep"; // chỉ cho cảnh có bước chân — không bao giờ gắn vào chữ

export type SfxCue = {
  id: string; // định danh ổn định — dùng làm hạt giống chọn biến thể
  atMs: number; // thời điểm hình đạt điểm nhấn, trên timeline ĐẦU RA (toàn composition)
  event?: SfxEvent; // để hệ thống tự chọn âm
  soundId?: string; // ghi đè: dùng đúng âm này
  gainDb?: number; // chỉnh thêm cho riêng cue
  fadeInMs?: number;
  fadeOutMs?: number;
  priority?: 1 | 2 | 3; // 3 = quan trọng nhất
  ref?: string; // keyword/scene liên quan, để đọc nhật ký
  group?: string; // các cue cùng nhóm (vd. 3 mục của một danh sách) dùng chung MỘT âm cho nhất quán
  allowOverlap?: boolean; // chồng âm có chủ đích (vd. whoosh-reverse dẫn vào impact) — bỏ qua kiểm tra khoảng nghỉ
};

export type SfxDensity = "subtle" | "balanced" | "rich";

export type SfxConfig = {
  sfxEnabled: boolean;
  sfxDensity: SfxDensity;
  masterSfxGainDb: number;
  categoryGainDb: Partial<Record<SfxCategory, number>>;
  minGapMs: number;
  maxConcurrentSfx: number;
  seed: string;
  // "video": mỗi loại sự kiện dùng MỘT âm cho cả video (nhất quán, 3–5 âm chủ đạo)
  // "cue": mỗi cue có thể ra biến thể khác (tránh lặp liền) — dùng cho video dài nhiều nhịp
  variantPer: "video" | "cue";
  allowImpacts: boolean;
  allowRisers: boolean;
  debugSfxCues: boolean;
  // vùng đang có thoại (ms, timeline đầu ra) — SFX rơi vào đây bị hạ thêm talkDuckDb
  talkRegionsMs?: [number, number][];
  talkDuckDb?: number;
};

export const MAC_DINH: SfxConfig = {
  sfxEnabled: true,
  sfxDensity: "balanced",
  masterSfxGainDb: 0,
  categoryGainDb: {},
  minGapMs: 250,
  maxConcurrentSfx: 2,
  seed: "mac-dinh",
  variantPer: "video",
  allowImpacts: true,
  allowRisers: true,
  debugSfxCues: false,
  talkDuckDb: -3,
};

// Mapping sự kiện → danh sách âm theo thứ tự ưu tiên (các biến thể có tính chất tương đồng)
// Chọn lọc tay từ cả hai kho (bộ 40 = id không tiền tố, bộ 60 = "ext-…"). Âm trùng nhau giữa hai kho
// chỉ giữ bản của bộ 40. Âm không có trong danh sách vẫn dùng được bằng soundId.
export const MAPPING: Record<SfxEvent, string[]> = {
  "keyword.pop": ["pop-warm", "pop-soft", "ext-interface-drop-001", "ext-musicui-click-2", "pop-crisp"],
  "keyword.slide": ["whoosh-short", "ext-swishes-swish-1", "ext-swishes-swish-4", "ext-swishes-swish-8", "whoosh-soft"],
  "keyword.highlight": ["marker-stroke", "tick-light"],
  "list.item": ["click-soft", "tick-light", "ext-musicui-click-3", "tap-wood"],
  "title.major": ["impact-soft", "impact-tight", "ext-musicui-dum", "impact-low"],
  "number.reveal": ["pop-deep", "ext-musicui-dum", "tap-wood"],
  "result.positive": ["chime-warm", "ext-kalimba-kalimba", "ding-short", "ext-musicui-ding", "chime-double"],
  warning: ["impact-muted", "pop-deep"], // không dùng chime "thành công" cho cảnh báo
  "document.reveal": ["ext-books-bookflip2", "ext-books-bookflip4", "page-turn", "paper-slide"],
  "transition.section": ["whoosh-deep", "ext-swishes-swish-7", "whoosh-air", "ext-swishes-swish-9", "transition-swish"],
  "cta.reveal": ["click-dry", "ext-musicui-click-2", "ding-short"],
  "logo.outro": ["logo-resolve", "ext-musicui-ding-deep"],
  notify: ["ext-musicui-chimes", "ext-musicui-ding", "ding-short"],
  "list.scroll": ["ext-interface-scroll-001"],
  "ui.panel": ["ext-interface-open-001", "ext-interface-maximize-001"],
  "scene.footstep": ["ext-impact-footstep-wood-000", "ext-impact-footstep-concrete-000", "ext-impact-footstep-carpet-000"],
};

const UU_TIEN_MAC_DINH: Record<SfxEvent, 1 | 2 | 3> = {
  "keyword.pop": 2, "keyword.slide": 1, "keyword.highlight": 1, "list.item": 2, "title.major": 3,
  "number.reveal": 2, "result.positive": 3, warning: 3, "document.reveal": 2, "transition.section": 2,
  "cta.reveal": 3, "logo.outro": 3, notify: 2, "list.scroll": 1, "ui.panel": 1, "scene.footstep": 2,
};
const NGUONG_MAT_DO: Record<SfxDensity, number> = { subtle: 3, balanced: 2, rich: 1 };
const MANH: SfxCategory[] = ["impact", "riser", "whoosh", "footstep"]; // âm mạnh: mặc định không cho đè nhau

export const dbSangGain = (db: number) => Math.pow(10, db / 20);

// Băm chuỗi ổn định (FNV-1a) — cùng seed + cue.id luôn ra cùng biến thể
const bam = (s: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
};

export type SfxPhat = {
  cueId: string;
  soundId: string;
  file: string;
  category: SfxCategory;
  hitMs: number; // điểm nhấn hình
  startMs: number; // lúc file bắt đầu phát (đã trừ syncPoint, >= 0)
  trimBeforeMs: number; // cắt đầu file khi startMs lẽ ra âm
  endMs: number;
  gainDb: number;
  volume: number; // tuyến tính, đã chặn <= 1
  fadeInMs: number;
  fadeOutMs: number;
  priority: number;
  ref?: string;
  allowOverlap?: boolean;
};
export type SfxKeHoach = { phat: SfxPhat[]; nhatKy: string[] };

export const lapKeHoachSfx = (cues: SfxCue[], thuVien: SfxSound[], cfg: SfxConfig = MAC_DINH): SfxKeHoach => {
  const nhatKy: string[] = [];
  if (!cfg.sfxEnabled) return { phat: [], nhatKy: ["SFX đang tắt (sfxEnabled=false)"] };
  const theoId = new Map(thuVien.map((s) => [s.id, s]));
  const dungDuoc = (s: SfxSound | undefined): s is SfxSound =>
    !!s && s.status === "ready" && !!s.file && s.commercialUseStatus.startsWith("allowed");
  const vuaDungGanNhat = new Map<SfxEvent, string>();
  const amCuaNhom = new Map<string, string>();

  const ungVien: SfxPhat[] = [];
  for (const c of [...cues].sort((a, b) => a.atMs - b.atMs || a.id.localeCompare(b.id))) {
    const uuTien = c.priority ?? (c.event ? UU_TIEN_MAC_DINH[c.event] : 2);
    if (uuTien < NGUONG_MAT_DO[cfg.sfxDensity]) {
      nhatKy.push(`${c.id}: bỏ — mật độ ${cfg.sfxDensity} chỉ giữ ưu tiên ≥ ${NGUONG_MAT_DO[cfg.sfxDensity]}`);
      continue;
    }
    let am: SfxSound | undefined;
    if (c.soundId) {
      am = theoId.get(c.soundId);
      if (!dungDuoc(am)) {
        nhatKy.push(`${c.id}: bỏ — soundId "${c.soundId}" không có, chưa ready hoặc chưa rõ quyền`);
        continue;
      }
    } else if (c.event && c.group && amCuaNhom.has(c.group)) {
      am = theoId.get(amCuaNhom.get(c.group)!)!;
    } else if (c.event) {
      const ds = MAPPING[c.event].map((id) => theoId.get(id)).filter(dungDuoc).filter((s) => s.autoSelect !== false);
      if (!ds.length) {
        nhatKy.push(`${c.id}: bỏ — sự kiện ${c.event} không còn âm ready`);
        continue;
      }
      let i: number;
      if (cfg.variantPer === "video") {
        i = bam(`${cfg.seed}|${c.event}`) % ds.length; // cả video dùng một âm cho loại sự kiện này
      } else {
        i = bam(`${cfg.seed}|${c.id}`) % ds.length;
        if (ds.length > 1 && ds[i].id === vuaDungGanNhat.get(c.event)) i = (i + 1) % ds.length; // tránh lặp liền
      }
      am = ds[i];
      vuaDungGanNhat.set(c.event, am.id);
      if (c.group) amCuaNhom.set(c.group, am.id);
    } else {
      nhatKy.push(`${c.id}: bỏ — thiếu cả event lẫn soundId`);
      continue;
    }
    if (!am) continue;
    if ((am.category === "impact" || am.category === "footstep") && !cfg.allowImpacts) { nhatKy.push(`${c.id}: bỏ — allowImpacts=false`); continue; }
    if (am.category === "riser" && !cfg.allowRisers) { nhatKy.push(`${c.id}: bỏ — allowRisers=false`); continue; }

    // Căn điểm nhấn: file bắt đầu sớm hơn điểm nhấn hình đúng bằng syncPointMs
    let startMs = c.atMs - am.syncPointMs;
    let trimBeforeMs = 0;
    if (startMs < 0) {
      trimBeforeMs = -startMs;
      startMs = 0;
      nhatKy.push(`${c.id}: điểm nhấn sát đầu video → cắt ${trimBeforeMs.toFixed(0)} ms đầu file, vẫn giữ đồng bộ`);
    }
    const trongThoai = (cfg.talkRegionsMs ?? []).some(([a, b]) => c.atMs >= a && c.atMs < b);
    const gainDb = am.defaultGainDb + cfg.masterSfxGainDb + (cfg.categoryGainDb[am.category] ?? 0) + (c.gainDb ?? 0) + (trongThoai ? (cfg.talkDuckDb ?? 0) : 0);
    ungVien.push({
      cueId: c.id, soundId: am.id, file: am.file!, category: am.category, hitMs: c.atMs, startMs, trimBeforeMs,
      endMs: startMs + am.durationMs - trimBeforeMs, gainDb, volume: 0, fadeInMs: c.fadeInMs ?? 0, fadeOutMs: c.fadeOutMs ?? 0,
      priority: uuTien, ref: c.ref, allowOverlap: c.allowOverlap,
    });
  }

  // Gỡ va chạm: xét theo điểm nhấn; ưu tiên cao thắng, bằng nhau thì cue trước thắng
  const giu: SfxPhat[] = [];
  for (const p of [...ungVien].sort((a, b) => b.priority - a.priority || a.hitMs - b.hitMs)) {
    const am = theoId.get(p.soundId)!;
    const sat = p.allowOverlap ? undefined : giu.find((k) => !k.allowOverlap && Math.abs(k.hitMs - p.hitMs) < Math.max(cfg.minGapMs, am.minGapMs, theoId.get(k.soundId)!.minGapMs));
    if (sat) {
      const haiManh = MANH.includes(p.category) && MANH.includes(sat.category);
      const nhe = !MANH.includes(p.category);
      if (!haiManh && nhe && Math.abs(sat.hitMs - p.hitMs) >= 0.6 * cfg.minGapMs) {
        p.gainDb -= 6;
        nhatKy.push(`${p.cueId}: giảm 6 dB — sát "${sat.cueId}" (${Math.abs(sat.hitMs - p.hitMs).toFixed(0)} ms)`);
      } else {
        nhatKy.push(`${p.cueId}: bỏ — quá sát "${sat.cueId}" (${Math.abs(sat.hitMs - p.hitMs).toFixed(0)} ms), ưu tiên ${p.priority} ≤ ${sat.priority}`);
        continue;
      }
    }
    // Giới hạn số âm cùng vang một lúc (tính cả đuôi âm)
    const dangVang = giu.filter((k) => k.startMs < p.endMs && p.startMs < k.endMs).length;
    if (dangVang >= cfg.maxConcurrentSfx) {
      nhatKy.push(`${p.cueId}: bỏ — đã có ${dangVang} âm đang vang (maxConcurrentSfx=${cfg.maxConcurrentSfx})`);
      continue;
    }
    giu.push(p);
  }
  for (const p of giu) {
    p.volume = dbSangGain(p.gainDb);
    if (p.volume > 1) {
      nhatKy.push(`${p.cueId}: gain ${p.gainDb.toFixed(1)} dB > 0 → chặn ở 0 dB (volume 1)`);
      p.volume = 1;
    }
  }
  giu.sort((a, b) => a.startMs - b.startMs);
  return { phat: giu, nhatKy };
};

// Đổi ms sang frame: làm tròn tới frame gần nhất (sai lệch tối đa nửa frame, ~17 ms ở 30 fps)
export const msSangFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);
