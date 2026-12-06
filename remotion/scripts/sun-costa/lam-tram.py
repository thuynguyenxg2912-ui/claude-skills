# Chống rung + cắt sẵn cảnh trám cho video Sun Costa (cùng cách với furama-sale/lam-tram.py):
# vidstab 2 lượt từ bản gốc 60 fps, cảnh cầm tay chạy chậm 0,5×, mỗi cảnh trám là file riêng phát từ khung 0.
# Đã quét freezedetect: các clip nguồn không có chỗ máy quay tự đứng hình.
#   python scripts/sun-costa/lam-tram.py  → public/nguon/sun-costa/tram/*.mp4 + c4/c5/c8/c15/c2-on.mp4
import json, os, subprocess, sys


N = "public/nguon/sun-costa/"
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
TRAM = json.load(open("src/SunCosta/tram.json"))
for b in TRAM:
    goc = N + b["clip"] + (".mp4" if b["clip"] == "bien-goc" else ".mov")
    can = b["dai"] * b["toc"] + 0.2
    on_dinh(goc, N + f"tram/{b['ten']}.mp4", ss=b["tuGoc"], t=can, toc=b["toc"], rung=b.get("rung", True))
    print("trám", b["ten"], "xong")

# Phần nói trước máy: chống rung nhẹ, giữ tốc độ thật (để khớp tiếng)
if "--khong-a-roll" not in sys.argv:
    for c in ["c4", "c5", "c8", "c15", "c2"]:
        on_dinh(N + c + ".mov", N + c + "-on.mp4")
        print("a-roll", c, "xong")
