# Tách giọng nói khỏi tiếng bên ngoài (ồn phố, gió, đám đông) bằng RNNoise. Sạch hơn nữa: chạy Demucs
# (python -m demucs --two-stems=vocals -n htdemucs) trước, lấy vocals.wav đổi về 48 kHz rồi mới đưa vào đây.
# — mô hình tích hợp sẵn trong gói pyrnnoise,
# chạy trên máy, không cần tải thêm.  pip install pyrnnoise soundfile jinja2
#   python scripts/am-thanh/tach-giong.py <vao.wav> <ra.wav> [so-luot=1]
# Vào: WAV 48 kHz (mono hoặc stereo). Ra: WAV 48 kHz mono chỉ còn giọng. 2 lượt sạch hơn nhưng dễ méo giọng hơn.
import sys, numpy as np, soundfile as sf
from pyrnnoise import RNNoise

x, sr = sf.read(sys.argv[1], dtype="int16")
if x.ndim == 2:
    x = x.mean(1).astype(np.int16)
if sr != 48000:
    sys.exit("Cần WAV 48 kHz (ffmpeg -ar 48000)")
for _ in range(int(sys.argv[3]) if len(sys.argv) > 3 else 1):
    d = RNNoise(sr)
    y = np.concatenate([fr for _, fr in d.denoise_chunk(x[None, :], partial=True)], axis=1)[0]
    x = np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)].astype(np.int16)
sf.write(sys.argv[2], x, sr)
print("Xong:", sys.argv[2])
