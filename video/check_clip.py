#!/usr/bin/env python3
"""Check a generated clip: sudden jumps inside it, and where the brightest point sits at start/end.
Usage: python3 check_clip.py clip.mp4 [previous_clip_end_frame.png]"""
import subprocess, sys, numpy as np
f = sys.argv[1]; fps = 24
raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"fps={fps},scale=108:192,format=gray","-f","rawvideo","-"],capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(float)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)); t = (np.arange(len(d)) + 1) / fps
thr = max(d.mean() + 3 * d.std(), 3.0)
pk = [(round(float(t[i]), 2), round(float(d[i]), 1)) for i in range(1, len(d) - 1) if d[i] > thr and d[i] >= d[i-1] and d[i] >= d[i+1]]
def cen(img):
    ys, xs = np.where(img >= np.percentile(img, 99)); return round(float(ys.mean()) / 192 * 100), round(float(xs.mean()) / 108 * 100)
print(f"{f}: {len(fr)/fps:.1f}s | typical frame-to-frame change {d.mean():.2f} | sudden jumps: {pk if pk else 'none'}")
print(f"  bright point (y%,x%) start {cen(fr[0])} -> end {cen(fr[-1])}")
if len(sys.argv) > 2:
    raw2 = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[2],"-vf","scale=108:192,format=gray","-f","rawvideo","-"],capture_output=True).stdout
    prev = np.frombuffer(raw2, np.uint8).reshape(192, 108).astype(float)
    diff = np.abs(fr[0] - prev).mean()
    print(f"  first frame vs previous shot's last frame: difference {diff:.1f} (below about 4 = seamless), bright point {cen(prev)} vs {cen(fr[0])}")
verdict = "PASS" if not pk and (len(sys.argv) < 3 or diff < 6) else "CHECK"
print("  verdict:", verdict)
