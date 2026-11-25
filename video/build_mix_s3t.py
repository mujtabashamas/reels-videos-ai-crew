import subprocess, pathlib, json, math
HERE = pathlib.Path(__file__).parent
AT = 104.85; SH = 6.6; DUR = 120.8 + SH
rnd = lambda n: (math.sin(n * 127.1 + 311.7) * 43758.5453) % 1.0
A = HERE / "audio"; voice = A / "s3t-voice-v.wav"
subprocess.run(["ffmpeg","-v","error","-y","-i",str(A/"s3t-voice.mp3"),"-filter_complex",f"[0:a]aresample=44100,atrim=0:{AT},asetpts=PTS-STARTPTS[a];[0:a]aresample=44100,atrim={AT},asetpts=PTS-STARTPTS[b];anullsrc=r=44100:cl=mono,atrim=0:{SH}[s];[a][s][b]concat=n=3:v=0:a=1",str(voice)],check=True); music = HERE / "music/music-4-alexgrohl-drone.mp3"
START = 0.0      # same bed and same settings as Reels 1 to 5
def sfx(name, expr, d):
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s3t-sfx-{name}.wav")],check=True)
sfx("tick",  "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25)
sfx("soft",  "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud",  "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("coin",  "sin(2*PI*2100*t)*exp(-26*t)*0.3+sin(2*PI*3150*t)*exp(-34*t)*0.12", 0.3)
sfx("rise",  "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
cues = [("soft", 0.4, 0.7), ("soft", 3.7, 0.5), ("soft", 5.2, 0.5), ("soft", 6.7, 0.5), ("soft", 8.7, 0.6), ("rise", 10.6, 0.5), ("chime", 11.4, 0.7), ("thud", 19.3, 0.7), ("chime", 19.7, 0.8),
        ("soft", 21.4, 0.6), ("soft", 22.0, 0.6), ("soft", 22.6, 0.6), ("soft", 24.0, 0.6), ("soft", 25.6, 0.6), ("soft", 31.2, 0.6), ("rise", 36.0, 0.5), ("chime", 40.8, 0.7),
        ("soft", 44.4, 0.6), ("soft", 48.2, 0.6), ("soft", 49.3, 0.6), ("soft", 50.7, 0.6), ("chime", 52.6, 0.9), ("thud", 53.0, 0.6), ("tick", 61.0, 0.5), ("tick", 63.2, 0.5),
        ("soft", 67.0, 0.6), ("soft", 67.8, 0.6), ("soft", 68.8, 0.6), ("chime", 71.4, 0.7), ("chime", 80.2, 0.7), ("chime", 90.0, 0.8), ("chime", 92.8, 0.8), ("chime", 96.1, 0.8), ("chime", 99.4, 0.9), ("rise", 102.3, 0.5),
        ("chime", 105.0, 0.7), ("chime", 106.0, 0.7), ("chime", 107.0, 0.7), ("chime", 108.0, 0.8), ("thud", 112.0, 0.6), ("chime", 115.6, 0.8)]
cues = [(n, (t + SH if t >= AT else t), g) for n, t, g in cues] + [("chime", AT + 0.35, 0.9), ("soft", AT + 2.6, 0.9), ("chime", AT + 3.2, 0.5)]
inputs = ["-i", str(voice), "-ss", str(START), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s3t-sfx-{n}.wav")]
# music: normalise, then a hush on "Nothing ever has" (32.7 to 33.9) before the track's swell arrives
dip = "volume=1"
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,{dip},afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]","[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]","[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s3t-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s3t-mix.wav")]); print("wrote", out.name)
