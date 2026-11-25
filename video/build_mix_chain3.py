import subprocess, pathlib, json, math
HERE = pathlib.Path(__file__).parent
SH = 3.6; AT = 69.05; DUR = 77.0 + SH
rnd = lambda n: (math.sin(n * 127.1 + 311.7) * 43758.5453) % 1.0
A = HERE / "audio"; voice = A / "chain3-voice-v.wav"
subprocess.run(["ffmpeg","-v","error","-y","-i",str(A/"chain3-voice.mp3"),"-filter_complex","[0:a]aresample=44100,atrim=0:69.05,asetpts=PTS-STARTPTS[a];[0:a]aresample=44100,atrim=69.05,asetpts=PTS-STARTPTS[b];anullsrc=r=44100:cl=mono,atrim=0:3.6[s];[a][s][b]concat=n=3:v=0:a=1",str(voice)],check=True); music = HERE / "music/music-4-alexgrohl-drone.mp3"
START = 0.0      # same bed and same settings as Reels 1 to 5
def sfx(name, expr, d):
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"chain3-sfx-{name}.wav")],check=True)
sfx("tick",  "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25)
sfx("soft",  "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud",  "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("coin",  "sin(2*PI*2100*t)*exp(-26*t)*0.3+sin(2*PI*3150*t)*exp(-34*t)*0.12", 0.3)
sfx("rise",  "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
cues = [("rise", 1.5, 0.7), ("tick", 2.2, 1.0), ("chime", 3.4, 0.8), ("soft", 4.9, 0.8), ("rise", 9.0, 0.6), ("thud", 9.7, 0.9),
        ("soft", 13.7, 0.8), ("soft", 16.7, 0.8), ("rise", 18.6, 0.6), ("thud", 19.9, 0.9), ("tick", 23.2, 1.0), ("rise", 25.0, 0.5), ("soft", 27.7, 1.0),
        ("tick", 31.3, 1.0), ("chime", 34.0, 0.7), ("chime", 37.2, 0.9), ("rise", 39.6, 0.5), ("soft", 42.2, 0.8), ("tick", 43.7, 1.0), ("chime", 47.6, 0.7),
        ("thud", 53.0, 0.6), ("thud", 57.0, 0.6), ("thud", 60.6, 0.6), ("rise", 66.6, 0.6), ("chime", 69.5, 0.8), ("chime", 70.7, 1.0), ("chime", 72.9, 1.2)]
cues += [("tick", 32.4 + 0.14 * i, 0.5) for i in range(14)]
cues = [(n, (t + SH if t >= AT else t), g) for n, t, g in cues] + [("chime", AT + 0.35, 0.9)]
inputs = ["-i", str(voice), "-ss", str(START), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"chain3-sfx-{n}.wav")]
# music: normalise, then a hush on "Nothing ever has" (32.7 to 33.9) before the track's swell arrives
dip = "volume=1"
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,{dip},afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]","[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]","[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "chain3-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/chain3-mix.wav")]); print("wrote", out.name)
