# Ghép lời nói từ nhiều clip (c1, c8, c9, c10) theo kịch bản, chèn khoảng câm cho đoạn 2 (chỉ chữ + cảnh trám),
# dùng giọng đã tách (Demucs htdemucs → RNNoise, file cN-giong-tach.wav), sinh phụ đề theo giây đầu ra.
#   python scripts/furama-sale/cat-giong.py scripts/furama-sale/phien-am.json
import json, subprocess, sys, re

N = "public/nguon/furama-sale/"
# (clip, từ giây, đến giây) — clip None = khoảng câm (đoạn 2 kịch bản không có lời, dùng cảnh trám + chữ)
# Mốc cắt đặt đúng biên khung hình (bội số 1/30 s) để hình và tiếng luôn dài bằng nhau, không trôi tiếng.
DOAN = [("c1", 0.70, 8.30), (None, 0, 5.5), ("c8", 0.00, 6.40 + 1 / 30), ("c8", 6.60 + 2 / 30, 17.25 + 1 / 60), ("c9", 0.20 + 1 / 30, 6.40 + 1 / 30), ("c10", 0.00, 7.00)]
DOAN = [(c, round(a * 30) / 30, round(b * 30) / 30) for c, a, b in DOAN]
TRE_RNNOISE = 0.021  # RNNoise trả giọng chậm ~21 ms (đo bằng tương quan đường bao với tiếng gốc) → đọc sớm lên bù lại
SUA = {"Thủy": "Thuý", "hởi": "hời", "bước": "buốt", "%": "%"}

# 1) hình — dùng bản đã chống rung cN-on.mp4 (scripts/furama-sale/lam-tram.py), cùng tốc độ thật nên vẫn khớp tiếng
vf, va, ins = "", "", []
for i, (c, a, b) in enumerate(DOAN):
    if c is None:  # khoảng câm: hình đệm lấy từ c2 (đủ dài; bị cảnh trám che hết)
        c, a, b = "c2", 0.0, b
    ten = c + (".mp4" if c == "c2" else "-on.mp4")
    if ten not in ins: ins.append(ten)
    k = ins.index(ten)
    vf += f"[{k}:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];"
vf += "".join(f"[v{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=1:a=0[v]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for f in ins: cmd += ["-i", N + f]
subprocess.run(cmd + ["-filter_complex", vf, "-map", "[v]", "-c:v", "libx264", "-crf", "17", "-preset", "fast",
                      "-pix_fmt", "yuv420p", "-r", "30", N + "lam-viec.mp4"], check=True)

# 2) tiếng: giọng đã tách, vào/ra 15 ms, cắt rền trầm, nén nhẹ, chuẩn −16 LUFS
af, ins = "", []
for i, (c, a, b) in enumerate(DOAN):
    if c is None:
        af += f"anullsrc=r=48000:cl=mono,atrim=0:{b}[a{i}];"; continue
    if c not in ins: ins.append(c)
    k = ins.index(c); d = b - a
    af += f"[{k}:a]atrim={a + TRE_RNNOISE:.4f}:{b + TRE_RNNOISE:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d - 0.015:.3f}:d=0.015[a{i}];"
af += "".join(f"[a{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=0:a=1,"
af += "highpass=f=90,lowpass=f=12000,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9[a]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for c in ins: cmd += ["-i", N + c + "-giong-tach.wav"]
subprocess.run(cmd + ["-filter_complex", af, "-map", "[a]", "-ar", "48000", "-ac", "2", N + "giong.wav"], check=True)

# 3) phụ đề: cụm ngắt tay theo nghĩa, mỗi cụm ăn đúng số tiếng theo thứ tự lời
CUM = {
    0: ["Đi săn sale hàng hiệu", "giảm tới 80%", "ngay trong resort 5 sao", "bên bờ biển Đà Nẵng.", "Nghe thật lạ đúng không mọi người?", "Nhưng mà có thật nha!"],
    2: ["Điều làm Thuý ấn tượng nhất", "không chỉ là hàng hiệu", "được sale với giá hời", "mà là cách Đà Nẵng đang kết hợp", "giữa mua sắm", "và du lịch nghỉ dưỡng."],
    3: ["Cuối năm rồi nhiều nơi", "còn đang trong tình trạng rét buốt", "hay là bị ô nhiễm", "thì trên cung đường tỷ đô này", "ở đây nắng vẫn đẹp", "và đang có rất nhiều những lễ hội", "diễn ra từ giờ", "cho đến là dịp cuối năm."],
    4: ["Sự kiện Mega Sale này", "chỉ diễn ra đến hết ngày 6 tháng 12 thôi.", "Anh chị nào mà đang ở Đà Nẵng", "thì tranh thủ ra săn sale nhé."],
    5: ["Còn nếu anh chị đang mong muốn", "sở hữu một không gian nghỉ dưỡng", "ngay trên cung đường tỷ đô", "thì hãy comment xuống bên dưới", "để em có cơ hội", "được gửi thông tin về anh chị nhé."],
}
pa = json.load(open(sys.argv[1]))
sach = lambda t: re.sub(r"[.,?!]$", "", t).lower()
phu, goc = [], 0.0
for i, (c, a, b) in enumerate(DOAN):
    if c is not None:
        tu = [w for s in pa[c[1:]] for w in s["words"] if a - 0.05 <= w["start"] and w["end"] <= b + 0.05]
        tu = [{**w, "word": SUA.get(w["word"].strip().rstrip(".,?!"), w["word"].strip().rstrip(".,?!"))} for w in tu]
        # gộp "80" + "%"
        g = []
        for w in tu:
            if w["word"] == "%" and g: g[-1] = {**g[-1], "word": g[-1]["word"] + "%", "end": w["end"]}
            else: g.append(w)
        k = 0
        for cum in CUM[i]:
            n = len(cum.split()); nhom = g[k:k + n]
            if [sach(w["word"]) for w in nhom] != [sach(t) for t in cum.split()]:
                sys.exit(f"Lệch chữ ở «{cum}»: máy nghe {[w['word'] for w in nhom]}")
            phu.append({"chu": cum, "tu": round(goc + nhom[0]["start"] - a, 2), "den": round(goc + nhom[-1]["end"] - a + 0.12, 2)})
            k += n
    goc += b - a
for i in range(len(phu) - 1):
    phu[i]["den"] = min(phu[i]["den"], phu[i + 1]["tu"])
moc, g = [], 0.0
for c, a, b in DOAN:
    moc.append({"clip": c, "tu": round(g, 2), "den": round(g + b - a, 2)}); g += b - a
json.dump({"doan": moc, "tong": round(g, 2), "phuDe": phu}, open("src/FuramaMegaSale/loi-noi.json", "w"), ensure_ascii=False, indent=1)
print(round(g, 2), "giây,", len(phu), "cụm"); [print(p) for p in phu]; print(moc)
