# Trang điểm tự nhiên cho người nói trước máy: mịn da (giữ kết cấu), sáng mặt nhẹ, sáng quầng mắt, môi hồng nhẹ, má hồng nhẹ.
# Dựa trên điểm mốc khuôn mặt MediaPipe Face Landmarker (478 điểm), mặt nạ mượt theo thời gian để không nháy.
# KHÔNG làm tối nền, không đổi dáng mặt.
#   python scripts/mau/trang-diem-tu-nhien.py <vao.mp4> <ra.mp4> <face_landmarker.task> [--khung giay --anh so-sanh.png]
# Vào nên là bản 1080×1920 30 fps (đã chống rung). Mô hình: storage.googleapis.com/mediapipe-models/face_landmarker/...
import sys, subprocess, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

MIN_DA = 0.55      # độ mịn da (0–1), phần kết cấu cao tần vẫn giữ lại 35%
SANG_MAT = 1.05    # nhân độ sáng vùng mặt
QUANG_MAT = 0.30   # làm sáng vùng dưới mắt (0–1)
MOI = 0.34         # đậm màu môi
MAU_MOI = (92, 70, 205)   # BGR hồng đất
MA = 0.13          # má hồng
MAU_MA = (120, 110, 235)

OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
        172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
MOI_NGOAI = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146]
MOI_TRONG = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]
MAT_TRAI = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7]
MAT_PHAI = [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382]
LONG_MAY = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 300, 293, 334, 296, 336, 285, 295, 282, 283, 276]
DUOI_MAT = [(145, 0.9), (374, 0.9)]  # điểm mi dưới
MA_DIEM = [(50, 280), (280, 50)]     # gò má trái/phải

vao, ra, model = sys.argv[1], sys.argv[2], sys.argv[3]
khung = float(sys.argv[sys.argv.index("--khung") + 1]) if "--khung" in sys.argv else None
anh = sys.argv[sys.argv.index("--anh") + 1] if "--anh" in sys.argv else None

lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.IMAGE, num_faces=1))

def da_giac(m, pts, idx, val=1.0):
    cv2.fillPoly(m, [pts[idx].astype(np.int32)], val)

def mat_na(shape, pts):
    h, w = shape[:2]
    mat = np.zeros((h, w), np.float32); da_giac(mat, pts, OVAL)
    loai = np.zeros((h, w), np.float32)
    for g in (MOI_NGOAI, MAT_TRAI, MAT_PHAI): da_giac(loai, pts, g)
    for i in range(0, len(LONG_MAY), 10): da_giac(loai, pts, LONG_MAY[i:i + 10])
    cao = np.linalg.norm(pts[10] - pts[152])
    loai = cv2.dilate(loai, np.ones((max(3, int(cao * 0.02)),) * 2, np.uint8))
    moi = np.zeros((h, w), np.float32); da_giac(moi, pts, MOI_NGOAI); da_giac(moi, pts, MOI_TRONG, 0.0)
    duoi = np.zeros((h, w), np.float32)
    for i, _ in DUOI_MAT:
        c = pts[i] + np.array([0, cao * 0.045])
        cv2.ellipse(duoi, (int(c[0]), int(c[1])), (int(cao * 0.075), int(cao * 0.03)), 0, 0, 360, 1.0, -1)
    ma = np.zeros((h, w), np.float32)
    for a, b in MA_DIEM:
        c = pts[a] + (pts[a] - pts[1]) * 0.08
        cv2.circle(ma, (int(c[0]), int(c[1])), int(cao * 0.09), 1.0, -1)
    k = max(1.0, cao * 0.025)
    return (cv2.GaussianBlur(np.clip(mat - loai, 0, 1), (0, 0), k), cv2.GaussianBlur(moi, (0, 0), k * 0.35),
            cv2.GaussianBlur(duoi, (0, 0), k * 1.2) * np.clip(mat - loai, 0, 1), cv2.GaussianBlur(ma, (0, 0), k * 2.5) * mat, cao)

def xu_ly(bgr, cu):
    h, w = bgr.shape[:2]
    # mặt nhỏ trong khung dọc → dò trên ô vuông quanh mặt (lần trước) hoặc vùng giữa-trên, phóng lên 640 px
    pts = None
    o_thu = []
    if cu is not None:
        c = cu.mean(0); k = np.linalg.norm(cu[10] - cu[152]) * 2.2
        o_thu.append((c[0], c[1], k))
    o_thu += [(w * 0.5, h * y, w * 0.55) for y in (0.38, 0.30, 0.47, 0.22, 0.56)]
    for cx, cy, k in o_thu:
        x0 = int(np.clip(cx - k / 2, 0, w - 2)); y0 = int(np.clip(cy - k / 2, 0, h - 2))
        x1 = int(min(w, x0 + k)); y1 = int(min(h, y0 + k))
        o_ = cv2.resize(bgr[y0:y1, x0:x1], (640, 640))
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(o_, cv2.COLOR_BGR2RGB)))
        if r.face_landmarks:
            pts = np.array([[x0 + p.x * (x1 - x0), y0 + p.y * (y1 - y0)] for p in r.face_landmarks[0]], np.float32)
            break
    if pts is None:
        return bgr, None
    if cu is not None and np.linalg.norm(pts[1] - cu[1]) < np.linalg.norm(pts[10] - pts[152]) * 0.05:
        pts = 0.5 * pts + 0.5 * cu  # mượt điểm mốc khi đầu đứng yên
    da, moi, duoi, ma, cao = mat_na(bgr.shape, pts)
    # chỉ xử lý vùng quanh mặt cho nhanh
    x0, y0 = np.maximum(pts.min(0) - cao * 0.25, 0).astype(int); x1, y1 = np.minimum(pts.max(0) + cao * 0.25, [w, h]).astype(int)
    f = bgr[y0:y1, x0:x1].astype(np.float32)
    da, moi, duoi, ma = (m[y0:y1, x0:x1, None] for m in (da, moi, duoi, ma))
    d = max(5, int(cao * 0.035)) | 1
    min_ = cv2.bilateralFilter(f.astype(np.uint8), d, 28, d).astype(np.float32)
    min_ = cv2.GaussianBlur(min_, (0, 0), cao * 0.004 + 0.5)
    vet = f - cv2.GaussianBlur(f, (0, 0), 1.2)           # kết cấu da cao tần (lỗ chân lông) giữ lại một phần
    mi = min_ + 0.35 * vet
    o = f * (1 - MIN_DA * da) + mi * (MIN_DA * da)
    o = o * (1 + (SANG_MAT - 1) * da)
    o = o + QUANG_MAT * duoi * np.clip(min_ * 1.12 + 6 - o, 0, 60)
    # môi: trộn màu theo độ sáng gốc (giữ khối, bóng)
    sang = cv2.cvtColor(np.clip(o, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None] / 255.0
    to_moi = np.array(MAU_MOI, np.float32) * (0.55 + 0.7 * sang)
    o = o * (1 - MOI * moi) + to_moi * (MOI * moi)
    o = o * (1 - MA * ma) + (o * 0.6 + np.array(MAU_MA, np.float32) * 0.4) * (MA * ma)
    out = bgr.copy(); out[y0:y1, x0:x1] = np.clip(o, 0, 255).astype(np.uint8)
    return out, pts

cap = cv2.VideoCapture(vao)
fps = cap.get(cv2.CAP_PROP_FPS); w = int(cap.get(3)); h = int(cap.get(4))
if khung is not None:
    cap.set(cv2.CAP_PROP_POS_MSEC, khung * 1000)
    ok, fr = cap.read()
    out, pts = xu_ly(fr, None)
    if pts is not None:
        x0, y0 = np.maximum(pts.min(0) - 120, 0).astype(int); x1, y1 = np.minimum(pts.max(0) + 120, [w, h]).astype(int)
        cv2.imwrite(anh, np.hstack([fr[y0:y1, x0:x1], out[y0:y1, x0:x1]]))
    sys.exit(0)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
                      "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", ra], stdin=subprocess.PIPE)
pts = None; n = 0; mat = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    out, pts = xu_ly(fr, pts)
    mat += pts is None
    p.stdin.write(out.tobytes()); n += 1
p.stdin.close(); p.wait(); print("xong", ra, n, "khung, không thấy mặt:", mat)
