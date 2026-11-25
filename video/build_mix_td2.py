import json, pathlib, subprocess, numpy as np, wave
HERE = pathlib.Path(__file__).parent
tl = json.load(open(HERE / "td2/timeline.json")); cues = json.load(open(HERE / "td2/cues.json"))
TOTAL = tl["total"] + 4.2; sr = 44100
sfx = np.zeros(int(TOTAL * sr) + sr, dtype=np.float32); rng = np.random.default_rng(5)
def put(t0, w):
    i = int(t0 * sr); w = w[: max(0, len(sfx) - i)]; sfx[i:i + len(w)] += w
def whistle(t0):
    n = int(0.6 * sr); x = np.arange(n) / sr; f = 2900 + 140 * np.sin(2 * np.pi * 32 * x); ph = 2 * np.pi * np.cumsum(f) / sr
    env = np.minimum(1, x / 0.03) * np.minimum(1, (0.6 - x) / 0.12); w = (np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.1 + rng.standard_normal(n) * 0.04) * env * 0.38; put(t0, w.astype(np.float32))
def beep(t0):
    n = int(0.15 * sr); x = np.arange(n) / sr; env = np.minimum(1, x / 0.005) * np.minimum(1, (0.15 - x) / 0.03); w = (np.sign(np.sin(2 * np.pi * 1500 * x)) * 0.18 + np.sin(2 * np.pi * 1500 * x) * 0.2) * env; put(t0, w.astype(np.float32))
def stamp(t0):
    n = int(0.4 * sr); x = np.arange(n) / sr; w = (np.sin(2 * np.pi * 85 * x) * np.exp(-x * 12) * 0.9 + rng.standard_normal(n) * np.exp(-x * 40) * 0.4); put(t0, w.astype(np.float32))
def pop(t0):
    n = int(0.05 * sr); x = np.arange(n) / sr; put(t0, (np.sin(2 * np.pi * 1900 * x) * np.exp(-x * 80) * 0.22).astype(np.float32))
def ding(t0, f=1320):
    n = int(0.5 * sr); x = np.arange(n) / sr; put(t0, (np.sin(2 * np.pi * f * x) * np.exp(-x * 7) * 0.35).astype(np.float32))
for t0 in cues["whistles"]: whistle(t0)
for t0 in cues["beeps"]: beep(t0)
for t0 in cues["stamp"]: stamp(t0)
for t0 in cues["scroutpops"]: pop(t0)
for i, t0 in enumerate(cues["dings"]): ding(t0, 880 if i == 0 else 1320)
for a, b in cues["typing"]:
    t = a
    while t < b:
        n = int(0.012 * sr); put(t, (rng.standard_normal(n) * np.hanning(n)).astype(np.float32) * 0.5); t += 0.07 + rng.random() * 0.05
w = wave.open(str(HERE / "audio/td2/sfx.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(sfx, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
out = HERE / "audio/td2-mix.wav"
fc = (f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={TOTAL},atrim=0:{TOTAL}[d];"
      f"[1:a]atrim=0:{TOTAL},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-30:TP=-4:LRA=7,afade=t=in:st=0:d=1.5,afade=t=out:st={TOTAL-3}:d=3[m];"
      f"[2:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.6,atrim=0:{TOTAL}[s];"
      f"[d]asplit=2[d1][d2];[m][d1]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500[md];"
      f"[md][d2][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{TOTAL}")
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/td2/dialogue.wav"),"-i",str(HERE/"music/music-4-alexgrohl-drone.mp3"),"-i",str(HERE/"audio/td2/sfx.wav"),"-filter_complex",fc,"-t",str(TOTAL),str(out)],check=True)
for a, b in [(out, "reel/public/td2-mix.wav"), (HERE / "td2/timeline.json", "reel/src/td2-timeline.json"), (HERE / "td2/cues.json", "reel/src/td2-cues.json")]: subprocess.run(["cp", str(a), str(HERE / b)])
print("mix", round(TOTAL, 1), "s")
