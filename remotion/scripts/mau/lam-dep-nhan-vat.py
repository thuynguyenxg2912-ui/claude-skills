# Làm sáng + mịn da nhân vật, làm tối nền — tách người bằng MediaPipe selfie segmenter.
#   python scripts/mau/lam-dep-nhan-vat.py <vao.mp4> <ra.mp4> <selfie.tflite> [--khung giay --anh out.png]
# Tham số chỉnh ở đầu file: SANG (độ sáng người), MIN (độ mịn da), TOI_NEN (độ tối nền).
import sys, subprocess, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

SANG = 1.12      # nhân độ sáng người (1.0 = giữ nguyên)
NANG_TOI = 14    # nâng vùng tối trên người (0–255)
MIN = 0.45       # trộn bản mịn vào vùng da (0–1)
TOI_NEN = 0.72   # độ sáng còn lại của nền (1.0 = giữ nguyên)
NHAT_NEN = 0.85  # độ bão hoà còn lại của nền

vao, ra, model = sys.argv[1], sys.argv[2], sys.argv[3]
khung = float(sys.argv[sys.argv.index("--khung") + 1]) if "--khung" in sys.argv else None
anh = sys.argv[sys.argv.index("--anh") + 1] if "--anh" in sys.argv else None

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.IMAGE, output_confidence_masks=True))

def xu_ly(bgr, mask_cu):
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    m = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)).confidence_masks[0].numpy_view()
    m = cv2.resize(m.squeeze(), (w, h))
    # chỉ giữ người chính: vùng liền khối chứa điểm giữa khung (bỏ người đi ngang phía sau)
    n, nhan = cv2.connectedComponents((m > 0.5).astype(np.uint8))
    if n > 1:
        c = nhan[int(h * 0.45), w // 2]
        if c == 0:
            c = 1 + int(np.argmax(np.bincount(nhan.ravel())[1:]))
        giu = cv2.dilate((nhan == c).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
        m = m * cv2.GaussianBlur(giu, (0, 0), 8)
    m = cv2.GaussianBlur(m, (0, 0), 6)
    if mask_cu is not None:
        m = 0.6 * m + 0.4 * mask_cu  # mượt theo thời gian, tránh viền nháy
    m3 = m[..., None]
    f = bgr.astype(np.float32)
    # người: sáng + nâng vùng tối + hơi trắng
    nguoi = np.clip(f * SANG + NANG_TOI * (1 - f / 255.0), 0, 255)
    # mịn da: lọc bilateral, chỉ áp vào vùng da (YCrCb) trong người
    ycc = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb)
    da = cv2.inRange(ycc, (40, 135, 85), (255, 180, 135)).astype(np.float32) / 255.0
    da = cv2.GaussianBlur(da, (0, 0), 5)[..., None] * m3
    min_ = cv2.bilateralFilter(nguoi.astype(np.uint8), 9, 40, 9).astype(np.float32)
    nguoi = nguoi * (1 - MIN * da) + min_ * (MIN * da)
    # nền: tối + nhạt màu
    xam = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None]
    nen = (xam + (f - xam) * NHAT_NEN) * TOI_NEN
    out = nguoi * m3 + nen * (1 - m3)
    return np.clip(out, 0, 255).astype(np.uint8), m

cap = cv2.VideoCapture(vao)
fps = cap.get(cv2.CAP_PROP_FPS); w = int(cap.get(3)); h = int(cap.get(4))
if khung is not None:
    cap.set(cv2.CAP_PROP_POS_MSEC, khung * 1000)
    ok, fr = cap.read()
    out, _ = xu_ly(fr, None)
    cv2.imwrite(anh, np.hstack([fr, out]))
    sys.exit(0)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
                      "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", ra], stdin=subprocess.PIPE)
mc = None; n = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    out, mc = xu_ly(fr, mc)
    p.stdin.write(out.tobytes()); n += 1
    if n % 300 == 0: print(n, flush=True)
p.stdin.close(); p.wait(); print("xong", n, "khung")
