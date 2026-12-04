# Kiểm tra độc lập thư viện SFX: đọc lại từ đĩa, không tin số liệu do script dựng ghi ra.
#   python scripts/sfx/kiem-thu-vien.py
import hashlib, json, subprocess, sys, wave
import numpy as np

cat = json.load(open("public/audio/sfx/sfx-catalog.json", encoding="utf-8"))["sounds"]
loi = []; dong = []; phổ = {}
for s in cat:
    f = "public/" + s["file"] if s["file"] else None
    if s["status"] != "ready":
        dong.append(f"{s['id']:16s} MISSING"); continue
    try:
        with wave.open(f) as w:
            sr, ch, n, bw = w.getframerate(), w.getnchannels(), w.getnframes(), w.getsampwidth()
            a = np.frombuffer(w.readframes(n), dtype="<i2").astype(float).reshape(-1, ch) / 32768
    except Exception as e:
        loi.append(f"{s['id']}: không đọc được ({e})"); continue
    # ffmpeg cũng phải giải mã được (Remotion dùng trình giải mã khác, kiểm thêm một đường)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "null", "-"], capture_output=True, text=True)
    if r.stderr.strip(): loi.append(f"{s['id']}: ffmpeg báo lỗi {r.stderr.strip()[:80]}")
    dur = n / sr * 1000
    if sr != s["sampleRate"] or ch != s["channels"] or abs(dur - s["durationMs"]) > 1 or bw != 2:
        loi.append(f"{s['id']}: metadata lệch catalog (sr {sr}, ch {ch}, {dur:.1f}ms, {bw*8}bit)")
    if "sha256:" + hashlib.sha256(open(f, "rb").read()).hexdigest() != s["outputFileHash"]:
        loi.append(f"{s['id']}: hash file khác catalog")
    pk = np.abs(a).max(); rms = np.sqrt((a**2).mean())
    if pk < 10**(-30/20) or rms < 10**(-50/20): loi.append(f"{s['id']}: gần như im lặng (peak {20*np.log10(pk+1e-12):.1f})")
    if (np.abs(a) >= 0.9999).sum() > 0: loi.append(f"{s['id']}: có mẫu chạm trần")
    dc = abs(a.mean())
    if dc > 0.01: loi.append(f"{s['id']}: DC offset {dc:.4f}")
    duoi = 20 * np.log10(np.abs(a[-int(0.002*sr):]).max() / pk + 1e-12)
    if duoi > -20 and s["category"] not in ("riser",) and s["id"] != "whoosh-reverse":
        loi.append(f"{s['id']}: đuôi kết thúc đột ngột ({duoi:.0f} dB so với đỉnh)")
    if not (0 <= s["syncPointMs"] <= s["durationMs"]): loi.append(f"{s['id']}: syncPoint ngoài file")
    if s["licenseName"] is None or s["commercialUseStatus"] not in ("allowed-verified", "allowed-own-work"):
        loi.append(f"{s['id']}: quyền sử dụng chưa rõ")
    # dấu vân phổ để dò trùng nội dung
    m = a.mean(1); sp = np.abs(np.fft.rfft(m, 8192))[:2000]; phổ[s["id"]] = (sp / (np.linalg.norm(sp) + 1e-12), m)
    dong.append(f"{s['id']:16s} ok  {dur:7.1f}ms {sr}Hz {ch}ch peak {20*np.log10(pk):5.1f} rms {20*np.log10(rms):6.1f} đuôi {duoi:6.1f}dB")

# trùng nội dung: phổ gần giống hệt VÀ dạng sóng tương quan cao
ids = list(phổ)
for i in range(len(ids)):
    for j in range(i + 1, len(ids)):
        a, b = phổ[ids[i]], phổ[ids[j]]
        cos = float(a[0] @ b[0])
        if cos > 0.98:
            n = min(len(a[1]), len(b[1])); c = np.corrcoef(a[1][:n], b[1][:n])[0, 1]
            loi.append(f"{ids[i]} ~ {ids[j]}: phổ giống {cos:.3f}, tương quan {c:.2f}")

hashes = [s["outputFileHash"] for s in cat if s["status"] == "ready"]
if len(set(hashes)) != len(hashes): loi.append("có file trùng hash")
with open("tai-nguyen-sfx/kiem-tra.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(dong) + "\n\nLỖI/CẢNH BÁO:\n" + ("\n".join(loi) if loi else "không có") + "\n")
    f.write(f"\nready: {sum(s['status']=='ready' for s in cat)}/{len(cat)}\n")
print("loi", len(loi))
sys.exit(1 if loi else 0)
