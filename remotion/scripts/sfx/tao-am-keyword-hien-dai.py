# Tạo bộ âm keyword "hiện đại" (tự tổng hợp bằng numpy — không lấy âm của ai, dùng tự do):
# whoosh có lực, tiếng trầm "thụp", lấp lánh, glitch, gõ phím mềm, riser+hit, nở sáng...
# Mỗi âm chuẩn hoá đỉnh -1 dBFS rồi cân độ to ngắn hạn về ~-14 LUFS (≈ ngang giọng nói đã chuẩn -16 LUFS):
# đây là bộ âm để NGHE RÕ, khác bộ 40 cũ cân ở -26 LUFS (quá nhỏ so với giọng).
#   python scripts/sfx/tao-am-keyword-hien-dai.py   → public/audio/sfx-hien-dai/*.wav + catalog
import json, os, subprocess, wave
import numpy as np

SR = 48000
RA = os.path.join("public", "audio", "sfx-hien-dai")
os.makedirs(RA, exist_ok=True)
rng = np.random.default_rng(20261001)

def t(dur): return np.arange(int(SR * dur)) / SR
def env(n, a, d, cong=3.0):
    """đường bao: lên trong a giây, tắt dần mũ trong phần còn lại"""
    x = np.ones(n); na = max(1, int(SR * a))
    x[:na] = np.linspace(0, 1, na) ** 2
    rest = n - na
    if rest > 0: x[na:] = np.exp(-cong * np.linspace(0, 1, rest) * (d / max(d, 1e-9)) * 3)
    return x
def loc_bang(x, lo, hi):
    """lọc dải bằng FFT (đủ tốt cho âm ngắn)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def quet_on(dur, f0, f1, do_rong=0.35):
    """tiếng gió quét: nhiễu đi qua dải lọc trượt tần số theo từng khúc"""
    n = int(SR * dur); y = np.zeros(n); khuc = 24; L = n // khuc
    noise = rng.standard_normal(n)
    for i in range(khuc):
        fc = f0 * (f1 / f0) ** (i / (khuc - 1))
        seg = noise[i * L:(i + 1) * L + L]
        s = loc_bang(seg, fc * (1 - do_rong), fc * (1 + do_rong))
        w = np.hanning(len(s)); y[i * L:i * L + len(s)] += (s * w)[: n - i * L]
    return y
def thup(dur, f0=95, f1=42, cong=6):
    tt = t(dur); pha = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (tt / dur)) / SR
    return np.sin(pha) * np.exp(-cong * tt / dur)
def click(dur=0.012, f=3200):
    tt = t(dur); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 400)
def vang(x, tre=0.045, lan=5, giam=0.45):
    """tiếng vọng ngắn cho dày âm"""
    y = np.concatenate([x, np.zeros(int(SR * tre * lan))])
    for k in range(1, lan + 1):
        d = int(SR * tre * k); y[d:d + len(x)] += x * (giam ** k)
    return y
def dat(a, b, o=0.0):
    """đặt b vào a tại o giây (tự nới a)"""
    i = int(SR * o); n = max(len(a), i + len(b)); y = np.zeros(n); y[:len(a)] += a; y[i:i + len(b)] += b; return y

AM = {}
# 1. whoosh + thụp: keyword bật vào (âm chủ lực)
w = quet_on(0.26, 600, 5200); w = w * np.linspace(0.2, 1, len(w)) ** 1.5
AM["kw-whoosh-hit"] = (dat(w * 0.8, thup(0.38) * 1.2 + loc_bang(rng.standard_normal(len(t(0.38))), 2000, 9000) * np.exp(-t(0.38) * 30) * 0.4, 0.22), "keyword.pop", "Whoosh ngắn + tiếng trầm thụp khi chữ chạm vào")
# 2. vuốt nhanh: chữ trượt ngang/dòng phụ
_sw = quet_on(0.2, 1800, 7000, 0.5)
AM["kw-swipe"] = (_sw * np.sin(np.linspace(0, np.pi, len(_sw))) ** 1.2, "keyword.slide", "Vuốt gió nhanh, sáng — cho dòng phụ, chữ trượt")
# 3. trầm boom: số lớn, tiêu đề
b = dat(thup(0.6, 70, 34, 4) * 1.3, click(0.02, 1800) * 0.5)
AM["kw-bass-hit"] = (vang(b, 0.06, 3, 0.3), "title.major", "Tiếng trầm boom có lực — tiêu đề, con số lớn")
# 4. lấp lánh
n = int(SR * 0.9); s = np.zeros(n)
for k in range(28):
    o = rng.uniform(0, 0.55); f = rng.uniform(3500, 9500); d = rng.uniform(0.08, 0.25)
    tt = t(d); s = dat(s, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 25) * rng.uniform(0.3, 1), o)
AM["kw-shimmer"] = (vang(s[:n] * np.linspace(1, 0.6, n), 0.05, 4, 0.4), "keyword.highlight", "Lấp lánh — chữ phát sáng, vàng sang, spa")
# 5. glitch số
g = np.zeros(0)
for k in range(7):
    d = rng.uniform(0.018, 0.045); tt = t(d); f = rng.choice([220, 440, 880, 1320, 3000])
    sq = np.sign(np.sin(2 * np.pi * f * tt)) * 0.6 + rng.standard_normal(len(tt)) * 0.25
    g = np.concatenate([g, sq * (1 if k % 2 == 0 else 0.4), np.zeros(int(SR * rng.uniform(0.005, 0.02)))])
AM["kw-glitch"] = (dat(g, thup(0.2, 120, 60, 8) * 0.8, 0.0), "warning", "Glitch kỹ thuật số — cảnh báo, gạch ngang, tách màu RGB")
# 6. gõ phím mềm (một tiếng) — dùng lặp cho hiệu ứng chữ hiện từng ký tự
k1 = dat(loc_bang(rng.standard_normal(len(t(0.04))), 1500, 6000) * np.exp(-t(0.04) * 160), click(0.01, 2400) * 0.6)
AM["kw-type"] = (k1, "ui.type", "Gõ phím mềm — lặp theo từng ký tự (giảm âm lượng khi lặp)")
# 7. riser + hit
r = quet_on(0.55, 300, 6000, 0.3); r = r * np.linspace(0, 1, len(r)) ** 2.5
AM["kw-riser-hit"] = (dat(r * 0.7, dat(thup(0.45, 90, 40, 5) * 1.2, loc_bang(rng.standard_normal(len(t(0.3))), 3000, 12000) * np.exp(-t(0.3) * 18) * 0.5), 0.52), "number.reveal", "Dâng lên rồi đập — đếm số, công bố")
# 8. chạm UI sạch
u = dat(np.sin(2 * np.pi * 1240 * t(0.09)) * np.exp(-t(0.09) * 55) * 0.7 + np.sin(2 * np.pi * 1860 * t(0.09)) * np.exp(-t(0.09) * 70) * 0.35, click(0.008, 4200) * 0.5)
AM["kw-ui-tap"] = (vang(u, 0.035, 2, 0.25), "ui.panel", "Chạm giao diện sạch, hiện đại — bong bóng, nút, khung, dấu tích")
# 9. nở sáng (swell ngược tới đỉnh) — chữ mờ → nét
sw = loc_bang(rng.standard_normal(len(t(0.42))), 800, 9000) * np.linspace(0, 1, len(t(0.42))) ** 3
AM["kw-bloom"] = (dat(sw * 0.8, np.sin(2 * np.pi * 660 * t(0.3)) * np.exp(-t(0.3) * 12) * 0.35 + np.sin(2 * np.pi * 990 * t(0.3)) * np.exp(-t(0.3) * 14) * 0.2, 0.4), "keyword.bloom", "Nở sáng: hơi thở dâng lên rồi ngân — chữ mờ sang nét")
# 10. tách tách danh sách (whoosh nhỏ + tap)
_ls = quet_on(0.12, 2500, 7000, 0.5)
AM["kw-list"] = (dat(_ls * np.hanning(len(_ls)) * 0.6, u * 0.9, 0.08), "list.item", "Mục danh sách: vuốt nhỏ + chạm")
# 11. kêu gọi (bass + lấp lánh)
AM["kw-cta"] = (dat(b * 0.9, AM["kw-shimmer"][0] * 0.7, 0.05), "cta.reveal", "Kêu gọi hành động: trầm + lấp lánh")

def luu(ten, x):
    x = x / (np.max(np.abs(x)) + 1e-9)
    x = np.tanh(x * 2.2) / np.tanh(2.2)  # nén mềm: tiếng dày, chắc hơn ở cùng mức đỉnh
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (-1 / 20)  # đỉnh -1 dBFS
    x = np.concatenate([x, np.zeros(int(SR * 0.02))])
    p = os.path.join(RA, ten + ".wav")
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    return p

catalog = []
for ten, (x, su_kien, mo_ta) in AM.items():
    p = luu(ten, x)
    # đo độ to ngắn hạn lớn nhất (momentary max) bằng ffmpeg ebur128 → gợi ý gain để về ~-14 LUFS
    out = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "apad=pad_dur=0.5,ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = [float(l.split("M:")[1].split()[0]) for l in out.splitlines() if " M:" in l and "TARGET" in l and "-inf" not in l.split("M:")[1].split()[0]]
    mmax = max(m) if m else -20.0
    catalog.append({"id": ten, "file": f"audio/sfx-hien-dai/{ten}.wav", "suKien": su_kien, "moTa": mo_ta,
                    "durationMs": round(len(x) / SR * 1000 + 20), "momentaryMaxLufs": round(mmax, 1),
                    "gainDb": round(min(0.0, -14.0 - mmax), 1)})
with open(os.path.join(RA, "catalog.json"), "w", encoding="utf-8") as g:
    json.dump({"ghiChu": "Tự tổng hợp bằng scripts/sfx/tao-am-keyword-hien-dai.py (numpy), không có bản quyền bên thứ ba. gainDb đưa độ to ngắn hạn về ~-14 LUFS (ngang giọng nói).", "sounds": catalog}, g, ensure_ascii=False, indent=1)
for c in catalog: print(c["id"], c["momentaryMaxLufs"], c["gainDb"])
