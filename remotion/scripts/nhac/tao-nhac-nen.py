# Tự tổng hợp nhạc nền lo-fi ấm (không bản quyền bên thứ ba).
#   python scripts/nhac/tao-nhac-nen.py <out.wav> <giay> [bpm]
import sys, wave, numpy as np
out, dur = sys.argv[1], float(sys.argv[2]); bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 84
SR = 48000; N = int(SR * (dur + 2)); L = np.zeros(N); R = np.zeros(N)
beat = 60 / bpm; bar = beat * 4
rng = np.random.default_rng(7)
def note(f, t0, d, amp, pan=0.0, bright=1.0):
    i0 = int(t0 * SR); n = int(d * SR)
    if i0 >= N: return
    n = min(n, N - i0); t = np.arange(n) / SR
    env = (1 - np.exp(-t / 0.008)) * np.exp(-t / (d * 0.45))
    trem = 1 + 0.06 * np.sin(2 * np.pi * 4.5 * t)
    s = (np.sin(2*np.pi*f*t) + 0.35*bright*np.sin(2*np.pi*2*f*t)*np.exp(-t/0.25) + 0.12*bright*np.sin(2*np.pi*3*f*t)*np.exp(-t/0.12))
    s *= env * trem * amp
    L[i0:i0+n] += s * (1 - pan) ; R[i0:i0+n] += s * (1 + pan)
m = lambda k: 440 * 2 ** ((k - 69) / 12)
# Cmaj9 - Am9 - Fmaj9 - G6 (ấm, tích cực)
chords = [[48, 55, 59, 62, 64], [45, 52, 55, 59, 60], [41, 48, 52, 55, 57], [43, 50, 54, 57, 59]]
chords[3] = [43, 50, 55, 59, 64]
t = 0.0; k = 0
while t < dur + 1:
    c = chords[k % 4]
    note(m(c[0] - 12), t, bar, 0.22, 0, 0.2)                 # bass
    note(m(c[0] - 12), t + beat * 2.5, beat * 1.5, 0.12, 0, 0.2)
    for j, p in enumerate(c[1:]):                            # hợp âm rải nhẹ
        note(m(p), t + j * 0.035, bar * 0.95, 0.07, (j - 1.5) * 0.25)
    for b in [1, 3]:                                         # nốt nhấn giai điệu
        p = c[1 + (k + b) % 4] + 12
        note(m(p), t + b * beat + beat * 0.5, beat * 1.2, 0.045, 0.3)
    t += bar; k += 1
# trống nhẹ: kick + hat có swing
for i in range(int((dur + 1) / beat)):
    t0 = i * beat; i0 = int(t0 * SR)
    if i % 2 == 0:
        n = int(0.25 * SR); tt = np.arange(n) / SR
        f = 55 + 70 * np.exp(-tt / 0.03); k = 0.35 * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt / 0.09)
        e = min(N, i0 + n); L[i0:e] += k[:e-i0]; R[i0:e] += k[:e-i0]
    for h in [0, 0.58]:
        j0 = int((t0 + h * beat) * SR); n = int(0.05 * SR)
        if j0 + n >= N: continue
        nz = rng.standard_normal(n); nz = np.diff(nz, prepend=0) * np.exp(-np.arange(n) / SR / 0.012) * 0.03
        L[j0:j0+n] += nz * 0.8; R[j0:j0+n] += nz
    if i % 4 == 2:  # snare mềm
        n = int(0.18 * SR); nz = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / 0.05) * 0.07
        e = min(N, i0 + n); L[i0:e] += nz[:e-i0]; R[i0:e] += nz[:e-i0]
# lọc thấp nhẹ cho ấm + fade
from numpy.fft import rfft, irfft
for ch in (L, R):
    F = rfft(ch); fr = np.fft.rfftfreq(len(ch), 1 / SR); F *= 1 / np.sqrt(1 + (fr / 6000) ** 4); ch[:] = irfft(F, len(ch))
n = int(dur * SR); x = np.stack([L[:n], R[:n]], 1)
fi, fo = int(1.0 * SR), int(2.5 * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[-fo:] *= np.linspace(1, 0, fo)[:, None]
x = x / np.max(np.abs(x)) * 0.8
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print("xong", out)
