import subprocess, pathlib
HERE = pathlib.Path(__file__).parent
ATS = [157.95, 161.45, 162.45, 171.6, 181.8]; SHS = [6.0, 6.0, 6.0, 8.0, 7.5]
DUR = ATS[4] + sum(SHS) + 0.3
A = HERE / "audio"
def rt(t): return t + sum(sh for at, sh in zip(ATS, SHS) if at <= t)
src = A / "s3x-voice.mp3"
bounds = [0] + ATS + [None]
names = []
for i in range(6):
    a, b = bounds[i], bounds[i + 1]
    n = f"p{i}"; names.append(n)
    cmd = ["ffmpeg","-v","error","-y","-i",str(src),"-ss",str(a)] + (["-to",str(b)] if b else []) + ["-ar","44100","-ac","2",str(A/f"s3x-{n}.wav")]
    subprocess.run(cmd, check=True)
seq = []
for i in range(6):
    seq.append(f"p{i}")
    if i < 5:
        subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t",str(SHS[i]),str(A/f"s3x-g{i}.wav")],check=True); seq.append(f"g{i}")
subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t","0.3",str(A/"s3x-gend.wav")],check=True); seq.append("gend")
(A / "s3x-list.txt").write_text("".join(f"file 's3x-{n}.wav'\n" for n in seq))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(A/"s3x-list.txt"),"-c","copy",str(A/"s3x-voice-v.wav")],check=True)
music = HERE / "music/music-4-alexgrohl-drone.mp3"
def sfx(name, expr, d): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s3x-sfx-{name}.wav")],check=True)
sfx("tick", "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25); sfx("soft", "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud", "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2); sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise", "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
S = lambda n, ts, g=.6: [(n, t, g) for t in ts]
story = (S("soft",[0.4,4.5,9.0,17.0,21.6,25.2,36.0,40.8,42.6,43.9,45.3,52.0,56.4,59.2,72.9,74.2,77.8,85.8,92.4,95.6,96.5,99.9,101.5,104.0,118.0,121.1,122.7,124.3,126.1,143.2,144.1,145.3,150.3,153.3,158.5,161.7,162.9,165.6,172.4,178.2])
 + S("tick",[1.8,11.0,31.4,134.4,136.0,137.4,168.4],.5) + S("rise",[14.2,28.0,39.0,89.7,109.4,147.3,174.0],.5)
 + S("chime",[6.4,19.4,32.6,48.0,54.4,64.2,65.5,66.6,69.4,71.1,75.4,82.6,83.5,84.6,94.2,98.5,114.0,128.3,148.9,151.5,157.3,174.8,180.4],.7) + S("thud",[132.2],.6))
cues = [(n, rt(t), g) for n, t, g in story]
for i, at in enumerate(ATS):
    base = at + sum(SHS[:i]); cues += [("chime", base + 0.35, .9), ("soft", base + 2.5, .8)]
inputs = ["-i", str(A / "s3x-voice-v.wav"), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s3x-sfx-{n}.wav")]
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]", "[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]", "[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s3x-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s3x-mix.wav")]); print("wrote", out.name, round(DUR, 1))
