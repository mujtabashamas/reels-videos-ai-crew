import json, pathlib, subprocess, numpy as np, wave
HERE = pathlib.Path(__file__).parent
tl = json.load(open(HERE / "gc1/timeline.json")); cues = json.load(open(HERE / "gc1/cues.json"))
TOTAL = tl["total"] + 4.2; sr = 44100
# synthesized keyboard ticks during typing windows (tiny filtered noise bursts)
rng = np.random.default_rng(3); sfx = np.zeros(int(TOTAL * sr) + sr, dtype=np.float32)
for a, b in cues["typing"]:
    t = a
    while t < b:
        n = int(0.012 * sr); burst = (rng.standard_normal(n) * np.hanning(n)).astype(np.float32) * 0.5
        i = int(t * sr); sfx[i:i + n] += burst; t += 0.07 + rng.random() * 0.05
# little "ding" for the approval banner and the archive
def ding(t0, f=1320):
    n = int(0.5 * sr); x = np.arange(n) / sr; w = (np.sin(2 * np.pi * f * x) * np.exp(-x * 7) * 0.35).astype(np.float32); i = int(t0 * sr); sfx[i:i + n] += w
def drop(t0):
    n = int(0.28 * sr); x = np.arange(n) / sr; f = 900 - 1500 * x; w = (np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-x * 9) * 0.3).astype(np.float32); i = int(t0 * sr); sfx[i:i + n] += w
for t0 in cues["thuds"]: drop(t0)
for t0 in cues["ticks"]: ding(t0, 880)
for i, t0 in enumerate(cues["dings"]): ding(t0, 1320 if i < 2 else 1760)
w = wave.open(str(HERE / "audio/gc1/sfx.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(sfx, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
out = HERE / "audio/gc1-mix.wav"
fc = (f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={TOTAL},atrim=0:{TOTAL}[d];"
      f"[1:a]atrim=0:{TOTAL},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-30:TP=-4:LRA=7,afade=t=in:st=0:d=1.5,afade=t=out:st={TOTAL-3}:d=3[m];"
      f"[2:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.55,atrim=0:{TOTAL}[s];"
      f"[d]asplit=2[d1][d2];[m][d1]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500[md];"
      f"[md][d2][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{TOTAL}")
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/gc1/dialogue.wav"),"-i",str(HERE/"music/music-4-alexgrohl-drone.mp3"),"-i",str(HERE/"audio/gc1/sfx.wav"),"-filter_complex",fc,"-t",str(TOTAL),"-ar","44100",str(out)],check=True)
subprocess.run(["cp",str(out),str(HERE/"reel/public/gc1-mix.wav")]); subprocess.run(["cp",str(HERE/"gc1/timeline.json"),str(HERE/"reel/src/gc1-timeline.json")]); subprocess.run(["cp",str(HERE/"gc1/cues.json"),str(HERE/"reel/src/gc1-cues.json")])
print("mix", round(TOTAL, 1), "s")
