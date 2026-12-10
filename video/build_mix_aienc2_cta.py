import subprocess, pathlib, json
HERE = pathlib.Path(__file__).parent; A = HERE / "audio"
beats = json.load(open(A / "aienc2-beats.json"))
voice = A / "aienc2-voice.mp3"
VD = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(voice)],capture_output=True,text=True).stdout)
DUR = round(VD + 1.6 + 4.0, 2)  # +4 s for the end card
music = HERE / "music/leberch-space-ambient.mp3"
def sfx(name, expr, d): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"aienc2-sfx-{name}.wav")],check=True)
sfx("soft", "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud", "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise", "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
# beat:   0 hook,1 news,2 locks,3 quantum,4 new locks,5 broken,6 AI ideas,7 break/fix,8 discoverer
cues = [("thud", 0.05, .9), ("soft", beats[1], .7), ("soft", beats[2], .7), ("rise", beats[3] - 0.4, .8), ("thud", beats[4], .8),
        ("chime", beats[5], .8), ("soft", beats[6], .7), ("rise", beats[7] - 0.4, .9)]
inputs = ["-i", str(voice), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"aienc2-sfx-{n}.wav")]
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-24:TP=-3:LRA=7,afade=t=in:st=0:d=0.4,afade=t=out:st={DUR-3}:d=3[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,adelay=300|300,apad=whole_dur={DUR},atrim=0:{DUR}[v]", "[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=5:attack=40:release=700[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    ms = int((t + 0.3) * 1000)
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={ms}|{ms}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "aienc2-mix-cta.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE / "reel/public/aienc2-mix-cta.wav")])
print("wrote", out.name, DUR)
