import subprocess, pathlib
HERE = pathlib.Path(__file__).parent; DUR = 56.0
A = HERE / "audio"; voice = A / "s2r1-voice.mp3"; music = HERE / "music/music-4-alexgrohl-drone.mp3"
def sfx(name, expr, d):
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s2r1-sfx-{name}.wav")],check=True)
sfx("tick",  "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25)
sfx("thud",  "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("ping",  "sin(2*PI*1200*t)*exp(-12*t)*0.25", 0.6)
cues = [("ping", 0.3, 0.9), ("tick", 11.5, 1.0), ("tick", 12.5, 1.0), ("tick", 13.4, 1.0), ("tick", 14.2, 1.0),
        ("ping", 22.0, 0.7), ("thud", 41.1, 1.0), ("chime", 46.9, 1.0), ("chime", 51.0, 1.3)]
inputs = ["-i", str(voice), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s2r1-sfx-{n}.wav")]
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-26:TP=-3:LRA=7,afade=t=in:st=0:d=2.5,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]","[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s2r1-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s2r1-mix.wav")]); print("wrote", out.name)
