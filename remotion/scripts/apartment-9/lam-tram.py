# Cắt sẵn cảnh trám cho video "Tòa apartment 9 phòng studio" (clip DJI 1728×3072 60 fps, máy có gimbal nên không chống rung lại).
# Mỗi cảnh là một file riêng phát từ khung 0, 1080×1920 30 fps, tắt tiếng. toc < 1 = quay chậm thật từ bản 60 fps.
#   python scripts/apartment-9/lam-tram.py  → public/nguon/apartment-9/tram/<ten>.mp4
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

N = "public/nguon/apartment-9/"
os.makedirs(N + "tram", exist_ok=True)
TRAM = json.load(open("src/Apartment9/tram.json"))

def cat(b):
    can = b["dai"] * b["toc"] + 0.2
    vf = f"scale=1080:1920:flags=lanczos,setpts=PTS/{b['toc']},fps=30"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{b['tuGoc']:.3f}", "-t", f"{can:.3f}", "-i", N + b["clip"] + ".mov",
                    "-vf", vf, "-an", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", N + f"tram/{b['ten']}.mp4"], check=True)
    return b["ten"]

with ThreadPoolExecutor(3) as ex:
    for t in ex.map(cat, TRAM): print("trám", t, "xong")
