# Ghép lời nói video "Sun Costa Residence — tiến độ thực tế" theo kịch bản, từ giọng đã tách
# (Demucs htdemucs → RNNoise, file cN-giong-tach.wav), sinh phụ đề theo giây đầu ra.
#   python scripts/sun-costa/cat-giong.py scripts/sun-costa/phien-am.json
# Đoạn chỉ có giọng (c2, c16 — máy không quay người nói) → cảnh trám che hết. v2: bỏ khoảng câm "thời điểm nhận nhà"
# (kịch bản có nhưng không có lần quay nào), kết chỉ còn 1,2 s không lời.
import json, subprocess, sys, re

N = "public/nguon/sun-costa/"
# (clip, từ giây, đến giây, phát hình?) — clip None = khoảng câm (chữ + cảnh trám).
DOAN = [
    ("c4", 1.20, 6.97),    # 1 hook: cách biển Mỹ Khê 3 phút, tháp 25 tầng
    ("c5", 0.93, 10.97),   # 2 khởi công 5/2025, cất nóc, Vương Thừa Vũ – Hồ Nghinh
    ("c2", 0.00, 8.40),    # 3 chỉ giọng: tháng 12/2026, 2 tòa, CENTRAL, cất nóc tháng 8
    ("c2", 9.97, 14.97),   # 4 chỉ giọng: hoàn thiện mặt ngoài, lắp kính, nội thất
    ("c2", 16.30, 19.13),  # 5 chỉ giọng: kịp lộ trình bàn giao
    ("c8", 1.20, 14.80),   # 6 sold out 2 tuần, sở hữu còn 42 năm, câu hỏi tiềm năng
    ("ghi-am-thuy-nghi", 0.30, 11.10),  # 7 ghi âm người dùng gửi thêm: "Thuý nghĩ…" — trám cảnh biển đông người
    ("c16", 0.00, 5.97),   # 8 chỉ giọng: quỹ đất mặt biển khan hiếm, dòng tiền
    ("c18", 0.00, 12.40),  # 9 kêu gọi trọn câu (clip mới trong Drive, máy để túi — chỉ giọng), thay c15 + ghi-am-comment
]
DOAN = [(c, round(a * 30) / 30, round(b * 30) / 30) for c, a, b in DOAN]
TRE_RNNOISE = 0.021

# Cụm phụ đề: (chữ hiển thị đã sửa, số từ máy nghe tương ứng)
CUM = {
    0: [("Chỉ cách biển Mỹ Khê", 5), ("đúng 3 phút di chuyển", 5), ("đây là diện mạo", 4), ("của tòa tháp 25 tầng", 5), ("đang chuẩn bị được bàn giao", 6)],
    1: [("Khởi công từ tháng 5/2025", 7), ("tới nay đã cất nóc xong xuôi", 7), ("Cùng Thuý xem tiến độ thực tế", 7), ("của dự án Sun Costa Residence", 6),
        ("tại đường Vương Thừa Vũ", 5), ("giao với Hồ Nghinh", 4), ("xem tới đâu rồi nhé", 5)],
    2: [("Tính đến tháng 12/2026", 5), ("cả hai tòa tháp cao 25 tầng", 7), ("do tổng thầu CENTRAL thi công", 6), ("đã hoàn tất phần thô", 5), ("sau lễ cất nóc vào hồi tháng 8", 8)],
    3: [("Hiện tại công trường đang đẩy mạnh", 7), ("hoàn thiện mặt ngoài, lắp kính", 6), ("và thi công nội thất liền tường", 7)],
    4: [("để chuẩn bị kịp lộ trình bàn giao", 8), ("cho quý nhà đầu tư", 5)],
    5: [("Sun Costa Residence", 2), ("chỉ cách biển Mỹ Khê", 5), ("3 phút đi bộ", 4), ("Với loại hình sở hữu", 5), ("chỉ còn 42 năm", 4),
        ("nhưng đã sold out bảng hàng", 6), ("sau 2 tuần mở bán", 5), ("Với những loại hình căn hộ mặt biển", 8), ("có thời hạn sở hữu như thế này", 8),
        ("thì liệu thực sự có còn tiềm năng", 8), ("để các quý nhà đầu tư quan tâm?", 8)],
    7: [("Với quỹ đất mặt biển khan hiếm", 7), ("Thuý nhận thấy đây là dự án đáng tiền", 9), ("sản sinh dòng tiền đều đặn", 6), ("cho các quý nhà đầu tư", 6)],
    8: [("Nếu anh chị đang mong muốn", 6), ("sở hữu một dòng căn hộ", 6), ("bên cung đường biển tỷ đô", 6), ("để vừa có thể nghỉ dưỡng", 6),
        ("vừa tạo dòng tiền cho thuê lưu trú", 8), ("thì hãy comment xuống bên dưới", 6), ("để em Thuý có cơ hội", 6), ("được hỗ trợ anh chị", 5),
        ("lựa chọn dòng sản phẩm ưng ý nhất", 8)],
    6: [("Thuý nghĩ điều khiến quý khách hàng", 7), ("quan tâm nhất ở dự án này", 7), ("không chỉ là sự uy tín của chủ đầu tư", 10),
        ("mà là thời điểm nhận nhà", 6), ("dự án nằm ngay tâm điểm du lịch Mỹ Khê", 10), ("nơi lượng khách quốc tế", 5), ("lưu trú kín phòng quanh năm", 6)],
}

# 1) hình: A-roll đã chống rung cN-on.mp4; đoạn chỉ giọng / câm lấy hình đệm từ c2-on (bị cảnh trám che hết)
vf, ins = "", []
for i, (c, a, b) in enumerate(DOAN):
    if c is None or c in ("c2", "c16", "c18") or c.startswith("ghi-am"):
        c, a, b = "c2", 0.0, b - a
    ten = c + "-on.mp4"
    if ten not in ins: ins.append(ten)
    vf += f"[{ins.index(ten)}:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];"
vf += "".join(f"[v{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=1:a=0[v]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for f in ins: cmd += ["-i", N + f]
subprocess.run(cmd + ["-filter_complex", vf, "-map", "[v]", "-c:v", "libx264", "-crf", "17", "-preset", "fast",
                      "-pix_fmt", "yuv420p", "-r", "30", N + "lam-viec.mp4"], check=True)

# 2) tiếng: chỉ giọng đã tách, vào/ra 15 ms, cắt rền trầm, nén nhẹ, −16 LUFS
af, ins = "", []
for i, (c, a, b) in enumerate(DOAN):
    if c is None:
        af += f"anullsrc=r=48000:cl=mono,atrim=0:{b}[a{i}];"; continue
    if c not in ins: ins.append(c)
    k = ins.index(c); d = b - a
    af += f"[{k}:a]atrim={max(0, a + TRE_RNNOISE):.4f}:{b + TRE_RNNOISE:.4f},asetpts=PTS-STARTPTS,apad=whole_dur={d:.4f},atrim=0:{d:.4f},afade=t=in:d=0.015,afade=t=out:st={d - 0.03:.3f}:d=0.03[a{i}];"
af += "".join(f"[a{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=0:a=1,"
af += "highpass=f=90,lowpass=f=12000,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9[a]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for c in ins: cmd += ["-i", N + c + "-giong-tach.wav"]
subprocess.run(cmd + ["-filter_complex", af, "-map", "[a]", "-ar", "48000", "-ac", "2", N + "giong.wav"], check=True)

# 3) phụ đề: từ thuộc đoạn có điểm kết nằm trong đoạn (từ vắt qua chỗ cắt thì kẹp đầu)
pa = json.load(open(sys.argv[1]))
phu, goc = [], 0.0
for i, (c, a, b) in enumerate(DOAN):
    if c is not None and i in CUM:
        tu = [w for s in pa[c if c in pa else c[1:]] for w in s["words"] if a < w["end"] <= b + 0.05]
        tong = sum(n for _, n in CUM[i])
        if tong != len(tu):
            sys.exit(f"Đoạn {i}: cụm cần {tong} từ, máy nghe {len(tu)}: {[w['word'] for w in tu]}")
        k = 0
        for chu, n in CUM[i]:
            nhom = tu[k:k + n]
            phu.append({"chu": chu, "tu": round(goc + max(a, nhom[0]["start"]) - a, 2), "den": round(goc + nhom[-1]["end"] - a + 0.12, 2),
                        "may": " ".join(w["word"].strip() for w in nhom)})
            k += n
    goc += b - a
for i in range(len(phu) - 1):
    phu[i]["den"] = min(phu[i]["den"], phu[i + 1]["tu"])
moc, g = [], 0.0
for c, a, b in DOAN:
    moc.append({"clip": c, "tu": round(g, 2), "den": round(g + b - a, 2)}); g += b - a
json.dump({"doan": moc, "tong": round(g, 2), "phuDe": [{k: p[k] for k in ("chu", "tu", "den")} for p in phu]},
          open("src/SunCosta/loi-noi.json", "w"), ensure_ascii=False, indent=1)
print(round(g, 2), "giây,", len(phu), "cụm")
for p in phu: print(f"{p['tu']:6.2f}-{p['den']:6.2f} {p['chu']:40s} | {p['may']}")
print(moc)
