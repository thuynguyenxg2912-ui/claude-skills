# Dựng thư viện 40 SFX → public/audio/sfx/<nhom>/<id>.wav + sfx-catalog.json
# Chạy lại được: đọc nguồn gốc trong tai-nguyen-sfx/goc (tải từ kenney.nl, remotion.media, Wikimedia Commons),
# tự tổng hợp các âm đơn giản, rồi đo và kiểm tra từng file.
#   python scripts/sfx/xay-thu-vien.py
import hashlib, json, os, subprocess, sys
import numpy as np

SR = 48000
GOC = "tai-nguyen-sfx/goc"
RA = "public/audio/sfx"
K = lambda goi, f: f"{GOC}/kenney_{goi}/Audio/{f}"

# ---------------------------------------------------------------- nguồn & giấy phép
NGUON = {
    "kenney": {
        "licenseName": "CC0 1.0 Universal (Creative Commons Zero)",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "creator": "Kenney (www.kenney.nl)",
        "attributionRequired": False,
        "commercialUseStatus": "allowed-verified",
    },
    "commons-cc0": {
        "licenseName": "CC0 1.0 Universal",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "attributionRequired": False,
        "commercialUseStatus": "allowed-verified",
    },
    "commons-pd": {
        "licenseName": "Public domain (theo trang mô tả file trên Wikimedia Commons)",
        "licenseUrl": None,
        "attributionRequired": False,
        "commercialUseStatus": "allowed-verified",
    },
    "remotion-cc0": {
        "licenseName": "CC0 1.0 Universal (ghi trên trang tài liệu @remotion/sfx)",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "attributionRequired": False,
        "commercialUseStatus": "allowed-verified",
    },
    "synth": {
        "licenseName": "Tự tổng hợp trong dự án (không có bên thứ ba)",
        "licenseUrl": None,
        "creator": "locally synthesized — scripts/sfx/xay-thu-vien.py",
        "attributionRequired": False,
        "commercialUseStatus": "allowed-own-work",
    },
}
KENNEY_TRANG = {
    "interface-sounds": "https://kenney.nl/assets/interface-sounds",
    "ui-audio": "https://kenney.nl/assets/ui-audio",
    "impact-sounds": "https://kenney.nl/assets/impact-sounds",
    "rpg-audio": "https://kenney.nl/assets/rpg-audio",
    "casino-audio": "https://kenney.nl/assets/casino-audio",
}

# ---------------------------------------------------------------- 40 mục
# nguon: ("kenney", goi, file) | ("remotion", file, trang, ghi_cong) | ("commons", file, loai_gp, bat_dau, do_dai) | ("synth", ham)
# dongbo: "dinh" = đỉnh bao hình (transient) | "cuoi" = điểm cao trào ở cuối file | "dau" = ngay đầu file
M = [
 # POP
 dict(id="pop-soft", nhom="pop", ten="Pop mềm", mo="Bật nhẹ, mềm, ngắn.", tags=["pop","nhe"], dung=["keyword phụ","chip nhỏ hiện ra"], tranh=["cảnh báo","tiêu đề lớn"], nguon=("kenney","interface-sounds","pluck_002.ogg"), dongbo="dinh", gap=180),
 dict(id="pop-crisp", nhom="pop", ten="Pop giòn", mo="Bật rõ, dứt khoát, nhiều cao tần.", tags=["pop","ro"], dung=["keyword chính bật lên"], tranh=["đoạn cảm xúc trầm"], nguon=("kenney","interface-sounds","pluck_001.ogg"), dongbo="dinh", gap=180),
 dict(id="pop-warm", nhom="pop", ten="Pop ấm", mo="Bật ấm, ít chói (trọng tâm ~750 Hz).", tags=["pop","am"], dung=["keyword khi đang có thoại","thẻ thông tin"], tranh=[], nguon=("kenney","interface-sounds","drop_003.ogg"), dongbo="dinh", gap=180),
 dict(id="pop-bubble", nhom="pop", ten="Pop bong bóng", mo="Bong bóng nhẹ, thân thiện.", tags=["pop","than-thien"], dung=["nội dung cho học sinh","icon xuất hiện"], tranh=["nội dung nghiêm trọng"], nguon=("kenney","interface-sounds","drop_004.ogg"), dongbo="dinh", gap=200),
 dict(id="pop-deep", nhom="pop", ten="Pop trầm", mo="Bật trầm, gọn (~230 Hz).", tags=["pop","tram"], dung=["con số lớn","ô số liệu"], tranh=["dồn dập nhiều lần"], nguon=("kenney","interface-sounds","bong_001.ogg"), dongbo="dinh", gap=220),
 # CLICK
 dict(id="click-soft", nhom="click", ten="Click nhẹ", mo="Tách nhẹ, rất ngắn.", tags=["click","nhe"], dung=["mục danh sách","tick chọn"], tranh=[], nguon=("kenney","interface-sounds","click_002.ogg"), dongbo="dinh", gap=120),
 dict(id="click-dry", nhom="click", ten="Click khô", mo="Click chuột khô, ít vang.", tags=["click","chuot"], dung=["mô phỏng thao tác máy tính","nút CTA"], tranh=[], nguon=("remotion","mouse-click.wav","https://www.remotion.dev/docs/sfx/mouse-click","Mouse Click Sound.mp3 by Pixeliota — freesound.org/s/678248 — License: Creative Commons 0"), dongbo="dinh", gap=120),
 dict(id="tick-light", nhom="click", ten="Tích sáng", mo="Tích nhỏ, sáng.", tags=["tick","danh-sach"], dung=["dấu tích danh sách","highlight nhẹ"], tranh=[], nguon=("kenney","interface-sounds","tick_002.ogg"), dongbo="dinh", gap=120),
 dict(id="tap-wood", nhom="click", ten="Gõ gỗ", mo="Gõ gỗ nhẹ, ấm.", tags=["go","am"], dung=["mục danh sách trong video ấm áp","nhịp đếm"], tranh=[], nguon=("kenney","impact-sounds","impactWood_light_000.ogg"), dongbo="dinh", gap=150),
 dict(id="switch-clean", nhom="click", ten="Công tắc gọn", mo="Chuyển công tắc gọn.", tags=["switch"], dung=["bật/tắt, đổi trạng thái","so sánh trước/sau"], tranh=[], nguon=("kenney","interface-sounds","toggle_001.ogg"), dongbo="dinh", gap=150),
 # WHOOSH
 dict(id="whoosh-short", nhom="whoosh", ten="Whoosh ngắn", mo="Lướt nhanh, ngắn (bản thu thật).", tags=["whoosh","nhanh"], dung=["chữ trượt vào","chuyển cảnh nhanh"], tranh=[], nguon=("remotion","whoosh.wav","https://www.remotion.dev/docs/sfx/whoosh","Woosh by 1bob — freesound.org/s/831936 — License: Creative Commons 0"), dongbo="dinh", gap=250),
 dict(id="whoosh-soft", nhom="whoosh", ten="Whoosh mềm", mo="Lướt mềm, dải giữa.", tags=["whoosh","mem"], dung=["chữ trượt khi có thoại"], tranh=[], nguon=("synth","whoosh_mem"), dongbo="dinh", gap=300),
 dict(id="whoosh-air", nhom="whoosh", ten="Whoosh gió", mo="Gió thoáng, nhẹ, cao tần.", tags=["whoosh","gio"], dung=["chuyển cảnh nhẹ","ảnh trượt"], tranh=[], nguon=("synth","whoosh_gio"), dongbo="dinh", gap=300),
 dict(id="whoosh-deep", nhom="whoosh", ten="Whoosh trầm", mo="Lướt trầm, có thân.", tags=["whoosh","tram"], dung=["chuyển phần lớn","mở tiêu đề"], tranh=["dùng liên tục"], nguon=("synth","whoosh_tram"), dongbo="dinh", gap=400),
 dict(id="whoosh-reverse", nhom="whoosh", ten="Whoosh hút ngược", mo="Hút ngược vào điểm nhấn, cao trào ở cuối file.", tags=["whoosh","reverse"], dung=["dẫn vào tiêu đề","trước impact"], tranh=[], nguon=("synth","whoosh_nguoc"), dongbo="cuoi", gap=400),
 # IMPACT
 dict(id="impact-soft", nhom="impact", ten="Chạm nhẹ", mo="Chạm trầm nhẹ, có dải giữa nên nghe được trên loa điện thoại.", tags=["impact","nhe"], dung=["ý quan trọng khi đang có thoại"], tranh=["dồn dập"], nguon=("kenney","impact-sounds","impactGeneric_light_000.ogg"), dongbo="dinh", gap=400),
 dict(id="impact-tight", nhom="impact", ten="Chạm chắc", mo="Đánh ngắn, chắc (tấm gỗ).", tags=["impact","chac"], dung=["tiêu đề phần","kết luận ngắn"], tranh=[], nguon=("kenney","impact-sounds","impactPlank_medium_001.ogg"), dongbo="dinh", gap=400),
 dict(id="impact-low", nhom="impact", ten="Chạm trầm", mo="Trầm có thân (~200 Hz); ~75% năng lượng trên 150 Hz nên vẫn nghe trên loa điện thoại.", tags=["impact","tram"], dung=["tiêu đề lớn","con số then chốt"], tranh=["đè lên từ khóa đang nói"], nguon=("kenney","impact-sounds","impactWood_medium_000.ogg"), dongbo="dinh", gap=500),
 dict(id="impact-muted", nhom="impact", ten="Chạm đục", mo="Chạm đục, dịu (vật mềm). Rất trầm: loa điện thoại chủ yếu cảm được lực, ít nghe cao độ.", tags=["impact","duc"], dung=["nhấn nhẹ nhàng","tai nghe/loa lớn"], tranh=["video chủ yếu xem trên loa điện thoại"], nguon=("kenney","impact-sounds","impactSoft_medium_001.ogg"), dongbo="dinh", gap=400),
 dict(id="impact-bright", nhom="impact", ten="Chạm sáng", mo="Chạm sáng, rõ (thủy tinh nhẹ).", tags=["impact","sang"], dung=["kết quả nổi bật","số liệu tích cực"], tranh=["cảnh báo"], nguon=("kenney","impact-sounds","impactGlass_light_001.ogg"), dongbo="dinh", gap=400),
 # CHIME
 dict(id="chime-warm", nhom="chime", ten="Ngân ấm", mo="Ngân ấm (~600–700 Hz).", tags=["chime","am"], dung=["xác nhận","kết quả tốt"], tranh=["tin chưa xác nhận","cảnh báo"], nguon=("kenney","interface-sounds","confirmation_001.ogg"), dongbo="dinh", gap=500),
 dict(id="ding-short", nhom="chime", ten="Ting ngắn", mo="Một tiếng ting ngắn, trong (~1,9 kHz).", tags=["ding","ting"], dung=["keyword quan trọng","số điện thoại"], tranh=["gắn cho mọi keyword"], nguon=("kenney","interface-sounds","glass_001.ogg"), dongbo="dinh", gap=300),
 dict(id="chime-double", nhom="chime", ten="Ngân hai nốt", mo="Hai nốt ngắn, nốt sau là đỉnh.", tags=["chime","hai-not"], dung=["hoàn thành","mở khóa kết quả"], tranh=["cảnh báo"], nguon=("kenney","interface-sounds","confirmation_004.ogg"), dongbo="dinh", gap=600),
 dict(id="bell-soft", nhom="chime", ten="Chuông mềm", mo="Tiếng chuông kim loại, đuôi dài ~1,5 s; dùng ở gain thấp.", tags=["chuong"], dung=["mở đầu/kết đoạn trang trọng"], tranh=["đè lên câu nói"], nguon=("kenney","impact-sounds","impactBell_heavy_000.ogg"), dongbo="dinh", gap=1200),
 dict(id="sparkle-subtle", nhom="chime", ten="Lấp lánh", mo="Lấp lánh cao tần, tiết chế.", tags=["sparkle"], dung=["hiện logo, huy hiệu","điểm đẹp"], tranh=["thường xuyên"], nguon=("kenney","interface-sounds","glass_004.ogg"), dongbo="dinh", gap=700),
 # RISER
 dict(id="riser-short", nhom="riser", ten="Riser ngắn", mo="Tăng dần 1,2 s, cao trào ở cuối.", tags=["riser"], dung=["dẫn vào tiêu đề","trước kết luận"], tranh=["đang có thoại dày"], nguon=("synth","riser_ngan"), dongbo="cuoi", gap=1200),
 dict(id="riser-air", nhom="riser", ten="Riser gió", mo="Gió tăng nhẹ 1,8 s.", tags=["riser","gio"], dung=["chuyển phần lớn"], tranh=[], nguon=("synth","riser_gio"), dongbo="cuoi", gap=1800),
 dict(id="swell-warm", nhom="riser", ten="Dâng ấm", mo="Hợp âm dâng ấm, mềm; đỉnh ở ~70% file.", tags=["swell"], dung=["câu chuyện cảm xúc","mở màn"], tranh=["có thể lệch tông với nhạc nền"], nguon=("synth","swell_am"), dongbo="dinh", gap=1800),
 dict(id="reverse-chime", nhom="riser", ten="Ngân ngược", mo="Tiếng ngân đảo ngược, hút vào cuối file.", tags=["reverse","chime"], dung=["dẫn vào kết quả","trước ting"], tranh=[], nguon=("kenney-dao","interface-sounds","confirmation_002.ogg"), dongbo="cuoi", gap=800),
 dict(id="downlifter-soft", nhom="riser", ten="Hạ dần", mo="Âm hạ dần 1,2 s, mạnh ở đầu.", tags=["downlifter"], dung=["kết phần","chuyển sang ý nhẹ hơn"], tranh=[], nguon=("synth","ha_dan"), dongbo="dinh", gap=1200),
 # PAPER
 dict(id="page-turn", nhom="paper", ten="Lật trang", mo="Lật trang sách.", tags=["giay","sach"], dung=["mở tài liệu","chuyển chương"], tranh=[], nguon=("kenney","rpg-audio","bookFlip2.ogg"), dongbo="dinh", gap=400),
 dict(id="paper-slide", nhom="paper", ten="Giấy trượt", mo="Tấm giấy/thẻ trượt trên mặt bàn (bản thu lá bài).", tags=["giay","truot"], dung=["tài liệu trượt vào","thẻ thông tin"], tranh=[], nguon=("kenney","casino-audio","card-slide-1.ogg"), dongbo="dinh", gap=400),
 dict(id="pencil-mark", nhom="paper", ten="Nét bút chì", mo="Một nét bút chì ngắn.", tags=["but-chi","viet"], dung=["gạch chân","đánh dấu"], tranh=[], nguon=("commons","Pencil_scratchings.ogg","pd",36.70,0.36), dongbo="dinh", gap=250),
 dict(id="marker-stroke", nhom="paper", ten="Nét bút dạ", mo="Nét bút dạ kéo dài ~0,7 s.", tags=["but-da","highlight"], dung=["vệt highlight quét qua chữ"], tranh=[], nguon=("commons","377124_tubbsmedia_marker-lines.wav","cc0",6.28,0.72), dongbo="dau", gap=400),
 dict(id="stamp-soft", nhom="paper", ten="Đóng dấu nhẹ", mo="Đặt sách/đóng dấu nhẹ lên bàn.", tags=["dong-dau"], dung=["chốt thông tin","xác nhận hồ sơ"], tranh=[], nguon=("kenney","rpg-audio","bookPlace1.ogg"), dongbo="dinh", gap=400),
 # UTILITY
 dict(id="shutter-soft", nhom="utility", ten="Chụp ảnh nhẹ", mo="Màn trập máy ảnh nhựa (Holga), hai nhịp mở–đóng.", tags=["may-anh"], dung=["ảnh xuất hiện","khoảnh khắc"], tranh=[], nguon=("commons","Holga_shuttersound.ogg","pd",0.28,0.72), dongbo="dinh", gap=500),
 dict(id="keyboard-short", nhom="utility", ten="Gõ phím ngắn", mo="Cụm gõ phím laptop ngắn.", tags=["ban-phim"], dung=["chữ gõ ra","tìm kiếm"], tranh=[], nguon=("commons","Laptop_keyboard.ogg","pd",None,0.75), dongbo="dau", gap=500),
 dict(id="digital-blip", nhom="utility", ten="Blip điện tử", mo="Tiếng điện tử gọn.", tags=["digital"], dung=["giao diện số","thông báo nhỏ"], tranh=[], nguon=("kenney","ui-audio","rollover2.ogg"), dongbo="dinh", gap=150),
 dict(id="transition-swish", nhom="utility", ten="Quét mảnh", mo="Tiếng quét nhanh, mảnh (vợt cầu lông vung).", tags=["swish"], dung=["vệt quét chuyển cảnh"], tranh=[], nguon=("remotion","whip.wav","https://www.remotion.dev/docs/sfx/whip","SWSH_Badminton Racquet_Recording_01_JW Audio by JW_Audio — freesound.org/s/838766 — License: Creative Commons 0"), dongbo="dinh", gap=250),
 dict(id="logo-resolve", nhom="utility", ten="Kết logo", mo="Âm kết ngắn: hai nốt mềm (quãng 5 → chủ âm), đuôi 1,5 s.", tags=["logo","ket"], dung=["logo cuối video","thẻ kết"], tranh=["lệch tông với nhạc nền — nghe lại khi có nhạc"], nguon=("synth","logo_ket"), dongbo="dinh", gap=2000),
]

# ---------------------------------------------------------------- tổng hợp cục bộ
rng = np.random.default_rng(20260930)
def nhieu(n, mau="trang"):
    x = rng.standard_normal(n)
    if mau == "hong":
        X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1/SR); X[1:] /= np.sqrt(f[1:]); x = np.fft.irfft(X, n)
    if mau == "nau":
        x = np.cumsum(x); x -= np.linspace(x[0], x[-1], n)
    return x / (np.abs(x).max() + 1e-9)

def loc_truot(x, tam_hz, rong_oct):
    """Bộ lọc dải có tâm thay đổi theo thời gian (STFT, chồng 75%)."""
    N = 2048; H = N // 4; w = np.hanning(N)
    ra = np.zeros(len(x) + N); tong = np.zeros(len(x) + N)
    f = np.fft.rfftfreq(N, 1/SR); f[0] = 1
    x = np.concatenate([x, np.zeros(N)])
    for i in range(0, len(x) - N, H):
        t = min(1, i / max(1, len(x) - 2*N))
        c = tam_hz(t)
        g = np.exp(-0.5 * (np.log2(f / c) / rong_oct) ** 2)
        seg = np.fft.irfft(np.fft.rfft(x[i:i+N] * w) * g, N) * w
        ra[i:i+N] += seg; tong[i:i+N] += w * w
    return (ra / np.maximum(tong, 1e-6))[: len(x) - N]

def bao(n, len_pha, xuong=3.0):
    t = np.linspace(0, 1, n)
    return np.where(t < len_pha, (t/len_pha)**2, (1 - (t-len_pha)/(1-len_pha)) ** xuong)

def tong_hop(ten):
    if ten == "whoosh_mem":
        n = int(0.45*SR); x = loc_truot(nhieu(n,"hong"), lambda t: 500*(3.5**np.sin(np.pi*t)), 0.9); return x*bao(n,0.55)
    if ten == "whoosh_gio":
        n = int(0.62*SR); x = loc_truot(nhieu(n), lambda t: 2500*(2.2**np.sin(np.pi*t)), 1.1); return x*bao(n,0.5,2.2)
    if ten == "whoosh_tram":
        n = int(0.55*SR); x = loc_truot(nhieu(n,"hong"), lambda t: 180*(3**np.sin(np.pi*t)), 0.8); return x*bao(n,0.5,2.5)
    if ten == "whoosh_nguoc":
        n = int(0.7*SR); x = loc_truot(nhieu(n,"hong"), lambda t: 300*(8**t), 0.9); e = np.linspace(0,1,n)**3
        e[-int(0.008*SR):] *= np.linspace(1,0,int(0.008*SR)); return x*e
    if ten == "riser_ngan":
        n = int(1.2*SR); t = np.arange(n)/SR; fq = 200*(6**(t/t[-1])); ph = 2*np.pi*np.cumsum(fq)/SR
        x = 0.5*np.sin(ph) + 0.25*np.sin(2*ph) + 0.6*loc_truot(nhieu(n,"hong"), lambda u: 400*(8**u), 0.8)
        e = np.linspace(0,1,n)**2.5; e[-int(0.01*SR):] *= np.linspace(1,0,int(0.01*SR)); return x*e
    if ten == "riser_gio":
        n = int(1.8*SR); x = loc_truot(nhieu(n), lambda u: 700*(9**u), 1.0); e = np.linspace(0,1,n)**2.2
        e[-int(0.012*SR):] *= np.linspace(1,0,int(0.012*SR)); return x*e
    if ten == "swell_am":
        n = int(2.2*SR); t = np.arange(n)/SR
        x = sum(a*np.sin(2*np.pi*f*t) + 0.3*a*np.sin(4*np.pi*f*t) for f, a in [(220,1),(277.18,0.7),(329.63,0.7),(440,0.35)])
        x = x * (1 + 0.004*np.sin(2*np.pi*5*t))
        e = np.where(t < 1.55, (t/1.55)**1.6, np.exp(-(t-1.55)*6)); return x*e
    if ten == "ha_dan":
        n = int(1.2*SR); t = np.arange(n)/SR; fq = 1000*(0.15**(t/t[-1])); ph = 2*np.pi*np.cumsum(fq)/SR
        x = 0.5*np.sin(ph) + 0.6*loc_truot(nhieu(n,"hong"), lambda u: 3000*(0.1**u), 0.9)
        e = np.minimum(1, t/0.02) * (1-t/t[-1])**2; return x*e
    if ten == "logo_ket":
        n = int(1.9*SR); t = np.arange(n)/SR; x = np.zeros(n)
        def not_(f0, bd, a):
            tt = t - bd; m = tt >= 0; s = np.zeros(n)
            for k, (h, d) in enumerate([(1,1),(2,0.35),(3,0.12),(4.2,0.06)]):
                s[m] += d*np.sin(2*np.pi*f0*h*tt[m]) * np.exp(-tt[m]*(2.2+1.5*k))
            s[m] *= np.minimum(1, tt[m]/0.004); return a*s
        x += not_(392.0, 0.0, 0.7) + not_(523.25, 0.22, 1.0) + not_(783.99, 0.22, 0.35)
        return x
    raise ValueError(ten)

# ---------------------------------------------------------------- xử lý
def doc(f):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-ar",str(SR),"-f","f32le","-"], capture_output=True, check=True).stdout
    ch = int(subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=channels","-of","csv=p=0",f]).decode().strip())
    a = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch > 1 else a.reshape(-1, 1)

def sha(f):
    return hashlib.sha256(open(f,"rb").read()).hexdigest()

def chon_cum_phim(a):
    """Tìm cửa sổ 0,75 s có nhiều lần nhấn phím nhất, tránh khoảng lặng dài."""
    m = a.mean(1); hop = 480
    e = np.array([np.sqrt((m[i:i+hop]**2).mean()) for i in range(0, len(m)-hop, hop)]) + 1e-9
    db = 20*np.log10(e); on = np.where(np.diff((db > np.percentile(db,10)+15).astype(int)) == 1)[0]
    tot, bd = 0, 0
    for i in on:
        k = ((on >= i) & (on < i + 75)).sum()
        if k > tot: tot, bd = k, i
    return max(0, bd*hop/SR - 0.02)

def cat_lang(a, nguong_db=-55):
    m = np.abs(a).max(1); pk = m.max() + 1e-12; lim = pk * 10**(nguong_db/20)
    idx = np.where(m > lim)[0]
    s = max(0, idx[0] - int(0.002*SR)); e = min(len(a), idx[-1] + int(0.004*SR))
    return a[s:e], s

def fade(a, vao_ms, ra_ms):
    a = a.copy()
    if vao_ms: n = min(len(a), int(vao_ms*SR/1000)); a[:n] *= np.linspace(0,1,n)[:,None]
    if ra_ms: n = min(len(a), int(ra_ms*SR/1000)); a[-n:] *= np.linspace(1,0,n)[:,None]
    return a

def ghi(f, a):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    pcm = np.clip(np.round(a*32767), -32768, 32767).astype("<i2")
    ch = a.shape[1]
    import wave
    with wave.open(f, "wb") as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def do_to_cam_nhan(f):
    """Độ to ngắn hạn: LUFS momentary lớn nhất (cửa sổ 400 ms) — dùng để cân gain, không phải LUFS integrated."""
    r = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",f,"-af","apad=pad_dur=0.5,ebur128=peak=true","-f","null","-"], capture_output=True, text=True).stderr
    ms = [float(l.split("M:")[1].split()[0]) for l in r.splitlines() if " M:" in l and "M:" in l]
    return max(ms) if ms else None

def muc(entry):
    nguon = entry["nguon"]; ghi_chu = []; loai = nguon[0]; src_file = None; bat_dau = 0.0
    if loai in ("kenney", "kenney-dao"):
        src_file = K(nguon[1], nguon[2]); a = doc(src_file)
        info = dict(NGUON["kenney"]); info["sourcePage"] = KENNEY_TRANG[nguon[1]]
        info["sourceType"] = "downloaded"; info["attributionText"] = f"{nguon[2]} — Kenney, {nguon[1]} (CC0)"
        info["originalFile"] = f"kenney_{nguon[1]}/Audio/{nguon[2]}"
        if loai == "kenney-dao":
            a = a[::-1]; ghi_chu.append("Đảo ngược thời gian từ bản gốc CC0 (derived).")
            info["sourceType"] = "downloaded-processed"
    elif loai == "remotion":
        src_file = f"{GOC}/remotion-media/{nguon[1]}"; a = doc(src_file)
        info = dict(NGUON["remotion-cc0"]); info.update(sourceType="downloaded", sourcePage=nguon[2], attributionText=nguon[3],
            creator=nguon[3].split(" by ")[1].split(" — ")[0], originalFile=f"https://remotion.media/{nguon[1]}")
    elif loai == "commons":
        src_file = f"{GOC}/commons/{nguon[1]}"; a = doc(src_file)
        meta = json.load(open(f"{GOC}/commons/commons-meta.json", encoding="utf-8"))
        key = [k for k in meta if k.replace(" ","_") == nguon[1]][0]; mt = meta[key]
        info = dict(NGUON["commons-cc0" if nguon[2] == "cc0" else "commons-pd"])
        import re
        info.update(sourceType="downloaded", sourcePage=mt["page"], creator=re.sub(r"<[^>]+>","",mt.get("artist") or "").strip() or None,
                    originalFile=mt["url"], commonsSha1=mt["sha1"])
        if mt.get("licenseUrl"): info["licenseUrl"] = mt["licenseUrl"]
        info["attributionText"] = f"{key} — {info['creator']} — Wikimedia Commons ({mt['license']})"
        bd = nguon[3] if nguon[3] is not None else chon_cum_phim(a); bat_dau = bd
        a = a[int(bd*SR): int((bd+nguon[4])*SR)]
        ghi_chu.append(f"Trích {nguon[4]:.2f} s từ giây {bd:.2f} của bản gốc.")
    else:
        a = tong_hop(nguon[1]).reshape(-1, 1)
        info = dict(NGUON["synth"]); info.update(sourceType="locally-synthesized", sourcePage=None, attributionText=None, originalFile=None)
        ghi_chu.append("Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật.")
    # nguồn stereo mà hai kênh gần như trùng nhau (tương quan > 0,999) là mono đóng gói stereo → lưu mono
    if a.shape[1] == 2 and np.corrcoef(a[:,0], a[:,1])[0,1] > 0.999:
        a = a.mean(1, keepdims=True); ghi_chu.append("Nguồn stereo hai kênh trùng nhau → lưu mono.")
    # DC offset
    dc = float(a.mean()); a = a - a.mean(0)
    # cắt lặng dư (không cắt phần dẫn của riser/reverse vì chúng tự lớn dần nhưng vẫn trên ngưỡng -55 dB)
    a, s = cat_lang(a, -50 if loai == "commons" else -55)
    fin = 1.5 if (loai == "commons" or s > 0) else 0
    a = fade(a, fin, 8 if entry["dongbo"] != "cuoi" else 3)
    # trần đỉnh -1 dBFS (nhiều file Kenney giải mã ra >0 dBFS → nếu không hạ sẽ vỡ khi ghi 16-bit)
    pk = np.abs(a).max(); tran = 10**(-1/20)
    if pk > tran or loai in ("synth","commons","kenney-dao") or pk < 10**(-6/20):
        a = a * (tran/pk); ghi_chu.append(f"Chỉnh đỉnh {20*np.log10(pk):+.1f} → -1,0 dBFS.")
    out = f"{RA}/{entry['nhom']}/{entry['id']}.wav"; ghi(out, a)
    # điểm đồng bộ
    m = np.abs(a).max(1); env = np.convolve(m, np.ones(96)/96, "same")
    if entry["dongbo"] == "cuoi": sync = len(a)/SR*1000 - 5
    elif entry["dongbo"] == "dau": sync = float(np.argmax(env > env.max()*0.3))/SR*1000
    else: sync = float(env.argmax())/SR*1000
    return a, out, src_file, info, ghi_chu, dc, sync

cat = []; bao_cao = []
for e in M:
    a, out, src, info, notes, dc, sync = muc(e)
    lu = do_to_cam_nhan(out)
    clip = int((np.abs(a) >= 0.9999).sum())
    rms = 20*np.log10(np.sqrt((a**2).mean())+1e-12)
    # gain mặc định: đưa độ to ngắn hạn về quanh -26 LUFS (nhỏ hơn giọng -16 khoảng 10 dB), cộng lệch theo nhóm
    lech = {"pop":0,"click":-2,"whoosh":-1,"impact":0,"chime":-1,"riser":-2,"paper":0,"utility":-1}[e["nhom"]]
    gain = round(max(-24, min(6, (-26 - lu) + lech)), 1) if lu is not None else -12
    cat.append({
        "id": e["id"], "displayName": e["ten"], "category": e["nhom"], "file": out.replace("public/",""),
        "status": "ready", "description": e["mo"], "tags": e["tags"], "suggestedUses": e["dung"], "avoidUses": e["tranh"],
        "durationMs": round(len(a)/SR*1000, 1), "sampleRate": SR, "channels": int(a.shape[1]),
        "syncPointMs": round(sync, 1), "syncPointMethod": {"dinh":"envelope-peak","cuoi":"end-of-file-climax","dau":"onset-30pct"}[e["dongbo"]],
        "defaultGainDb": gain, "minGapMs": e["gap"],
        "sourceType": info["sourceType"], "sourcePage": info.get("sourcePage"), "creator": info.get("creator"),
        "licenseName": info["licenseName"], "licenseUrl": info.get("licenseUrl"), "attributionRequired": info["attributionRequired"],
        "attributionText": info.get("attributionText"), "commercialUseStatus": info["commercialUseStatus"],
        "sourceFileHash": ("sha256:" + sha(src)) if src else None, "originalFile": info.get("originalFile"),
        "outputFileHash": "sha256:" + sha(out),
        "processingNotes": " ".join(notes + ["WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn."]),
        "verificationStatus": "tool-checked; needs-listening",
        "measured": {"peakDbfs": round(20*np.log10(np.abs(a).max()+1e-12),2), "rmsDb": round(rms,1), "momentaryMaxLufs": lu, "clippedSamples": clip, "dcOffsetBefore": round(dc,6)},
    })
    bao_cao.append((e["id"], len(a)/SR*1000, sync, lu, gain, clip, rms))

json.dump({"version": 1, "generatedBy": "scripts/sfx/xay-thu-vien.py", "sampleRate": SR,
           "gainNote": "defaultGainDb cân theo độ to ngắn hạn (momentary max) về ~-26 LUFS; là mức khởi điểm, cần nghe lại trong bản mix có giọng.",
           "sounds": cat}, open(f"{RA}/sfx-catalog.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
with open("tai-nguyen-sfx/bao-cao-xay.txt","w",encoding="utf-8") as f:
    for r in bao_cao: f.write("%-16s dai %6.0fms sync %6.1fms Mmax %6s gain %5.1f clip %d rms %.1f\n" % (r[0], r[1], r[2], r[3], r[4], r[5], r[6]))
print("xong", len(cat))
