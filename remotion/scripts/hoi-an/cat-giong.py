# Cắt clip lời nói (c6) theo các đoạn giữ, lọc giọng, và sinh phụ đề cụm cho video HoiAnDenLong.
#   python scripts/hoi-an/cat-giong.py <phien-am.json>
# phien-am.json: kết quả Whisper (segments có words) của clip 6. Sửa chữ nghe nhầm trong SUA bên dưới.
import json, subprocess, sys, re

N = "public/nguon/hoi-an-den-long/"
GIU = [[0.00, 3.50], [3.52, 5.66], [6.42, 12.36], [12.44, 19.84], [20.16, 58.12], [58.70, 67.34]]
# chữ máy nghe nhầm → chữ đúng (đã soát chéo turbo + large-v3; xem ghi chú khi giao)
SUA = [  # (chuỗi chữ liền nhau nghe nhầm, chữ đúng)
    ("Thúy", "Thuý"), ("Tùy", "Thuý"), ("trào", "chào"), ("đảm bảo", "đối với"), ("sức sừng rỡ", "sắc màu rực rỡ"),
    ("khách cư", "khách"), ("đầy mang", "mang"),
]

# 1) hình: ghép các đoạn của c6.mp4
vf = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];" for i, (a, b) in enumerate(GIU))
vf += "".join(f"[v{i}]" for i in range(len(GIU))) + f"concat=n={len(GIU)}:v=1:a=0[v]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", N + "c6.mp4", "-filter_complex", vf, "-map", "[v]",
                "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", "-r", "30", N + "lam-viec.mp4"], check=True)

# 2) tiếng: dùng giọng đã tách khỏi tiếng bên ngoài (scripts/am-thanh/tach-giong.py → c6-giong-tach.wav),
#    ghép đoạn (vào/ra 15 ms chống tiếng bụp), cắt rền trầm, nén nhẹ, chuẩn −16 LUFS
af = ""
for i, (a, b) in enumerate(GIU):
    d = b - a
    af += f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d - 0.015:.3f}:d=0.015[a{i}];"
af += "".join(f"[a{i}]" for i in range(len(GIU))) + f"concat=n={len(GIU)}:v=0:a=1,"
af += "highpass=f=100,lowpass=f=12000,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9[a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", N + "c6-giong-tach.wav", "-filter_complex", af, "-map", "[a]",
                "-ar", "48000", "-ac", "2", N + "giong.wav"], check=True)

# 3) phụ đề cụm (giây nguồn), ngắt theo dấu câu hoặc tối đa 6 chữ
seg = json.load(open(sys.argv[1]))["6"]
tu = []
for s in seg:
    for w in s["words"]:
        tu.append({"t": w["word"].strip(), "s": w["start"], "e": w["end"]})
for a, b in SUA:  # thay theo chuỗi từ liền nhau, giữ mốc thời gian đầu–cuối
    aa, i = a.split(), 0
    while i + len(aa) <= len(tu):
        if [re.sub(r"[.,?!]$", "", x["t"]) for x in tu[i:i + len(aa)]] == aa:
            duoi = re.search(r"[.,?!]$", tu[i + len(aa) - 1]["t"])
            tu[i:i + len(aa)] = [{"t": b + (duoi.group(0) if duoi else ""), "s": tu[i]["s"], "e": tu[i + len(aa) - 1]["e"]}]
        i += 1
trong = lambda x: any(a - 0.05 <= x["s"] and x["e"] <= b + 0.05 for a, b in GIU)
tu = [x for x in tu if trong(x)]
# cụm phụ đề ngắt tay theo nghĩa; mỗi cụm ăn đúng số chữ của nó theo thứ tự lời nói
CUM = """Chỉ mất 30 phút di chuyển
trên cung đường biển Đà Nẵng
để có thể tới
Và đây là buổi tối cuối tuần
của Thuý tại Hội An
Đây cũng là một trong những
tuần lễ ở Hội An
mà đang có là tuần lễ
lễ hội về đèn lồng quốc tế 2026
Mọi người có thể nhìn thấy rằng là
chỉ cần một bước chân thôi
chúng ta đã có thể chạm vào
một nơi mà mang đầy di sản
và thậm chí là đầy
một sắc màu rực rỡ như thế này
Thì khi mà sống ở Đà Nẵng
thì cũng rất nhiều người hỏi Thuý
là về miền Trung thì có buồn không?
Thì cũng chia sẻ thật với mọi người
là không hề nhé
Bởi vì ở trong Đà Nẵng
thì cứ mỗi một khoảng thời gian
khoảng tầm là một tháng hai tháng
gì đấy thôi
sẽ có một cái lễ hội
Và nhất là những dịp cuối năm
như thế này thì Đà Nẵng
rất là nhiều lễ hội luôn
Là lễ hội chào đón năm mới
lễ hội về chào Giáng sinh
Và thậm chí là thời điểm này
cũng đang là một trong những
mùa lễ hội của Đà Nẵng
Và ở đây thì chúng ta
sẽ có gặp rất nhiều
những vị khách quốc tế
và khách trong nước
cũng rất là nhiều khi mà đến ở đây
Và thậm chí là đối với Thuý
cảm nhận Đà Nẵng
thì không chỉ là một nơi
để mọi người có thể về đây để du lịch
mà là có nơi thực sự là
về nghỉ ngơi, nghỉ dưỡng
luôn mọi người ạ
Nếu như mọi người mà đang mong muốn
là mình có một nơi nào dừng chân
trong dịp cuối năm này
thì mọi người đừng quên là
hãy ghé đến Đà Nẵng nhé
Và Đà Nẵng luôn luôn
chào đón mọi người""".split("\n")
dem = lambda x: len(x.split())
# chữ đã sửa có thể gồm nhiều tiếng → trải phẳng thành từng tiếng, mốc chia đều
phang = []
for x in tu:
    ts = x["t"].split()
    for k, t in enumerate(ts):
        d = (x["e"] - x["s"]) / len(ts)
        phang.append({"t": t, "s": x["s"] + k * d, "e": x["s"] + (k + 1) * d})
cum, k = [], 0
for c in CUM:
    n = dem(c)
    nhom = phang[k:k + n]
    goc = [re.sub(r"[.,?!]$", "", x["t"]).lower() for x in nhom]
    if goc != [re.sub(r"[.,?!]$", "", t).lower() for t in c.split()]:
        sys.exit(f"Lệch chữ ở cụm «{c}»: máy nghe {goc}")
    cum.append((c, nhom)); k += n
phu = []
for chu, c in cum:
    phu.append({"chu": chu, "tu": round(c[0]["s"], 2), "den": round(c[-1]["e"] + 0.12, 2)})
for i in range(len(phu) - 1):
    phu[i]["den"] = min(phu[i]["den"], phu[i + 1]["tu"])
json.dump({"giu": GIU, "phuDe": phu}, open("src/HoiAnDenLong/loi-noi.json", "w"), ensure_ascii=False, indent=1)
print(len(phu), "cụm phụ đề"); [print(p) for p in phu]
