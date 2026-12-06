# Ghép video "Tòa apartment 9 phòng studio — thu gần 85 triệu/tháng, chủ nhà còn lại bao nhiêu?" theo thứ tự kịch bản,
# từ giọng đã tách (Demucs htdemucs → RNNoise: cN-giong-tach.wav), sinh phụ đề và kế hoạch cảnh trám theo giây đầu ra.
#   python scripts/apartment-9/cat-giong.py scripts/apartment-9/phien-am.json
# Nói trước máy: c9, c10, c17, c11, c13, c18 (hình đã trang điểm tự nhiên: cN-on.mp4).
# Chỉ có giọng (máy quay phòng/phố, không thấy người nói): c6, c14, c16, c8 → cảnh trám che hết.
import json, re, subprocess, sys

N = "public/nguon/apartment-9/"
AROLL = {"c9", "c10", "c17", "c11", "c13", "c18"}
# (clip, từ giây, đến giây) — đã bỏ khoảng ngừng dài
DOAN = [
    ("c9", 0.70, 8.25),     # 0 hook: 9 phòng studio, 85 triệu, chủ nhà còn lại bao nhiêu
    ("c10", 0.25, 9.80),    # 1 vận hành từ đầu 2024, Thuý chia sẻ con số thực tế
    ("c6", 0.00, 8.25),     # 2 chỉ giọng: đầy đủ nội thất, lưu trú ngắn/dài ngày
    ("c6", 9.70, 18.75),    # 3 chỉ giọng: bếp, tủ lạnh, lò vi sóng, máy giặt
    ("c14", 0.00, 7.20),    # 4 chỉ giọng: vị trí, giao thông, vỉa hè kinh doanh
    ("c16", 0.00, 6.45),    # 5 chỉ giọng: tiếng ồn công trình xung quanh
    ("c16", 7.00, 11.00),   # 6 chỉ giọng: giá thuê thấp hơn mặt bằng chung
    ("c17", 0.30, 2.40),    # 7 Vậy bài toán kinh doanh thực tế…
    ("c8", 0.00, 14.30),    # 8 chỉ giọng: 7,5–9,5 triệu/phòng; 67,5–85,5 triệu/tháng
    ("c8", 15.25, 23.50),   # 9 chỉ giọng: mùa cao điểm 12–14 triệu
    ("c8", 24.10, 26.62),   # 10 chỉ giọng: "Còn với các khoản chi phí như là"
    ("c8", 27.92, 39.62),   # 11 chỉ giọng: sale, dọn phòng… ~11 triệu, chưa gồm điện nước (bỏ "điện, nước," đọc nhầm trong danh sách)
    ("c11", 0.00, 9.35),    # 12 không chỉ nhìn doanh thu
    ("c13", 1.00, 14.50),   # 13 đầu tư không đơn giản là chờ tiền về
    ("c18", 0.00, 28.40),   # 14 kêu gọi + ký tên
]
DOAN = [(c, round(a * 30) / 30, round(b * 30) / 30) for c, a, b in DOAN]
TRE_RNNOISE = 0.021

# Cảnh trám: (tên, đoạn, từ r, đến r, clip gốc, giây gốc, tốc độ) — r tính từ đầu đoạn; 99 = hết đoạn
TRAM = [
    ("t01-toa-nha", 0, 0.0, 1.35, "c4", 4.0, 1.0),          # "Tòa apartment"
    ("t02-loi-vao", 1, 0.55, 2.85, "c2", 2.0, 1.0),          # "tòa căn hộ đã vận hành từ đầu năm 2024"
    ("t03-phong-ngu", 2, 0.0, 3.0, "c8", 1.0, 1.0),          # "các phòng được thiết kế đầy đủ nội thất"
    ("t04-phong-ngu-2", 2, 3.0, 5.8, "c7", 0.5, 1.0),        # "phục vụ khách thuê lưu trú"
    ("t05-phong-ngu-3", 2, 5.8, 99, "c8", 9.0, 1.0),         # "ngắn ngày hoặc dài ngày"
    ("t06-bep", 3, 0.0, 3.6, "c6", 4.3, 1.0),                # "phần bếp… có bếp"
    ("t07-tu-lanh", 3, 3.6, 4.95, "c6", 0.0, 1.0),           # "có tủ lạnh"
    ("t08-lo-vi-song", 3, 4.95, 6.35, "c6", 14.6, 1.0),      # "có lò vi sóng"
    ("t09-may-giat", 3, 6.35, 7.4, "c6", 9.0, 1.0),          # "có máy giặt"
    ("t10-bep-toan-canh", 3, 7.4, 99, "c8", 37.0, 1.0),      # "đầy đủ công năng"
    ("t11-pho-ngay", 4, 0.0, 4.0, "c5", 0.3, 1.0),           # "vị trí khá tốt, giao thông thuận tiện"
    ("t12-via-he", 4, 4.0, 99, "c14", 1.8, 1.0),             # "vỉa hè có thể tận dụng kinh doanh"
    ("t13-toa-nha-dem", 5, 0.0, 2.0, "c16", 1.8, 1.0),       # "tòa nhà có một vấn đề"
    ("t14-cong-trinh", 5, 2.0, 3.8, "c3", 5.0, 1.0),         # "ảnh hưởng trực tiếp đến kinh doanh"
    ("t15-can-cau", 5, 3.8, 99, "c16", 5.5, 1.0),            # "tiếng ồn từ công trình xây dựng xung quanh"
    ("t16-luoi-xanh", 6, 0.0, 2.0, "c3", 11.0, 1.0),         # "vì vậy giá thuê hiện tại"
    ("t17-cong-trinh-2", 6, 2.0, 99, "c4", 8.6, 1.0),        # "thấp hơn mặt bằng chung"
    ("t18-phong-gia", 8, 0.0, 5.35, "c8", 0.0, 1.0),         # "giá thuê trung bình mỗi phòng"
    ("t19-phong-doanh-thu", 8, 5.35, 11.5, "c7", 2.0, 1.0),  # "đủ 9 phòng doanh thu 67,5–85,5"
    ("t20-phong-khach", 8, 11.5, 99, "c8", 16.5, 1.0),       # "các phòng đều có khách thuê"
    ("t21-hanh-lang", 9, 0.0, 3.8, "c8", 27.5, 1.0),         # "mùa cao điểm từ tháng 1 đến tháng 8"
    ("t22-phong-cao-diem", 9, 3.8, 99, "c7", 9.0, 1.0),      # "chi phí vận hành 12–14 triệu"
    ("t23-loi-di", 10, 0.0, 99, "c8", 31.0, 1.0),            # "các khoản chi phí như là"
    ("t24-phong-don", 11, 0.0, 4.6, "c8", 21.0, 1.0),         # "sale, dọn phòng, kỹ thuật"
    ("t25-giat-say", 11, 4.6, 6.6, "c6", 8.6, 1.0),          # "dọn dẹp hay giặt sấy"
    ("t26-phong-11tr", 11, 6.6, 99, "c7", 0.0, 1.0),         # "khoảng 11 triệu, chưa gồm điện nước"
    ("t27-chi-mua-toa-nha", 13, 2.55, 4.35, "c2", 4.4, 1.0), # "mua một tòa nhà rồi chờ tiền về"
    ("t28-vi-tri", 13, 4.55, 5.95, "c5", 5.5, 1.0),          # "vị trí tốt là một lợi thế"
    ("t29-khao-sat", 14, 3.55, 5.45, "c3", 26.0, 1.0),       # "đi khảo sát thực địa"
]

# Sửa chữ máy nghe ở mức từ: (chuỗi từ máy nghe, chuỗi thay thế) — số từ thay có thể ít hơn (gộp mốc thời gian), "" = bỏ từ
SUA = [
    ("lội", "nội"), ("khách về nưu", "khách thuê lưu"), ("nưu", "lưu"), ("lò ví", "lò vi"), ("rặt", "giặt"), ("những cây", "những con_số"),
    ("giao động", "dao động"), ("toạn", "dọn"), ("rật rộn xấy", "giặt sấy"), ("viên danh", "kinh doanh"), ("Đồng tư", "Đầu tư"),
    ("cân hộ", "căn hộ"), ("tuê", "thuê"), ("thì nghĩ rằng", "Thuý nghĩ rằng"), ("lên đi khảo", "nên đi khảo"), ("để chúng có", "để Thuý có"),
    ("về trường", "về thị_trường"), ("giá thu", "giá thuê"), ("Thúy", "Thuý"), ("sale này", "sale"), ("phòng này", "phòng"),
    ("thuật này", "thuật"), ("Còn với", "Còn về"),
]
# Cụm từ không được ngắt giữa chừng khi chia dòng phụ đề
CUM_TU = """thực tế|vận hành|doanh thu|kinh doanh|chi phí|tòa nhà|căn hộ|nội thất|bất động|động sản|lưu trú|dài ngày|ngắn ngày|lấp đầy|hiệu quả
|quan tâm|Đà Nẵng|triệu đồng|mỗi tháng|giao thông|thuận tiện|vỉa hè|tận dụng|xung quanh|xây dựng|công trình|mặt bằng|bằng chung|thế nào|như thế
|khách hàng|khách thuê|lợi thế|chất lượng|khảo sát|thực địa|dòng tiền|đơn giản|tìm hiểu|kiểm tra|khai thác|comment xuống|xuống bên|bên dưới|hỗ trợ
|thông tin|mới nhất|anh chị|cao điểm|chú ý|tăng lên|dao động|trung bình|cho thuê|hôm nay|ngày hôm|chia sẻ|có thể|tỷ lệ|yếu tố|liên quan|giá thuê
|ảnh hưởng|trực tiếp|hoạt động|vấn đề|tiếng ồn|thời điểm|hiện tại|tủ lạnh|vi sóng|máy giặt|công năng|phần bếp|loại hình|thiết kế|phục vụ|nhu cầu
|quản lý|dọn dẹp|giặt sấy|dọn phòng|kỹ thuật|bao gồm|điện nước|mọi người|chúng ta|đầu tư|mô hình|bởi vì|vị trí|cập nhật|Nguyễn Thuý|9 phòng
|phòng studio|85 triệu|bao nhiêu|còn lại|chủ nhà|đầu năm|năm 2024|thu về|đáng chú|tháng 1|tháng 8|11 triệu|14 triệu|9,5 triệu|85,5 triệu|đủ cả
|cả tháng|cả 9|thuận lợi|đặc biệt|Tuy nhiên|Vì vậy|so với|thấp hơn|bài toán|Như vậy|nhìn vào|không chỉ|chờ tiền|tiền về|một tòa|rồi chờ|khả năng
|follow kênh|đừng quên|Hiện tại|tính đủ|tính đến|dòng bất|sản dòng|thị_trường bất|tòa căn|cái giá|giá này|hay không|mùa cao|tăng lên""".replace("\n", "")
CUM_TU = {tuple(x.lower().split()) for x in CUM_TU.split("|")}

def sach(t): return t.strip().strip(".,?!").lower()

def sua_tu(tu):
    # gộp "7" ",5" thành "7,5"
    ra = []
    for w in tu:
        t = w["word"].strip()
        if ra and re.match(r"^,\d", t):
            ra[-1] = {**ra[-1], "word": ra[-1]["word"].strip() + t, "end": w["end"]}
        else:
            ra.append({**w, "word": t})
    i = 0
    while i < len(ra):
        for cu, moi in SUA:
            c = cu.split()
            if [sach(x["word"]) for x in ra[i:i + len(c)]] == [x.lower() for x in c]:
                dau = re.search(r"[.,?!]+$", ra[i + len(c) - 1]["word"])
                m = moi.split()
                nhom = ra[i:i + len(c)]
                moi_tu = []
                for k, t in enumerate(m):
                    a_ = nhom[min(k, len(nhom) - 1)]; b_ = nhom[-1] if k == len(m) - 1 else a_
                    moi_tu.append({"word": t.replace("_", " "), "start": a_["start"], "end": b_["end"]})
                if moi_tu and dau: moi_tu[-1]["word"] += dau.group(0)
                if not moi_tu and dau and i > 0: ra[i - 1]["word"] += dau.group(0)
                ra[i:i + len(c)] = moi_tu
                break
        i += 1
    return ra

# 1) hình: A-roll đã trang điểm cN-on.mp4; đoạn chỉ giọng lấy hình đệm từ c10-on (bị cảnh trám che hết)
vf, ins = "", []
for i, (c, a, b) in enumerate(DOAN):
    if c not in AROLL:  # hình đệm phải dài hơn đoạn dài nhất (c8 14,3 s) — c18-on dài 28,9 s
        c, a, b = "c18", 0.0, b - a
    ten = c + "-on.mp4"
    if ten not in ins: ins.append(ten)
    d = b - a  # chốt đúng độ dài từng đoạn (tpad nếu nguồn hụt) để hình không trôi so với tiếng
    vf += f"[{ins.index(ten)}:v]trim=start_frame={round(a * 30)}:end_frame={round(b * 30)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2,trim=end_frame={round(d * 30)}[v{i}];"
vf += "".join(f"[v{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=1:a=0[v]"
if "--khong-hinh" not in sys.argv:
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for f in ins: cmd += ["-i", N + f]
    subprocess.run(cmd + ["-filter_complex", vf, "-map", "[v]", "-c:v", "libx264", "-crf", "16", "-preset", "fast",
                          "-pix_fmt", "yuv420p", "-r", "30", N + "lam-viec.mp4"], check=True)

# 2) tiếng: chỉ giọng đã tách, vào/ra mềm, cắt rền trầm, nén nhẹ, −16 LUFS
af, ins = "", []
for i, (c, a, b) in enumerate(DOAN):
    if c not in ins: ins.append(c)
    k = ins.index(c); d = b - a
    af += f"[{k}:a]atrim={max(0, a + TRE_RNNOISE):.4f}:{b + TRE_RNNOISE:.4f},asetpts=PTS-STARTPTS,apad=whole_dur={d:.4f},atrim=0:{d:.4f},afade=t=in:d=0.015,afade=t=out:st={d - 0.03:.3f}:d=0.03[a{i}];"
af += "".join(f"[a{i}]" for i in range(len(DOAN))) + f"concat=n={len(DOAN)}:v=0:a=1,"
af += "highpass=f=90,lowpass=f=12000,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9[a]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for c in ins: cmd += ["-i", N + c + "-giong-tach.wav"]
subprocess.run(cmd + ["-filter_complex", af, "-map", "[a]", "-ar", "48000", "-ac", "2", N + "giong.wav"], check=True)

# 3) phụ đề: gom từ thành cụm ngắn (ngắt ở dấu câu, chỗ ngừng > 0,3 s, tối đa 6 từ / 30 ký tự)
pa = json.load(open(sys.argv[1]))
phu, goc, moc = [], 0.0, []
for i, (c, a, b) in enumerate(DOAN):
    tu = sua_tu([w for s in pa[c] for w in s["words"] if a < (w["start"] + w["end"]) / 2 < b])
    cum, cur = [], []
    for j, w in enumerate(tu):
        cur.append(w)
        t = w["word"]
        sau = tu[j + 1] if j + 1 < len(tu) else None
        if sau is None: break
        ngat = (re.search(r"[.,?!]$", t) and len(cur) >= 2) or sau["start"] - w["end"] > 0.3
        dai = len(cur) >= 5 or sum(len(x["word"]) + 1 for x in cur) + len(sau["word"]) > 28
        if ngat:
            cum.append(cur); cur = []
        elif dai:
            # lùi điểm ngắt về chỗ không nằm giữa một cụm từ (giữ tối thiểu 2 từ mỗi dòng)
            for k in range(len(cur), 1, -1):
                phai = cur[k] if k < len(cur) else sau
                if (sach(cur[k - 1]["word"]), sach(phai["word"])) not in CUM_TU:
                    cum.append(cur[:k]); cur = cur[k:]; break
            else:
                cum.append(cur); cur = []
    if cur: cum.append(cur)
    cum = [{"w": x} for x in cum]
    for x in cum:
        chu = " ".join(w["word"] for w in x["w"]).strip(" .,")
        if not chu: continue
        phu.append({"chu": chu[0].upper() + chu[1:], "tu": round(goc + max(a, x["w"][0]["start"]) - a, 2), "den": round(goc + min(b, x["w"][-1]["end"]) - a + 0.15, 2)})
    moc.append({"clip": c, "tu": round(goc, 2), "den": round(goc + b - a, 2)})
    goc += b - a
for i in range(len(phu) - 1):
    phu[i]["den"] = min(phu[i]["den"], phu[i + 1]["tu"])

# 4) cảnh trám theo giây đầu ra
tram = []
for ten, d, ra, rb, clip, tg, toc in TRAM:
    tu = moc[d]["tu"] + ra
    den = moc[d]["den"] if rb == 99 else moc[d]["tu"] + rb
    tram.append({"ten": ten, "clip": clip, "tuGoc": tg, "toc": toc, "tu": round(tu, 3), "den": round(den, 3), "dai": round(den - tu, 3)})
# kiểm tra: đoạn chỉ có giọng phải được trám che hết
for d, m in enumerate(moc):
    if m["clip"] in AROLL: continue
    phu_kin = sorted((t["tu"], t["den"]) for t in tram if t["tu"] < m["den"] and t["den"] > m["tu"])
    x = m["tu"]
    for a_, b_ in phu_kin:
        if a_ > x + 0.01: sys.exit(f"Đoạn {d} ({m['clip']}) hở hình từ {x:.2f} đến {a_:.2f}")
        x = max(x, b_)
    if x < m["den"] - 0.01: sys.exit(f"Đoạn {d} ({m['clip']}) hở hình từ {x:.2f} đến {m['den']:.2f}")

json.dump(tram, open("src/Apartment9/tram.json", "w"), ensure_ascii=False, indent=1)
json.dump({"doan": moc, "tong": round(goc, 2), "phuDe": phu}, open("src/Apartment9/loi-noi.json", "w"), ensure_ascii=False, indent=1)
print(round(goc, 2), "giây,", len(phu), "cụm phụ đề,", len(tram), "cảnh trám")
for p in phu: print(f"{p['tu']:6.2f}-{p['den']:6.2f} {p['chu']}")
