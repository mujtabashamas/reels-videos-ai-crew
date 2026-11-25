import subprocess, pathlib, re
HERE = pathlib.Path(__file__).parent
ATS = [103.05, 105.9, 115.05]; SHS = [6.0, 6.0, 7.5]
DUR = ATS[-1] + sum(SHS) + 0.3
SEGS = [[0, 8.4, 0, 7.9], [8.4, 12.9, 13.6, 17.0], [12.9, 16.8, 21.3, 24.9], [16.8, 19.4, 25.2, 29.6], [19.4, 24.9, 30.0, 35.6], [24.9, 27.6, 35.6, 40.4], [27.6, 33.1, 40.4, 47.6], [33.1, 35.8, 53.8, 55.9], [35.8, 38.6, 55.9, 58.9], [38.6, 42.5, 59.0, 64.0], [42.5, 50.5, 64.1, 72.4], [50.5, 52.9, 75.2, 77.6], [52.9, 56.1, 77.5, 80.9], [56.1, 59.1, 82.6, 85.8], [59.1, 62.9, 85.8, 89.6], [62.9, 68.9, 92.0, 98.2], [68.9, 74.1, 98.1, 103.8], [74.1, 76.5, 117.0, 121.0], [76.5, 87.6, 121.0, 132.0], [87.6, 92.3, 132.0, 137.0], [92.3, 97.8, 147.0, 152.9], [97.8, 102.0, 152.9, 157.0], [102.0, 103.06, 157.0, 157.95], [103.06, 105.91, 161.4, 162.5], [105.91, 111.0, 171.6, 177.7], [111.0, 115.06, 177.6, 181.85]]
def old2new(to):
    for na, nb, oa, ob in SEGS:
        if oa <= to <= ob: return na + (to - oa) * (nb - na) / (ob - oa)
    return None
# the original cue list (old story times)
src = (HERE / "build_mix_s3x.py").read_text()
a = src.index("S = lambda"); b = src.index("cues = [(n, rt(t), g)")
ns = {}; exec(src[a:b], ns); story = ns["story"]
def rt(t): return t + sum(sh for at, sh in zip(ATS, SHS) if at <= t)
cues = []
for n, to, g in story:
    tn = old2new(to)
    if tn is not None: cues.append((n, rt(tn), g))
for i, at in enumerate(ATS):
    base = at + sum(SHS[:i]); cues += [("chime", base + 0.35, .9), ("soft", base + 2.5, .8)]
A = HERE / "audio"
src_v = A / "s3y-voice.mp3"
bounds = [0] + ATS + [None]
seq = []
for i in range(len(ATS) + 1):
    a_, b_ = bounds[i], bounds[i + 1]
    cmd = ["ffmpeg","-v","error","-y","-i",str(src_v),"-ss",str(a_)] + (["-to",str(b_)] if b_ else []) + ["-ar","44100","-ac","2",str(A/f"s3y-p{i}.wav")]
    subprocess.run(cmd, check=True); seq.append(f"p{i}")
    if i < len(ATS):
        subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t",str(SHS[i]),str(A/f"s3y-g{i}.wav")],check=True); seq.append(f"g{i}")
subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t","0.3",str(A/"s3y-gend.wav")],check=True); seq.append("gend")
(A / "s3y-list.txt").write_text("".join(f"file 's3y-{n}.wav'\n" for n in seq))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(A/"s3y-list.txt"),"-c","copy",str(A/"s3y-voice-v.wav")],check=True)
music = HERE / "music/music-4-alexgrohl-drone.mp3"
def sfx(name, expr, d): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s3y-sfx-{name}.wav")],check=True)
sfx("tick", "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25); sfx("soft", "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud", "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2); sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise", "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
inputs = ["-i", str(A / "s3y-voice-v.wav"), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s3y-sfx-{n}.wav")]
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]", "[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]", "[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s3y-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s3y-mix.wav")]); print("wrote", out.name, round(DUR, 1), "cues", len(cues))
