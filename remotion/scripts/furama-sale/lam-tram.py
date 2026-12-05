# Chống giật: (1) chống rung (vidstab 2 lượt) từ bản gốc 60 fps, (2) cảnh trám quay cầm tay cho chạy chậm 0,5× —
# 60 khung gốc / giây → 30 khung đầu ra, mượt hẳn, (3) cắt sẵn từng cảnh trám thành file riêng bắt đầu từ khung 0
# (tránh khựng khung đầu khi trình dựng tua tới giữa clip). Tránh các chỗ máy quay tự đứng hình (đã quét):
# c2 6,42–6,72 / 11,60–12,02; c3 2,58–3,47 / 9,20–10,12 / 12,28–12,50; c4 4,35–4,58 / 8,57–8,92; c5 6,12–6,63.
#   python scripts/furama-sale/lam-tram.py            → public/nguon/furama-sale/tram/*.mp4 + c1/c8/c9/c10-on.mp4
import json, os, subprocess, sys

N = "public/nguon/furama-sale/"
os.makedirs(N + "tram", exist_ok=True)
RA = ["-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", "-fps_mode", "cfr"]

def on_dinh(vao, ra, ss=None, t=None, toc=1.0, rung=True, them_vf=""):
    cat = (["-ss", f"{ss:.3f}"] if ss is not None else []) + (["-t", f"{t:.3f}"] if t is not None else [])
    trf = ra + ".trf"
    vf = []
    if rung:
        subprocess.run(["ffmpeg", "-v", "error", "-y", *cat, "-i", vao, "-vf",
                        f"scale=540:960,vidstabdetect=shakiness=6:accuracy=12:result={trf}", "-f", "null", "-"], check=True)
        # khung phát hiện ở 540×960 → biến đổi trên bản cùng cỡ rồi phóng lên giữ đúng tỉ lệ dịch chuyển
        vf.append(f"scale=540:960,vidstabtransform=input={trf}:smoothing=18:optzoom=1:zoomspeed=0.2:interpol=bicubic,scale=1080:1920:flags=lanczos")
    else:
        vf.append("scale=1080:1920:flags=lanczos")
    if toc != 1.0:
        vf.append(f"setpts=PTS/{toc}")
    vf.append("fps=30")
    if them_vf: vf.append(them_vf)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *cat, "-i", vao, "-vf", ",".join(vf), *RA, ra], check=True)
    if os.path.exists(trf): os.remove(trf)

# Cảnh trám: (tên, clip gốc, giây bắt đầu trong clip gốc, độ dài đầu ra, tốc độ)
TRAM = json.load(open("src/FuramaMegaSale/tram.json"))
for b in TRAM:
    goc = N + b["clip"] + (".mp4" if b["clip"] == "bien-goc" else ".mov")
    can = b["dai"] * b["toc"] + 0.2
    on_dinh(goc, N + f"tram/{b['ten']}.mp4", ss=b["tuGoc"], t=can, toc=b["toc"], rung=b.get("rung", True))
    print("trám", b["ten"], "xong")

# Phần nói trước máy: chống rung nhẹ, giữ tốc độ thật (để khớp tiếng)
if "--khong-a-roll" not in sys.argv:
    for c in ["c1", "c8", "c9", "c10"]:
        on_dinh(N + c + ".mov", N + c + "-on.mp4")
        print("a-roll", c, "xong")
