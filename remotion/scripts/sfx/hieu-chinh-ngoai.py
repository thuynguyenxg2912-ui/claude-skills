# Hiệu chỉnh bộ 60 âm ngoài → public/audio/sfx-external/sfx-hieu-chinh.json
# KHÔNG sửa catalog gốc của gói (sfx-catalog-external.json). File này chỉ bổ sung:
#   - syncPointMs đo lại cùng phương pháp với bộ 40 (đỉnh bao hình / khởi phát), kèm lý do khi khác catalog
#   - gainDb cân theo độ to ngắn hạn giống bộ 40 (momentary max → ~-26 LUFS), để hai bộ nghe đồng đều
#   - vai trò (roles), chỉ được tự chọn hay không, và âm trùng với bộ 40
#   python scripts/sfx/hieu-chinh-ngoai.py
import json, os, subprocess, wave
import numpy as np

CAT = "public/audio/sfx-external/sfx-catalog-external.json"
CU = "public/audio/sfx/sfx-catalog.json"
RA = "public/audio/sfx-external/sfx-hieu-chinh.json"
ext = json.load(open(CAT, encoding="utf-8"))["sounds"]
cu = json.load(open(CU, encoding="utf-8"))["sounds"]

# Âm trùng file gốc với bộ 40 (đã kiểm bằng tên file gốc Kenney + mã băm bản gốc)
ten_goc_cu = {(s.get("originalFile") or "").split("/")[-1].lower(): s["id"] for s in cu}

# Điểm nhấn: mặc định lấy đỉnh bao hình; các âm nhiều nhịp lấy khởi phát của nhịp đầu
KHOI_PHAT = {"ext-interface-scroll-001", "ext-musicui-chimes", "ext-books-bookflip1", "ext-books-bookflip3",
             "ext-books-bookflip5", "ext-books-bookflip6", "ext-books-bookflip7", "ext-books-bookflip8"}

def vai_tro(s):
    i = s["id"]
    if "footstep" in i: return ["scene.footstep"], True, "Chỉ dùng cho cảnh có bước chân; không gắn vào chữ."
    if i == "ext-books-bookflip7": return ["ambience"], False, "Tràng lật sách 21 s — không dùng làm tiếng nhấn; cắt đoạn khi cần nền."
    if "bookflip" in i: return ["document.reveal"], True, ""
    if "swish" in i: return ["keyword.slide", "transition.section"], True, ""
    if i == "ext-kalimba-kalimba": return ["result.positive"], True, "Có cao độ — nghe lại khi có nhạc nền."
    if i in ("ext-musicui-ding", "ext-musicui-chimes"): return ["result.positive", "notify"], True, "Có cao độ — nghe lại khi có nhạc nền."
    if i == "ext-musicui-ding-deep": return ["logo.outro", "title.major"], True, "Đuôi ~1,9 s."
    if i == "ext-musicui-dum": return ["title.major", "number.reveal"], True, ""
    if i.startswith("ext-musicui-click"): return ["keyword.pop", "list.item", "cta.reveal"], True, ""
    if i == "ext-interface-scroll-001": return ["list.scroll"], True, "Chuỗi tách lặp 1 s — cho danh sách cuộn."
    if i in ("ext-interface-drop-001", "ext-interface-pluck-001", "ext-interface-bong-001"): return ["keyword.pop"], True, ""
    if i in ("ext-interface-click-001", "ext-interface-back-001", "ext-interface-switch-001"): return ["list.item"], True, ""
    if i in ("ext-interface-open-001", "ext-interface-close-001", "ext-interface-maximize-001", "ext-interface-minimize-001"): return ["ui.panel"], True, "Mở/đóng khung, phóng/thu."
    if i == "ext-interface-confirmation-001": return ["result.positive"], True, ""
    if i == "ext-interface-glass-001": return ["keyword.pop", "cta.reveal"], True, ""
    if "impactbell" in i: return ["title.major"], True, "Đuôi chuông ~1,5 s — dùng thưa."
    if "impact" in i: return ["title.major", "material"], True, "Âm vật liệu — tiêu đề chọn lọc."
    return [], True, ""

def doc(f):
    w = wave.open(f)
    a = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float).reshape(-1, w.getnchannels()) / 32768
    return w.getframerate(), a

def momentary_max(f):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "apad=pad_dur=0.5,ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    ms = [float(l.split("M:")[1].split()[0]) for l in r.splitlines() if " M:" in l]
    return max(ms) if ms else None

LECH_NHOM = {"impact": 0, "interface": -2, "swishes": -1, "books": 0, "musicui": -1, "kalimba": -1}
ra = {}
for s in ext:
    f = "public/" + s["file"]
    sr, a = doc(f)
    m = np.abs(a).max(1)
    env = np.convolve(m, np.ones(96) / 96, "same")
    if s["id"] in KHOI_PHAT:
        sync = float(np.argmax(env > env.max() * 0.3)) / sr * 1000; cach = "onset-30pct"
    else:
        sync = float(env.argmax()) / sr * 1000; cach = "envelope-peak"
    lu = momentary_max(f)
    gain = round(max(-24, min(6, (-26 - lu) + LECH_NHOM[s["category"]])), 1) if lu is not None else s["defaultGainDb"]
    roles, tu_chon, ghi = vai_tro(s)
    trung = ten_goc_cu.get(os.path.basename(s["originalFilename"]).lower())
    stereo_that = a.shape[1] == 2 and float(np.corrcoef(a[:, 0], a[:, 1])[0, 1]) < 0.999
    ra[s["id"]] = {
        "syncPointMs": round(sync, 1),
        "syncPointMethod": cach,
        "catalogSyncPointMs": s["syncPointMs"],
        "syncPointStatus": "measured from waveform; not listened" + ("" if abs(sync - s["syncPointMs"]) <= 17 else " — differs from pack estimate by >1 frame"),
        "gainDb": gain,
        "packDefaultGainDb": s["defaultGainDb"],
        "momentaryMaxLufs": lu,
        "roles": roles,
        "autoSelect": tu_chon and not trung,
        "duplicateOf": trung,
        "trueStereo": stereo_that,
        "note": ghi + (f" Trùng file gốc với `{trung}` của bộ 40 — không đưa vào tự chọn." if trung else ""),
    }
json.dump({"version": 1, "generatedBy": "scripts/sfx/hieu-chinh-ngoai.py", "sounds": ra},
          open(RA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tr = [k for k, v in ra.items() if v["duplicateOf"]]
print("hieu chinh", len(ra), "| trung bo 40:", len(tr), "| tu chon:", sum(v["autoSelect"] for v in ra.values()),
      "| sync lech >1 frame:", sum("differs" in v["syncPointStatus"] for v in ra.values()))
