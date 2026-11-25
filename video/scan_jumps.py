#!/usr/bin/env python3
"""Scan a finished video for sudden picture changes. Usage: python3 scan_jumps.py video.mp4 [planned_cut_seconds ...]
Lists spikes in frame-to-frame change; compare them with your planned cuts and text changes."""
import subprocess, sys, numpy as np
f = sys.argv[1]; planned = [float(x) for x in sys.argv[2:]]; fps = 15
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"fps={fps},scale=108:192,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(float)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)); up = np.abs(np.diff(fr[:, :90, :], axis=0)).mean(axis=(1, 2))
t = (np.arange(len(d)) + 1) / fps; thr = d.mean() + 2.5 * d.std()
print(f"mean change {d.mean():.2f}, spike threshold {thr:.2f} (reel 1 final: biggest spike 5.6, all at planned dips)")
for i in range(1, len(d) - 1):
    if d[i] > thr and d[i] >= d[i - 1] and d[i] >= d[i + 1]:
        tag = "planned" if any(abs(t[i] - p) < 0.5 for p in planned) else "UNPLANNED"
        print(f"t={t[i]:5.1f}s change {d[i]:5.1f} (picture {up[i]:5.1f}) {tag}")
