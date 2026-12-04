# Tách 37 âm hiệu ứng từ video mẫu người dùng gửi (Anh_S_c_nh_video_no_watermark.mp4, 56,6 s, 6 nhóm).
#   python scripts/sfx/tach-sfx-mau.py <video> <thu-muc-ra>
# Mốc = lúc ô tên của âm hiện trên màn hình (âm phát cùng lúc); cắt lặng 2 đầu, cân độ to tức thời lớn nhất ≈ -12 LUFS (ngang giọng -16 LUFS tích hợp), ghi đỉnh.
import sys, json, subprocess, wave, numpy as np
vao, ra = sys.argv[1], sys.argv[2]
DS = [
 ("cong-nghe", [("notification","Notification",6.55,7.2),("mouse-click","Mouse Click",7.2,7.7),("keyboard-typing","Keyboard Typing",7.7,8.4),("toggle","Toggle",8.4,8.9),("glitch","Glitch",8.9,9.9),("digital-loading","Digital Loading",9.9,12.6)]),
 ("chuyen-canh", [("woosh-1","Woosh #1",12.65,13.2),("woosh-2","Woosh #2",13.2,14.0),("deep-woosh","Deep Woosh",14.0,15.15),("camera-shutter","Camera Shutter",15.15,16.3),("film-burn","Film Burn",16.3,17.05),("reverse-playback","Reverse Playback",17.05,18.8)]),
 ("dien-anh", [("metallic-rise","Metallic Rise",18.8,20.35),("boom","Boom",20.35,22.05),("hit","Hit",22.05,23.55),("remembering-woosh","Remembering Woosh",23.55,25.25),("downer","Downer",25.25,26.65),("heartbeat","Heartbeat",26.65,29.2)]),
 ("hanh-dong", [("brushing","Brushing",29.25,30.65),("deck-brushing","Deck Brushing",30.65,31.65),("sponge","Sponge",31.65,33.05),("boiling-juicy-dishes","Boiling Juicy Dishes",33.05,34.35),("stir-ice-glass","Stir Ice in the Glass",34.35,35.55),("stir-coffee-tea","Stir Coffee and Tea",35.55,38.85)]),
 ("hoat-hinh", [("pop","Pop",38.95,39.3),("running","Running",39.3,40.75),("punch","Punch",40.75,41.4),("womp-womp","Womp Womp",41.4,44.95),("blinking","Blinking",44.95,46.3),("slide-whistle","Slide Whistle",46.3,47.5),("boing","Boing",47.5,48.9)]),
 ("game", [("coin-collect","Coin Collect",48.95,49.75),("power-up","Power Up",49.75,50.45),("level-up","Level Up",50.45,51.6),("health-low-beeps","Health Low Beeps",51.6,53.5),("pixelated-explosion","Pixelated Explosions",53.5,54.7),("level-complete","Level Complete",54.7,56.6)]),
]
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",vao,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2)
def lufs(path):
    o = subprocess.run(["ffmpeg","-nostats","-i",path,"-af","apad=pad_dur=0.4,ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
    m = [l for l in o.splitlines() if "M:" in l and "S:" in l]
    s = max(float(l.split("M:")[1].split()[0]) for l in m) if m else -70.0  # độ to tức thời (0,4 s) lớn nhất
    return s
cat = []
for nhom, ds in DS:
    for id_, ten, a, b in ds:
        seg = x[int(a*SR):int(b*SR)].copy()
        env = np.abs(seg).max(1); thr = max(env.max()*0.02, 10**(-50/20))
        idx = np.where(env > thr)[0]
        i0 = max(0, idx[0]-int(0.005*SR)); i1 = min(len(seg), idx[-1]+int(0.03*SR))
        seg = seg[i0:i1]
        f = int(0.004*SR); seg[:f] *= np.linspace(0,1,f)[:,None]; seg[-int(0.02*SR):] *= np.linspace(1,0,int(0.02*SR))[:,None]
        seg = seg/np.abs(seg).max()*0.89
        p = f"{ra}/{id_}.wav"
        with wave.open(p,"wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((seg*32767).astype(np.int16).tobytes())
        s = lufs(p)
        dinh = int(np.argmax(np.abs(seg).max(1))/SR*1000)
        cat.append({"id":"mau-"+id_,"ten":ten,"nhom":nhom,"file":f"audio/sfx-mau/{id_}.wav","durationMs":int(len(seg)/SR*1000),"dinhMs":dinh,
                    "lufsTucThoiMax":round(s,1),"gainDb":round(max(-20,min(12,-12-s)),1)})
        print(f"{nhom:12s} {ten:22s} {len(seg)/SR:5.2f}s  đỉnh {dinh:4d}ms  M {s:6.1f}  gain {cat[-1]['gainDb']:+.1f}")
json.dump({"nguon":"Video mẫu người dùng gửi 2026-12-04 (Anh_S_c_nh_video_no_watermark.mp4) — giấy phép gốc chưa rõ, chỉ dùng cho kênh của người dùng","sounds":cat},
          open(f"{ra}/catalog.json","w"),ensure_ascii=False,indent=1)
