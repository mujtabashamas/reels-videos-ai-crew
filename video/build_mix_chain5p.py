import subprocess, pathlib, numpy as np
HERE = pathlib.Path(__file__).parent
SH = 5.0; AS = 47.22; D = 12.33; AT = 59.9 + D; DUR = 81.0 + D + SH; CLIMAX = 75.6 + D + SH   # "you asked": the bloom
A = HERE / "audio"; voice = A / "chain5p-voice-v.wav"
subprocess.run(["ffmpeg","-v","error","-y","-i",str(A/"chain5p-voice2.wav"),"-filter_complex",f"[0:a]aresample=44100,atrim=0:{AT},asetpts=PTS-STARTPTS[a];[0:a]aresample=44100,atrim={AT},asetpts=PTS-STARTPTS[b];anullsrc=r=44100:cl=mono,atrim=0:{SH}[s];[a][s][b]concat=n=3:v=0:a=1",str(voice)],check=True)
music = HERE / "music/luminary-epic-trailer.mp3"
raw = subprocess.run(["ffmpeg","-v","error","-i",str(music),"-ac","1","-ar","11025","-f","s16le","-"],capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.int16).astype(np.float32)/32768; sr = 11025; hop = sr // 4
win = [(i/sr, float(np.sqrt(np.mean(a[i:i+hop]**2)))) for i in range(135*sr, 158*sr, hop)]
peak = max(win, key=lambda w: w[1])[0]; offset = round(peak - CLIMAX, 2)
print("track peak at", peak, "-> start the track at", offset)
def sfx(name, expr, d):
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"chain5p-sfx-{name}.wav")],check=True)
sfx("soft",  "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud",  "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise",  "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
cues = [("thud", 0.8, 0.55), ("thud", 1.5, 0.55), ("thud", 2.1, 0.55), ("chime", 4.2, 0.7), ("chime", 5.4, 0.7), ("rise", 6.2, 0.5), ("soft", 6.6, 0.8), ("rise", 8.0, 0.5), ("soft", 11.4, 0.7),
        ("soft", 13.3, 0.7), ("thud", 15.5, 0.7), ("rise", 16.8, 0.5), ("chime", 17.4, 0.8), ("rise", 18.9, 0.6), ("thud", 21.9, 0.8), ("soft", 22.5, 0.7), ("rise", 24.2, 0.5), ("thud", 27.6, 0.8),
        ("rise", 28.6, 0.5), ("chime", 30.4, 0.8), ("rise", 32.6, 0.6), ("chime", 33.6, 0.8), ("thud", 35.4, 0.9), ("rise", 38.2, 0.5), ("thud", 38.9, 0.8), ("soft", 42.2, 0.7), ("chime", 46.1, 0.8),
        ("thud", 47.5, 0.8), ("rise", 49.0, 0.5), ("soft", 52.8, 0.7), ("chime", 54.4, 0.7), ("soft", 56.4, 0.7), ("thud", 58.0, 0.7), ("chime", 59.0, 0.6),
        ("soft", 60.5, 0.7), ("soft", 62.9, 0.7), ("soft", 63.8, 0.7), ("chime", 64.7, 0.9), ("rise", 65.5, 0.5), ("soft", 66.4, 0.7), ("soft", 67.4, 0.7), ("soft", 68.4, 0.7),
        ("thud", 68.9, 0.6), ("soft", 70.7, 0.8), ("chime", 71.2, 0.7), ("thud", 72.6, 0.6), ("rise", 74.4, 0.6), ("chime", 75.6, 1.0)]
STORM = [('rise', AS + 0.1, 0.6), ('thud', AS + 0.9, 0.9), ('soft', AS + 1.5, 0.7), ('soft', AS + 2.6, 0.7), ('thud', AS + 4.0, 0.7), ('soft', AS + 5.0, 0.8), ('chime', AS + 6.8, 0.8), ('rise', AS + 7.5, 0.5), ('soft', AS + 9.8, 0.7), ('chime', AS + 10.8, 0.8)]
cues = [(n, (t + D if t >= AS else t), g) for n, t, g in cues] + STORM
cues = [(n, (t + SH if t >= AT else t), g) for n, t, g in cues] + [("chime", AT + 0.35, 0.9), ("soft", AT + 1.7, 0.8)]
inputs = ["-i", str(voice), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"chain5p-sfx-{n}.wav")]
env = f"volume='0.56 + 0.10*min(1,max(0,(t-14)/6)) + 0.10*min(1,max(0,(t-30)/6)) + 0.10*min(1,max(0,(t-50)/5)) + 0.18*min(1,max(0,(t-{74+D})/5))':eval=frame"
fc = [f"[1:a]atrim={offset}:{offset+DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-17:TP=-1.5:LRA=9,{env},afade=t=in:st=0:d=1.5,afade=t=out:st={DUR-3.0}:d=3.0[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]","[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.05:ratio=2.6:attack=80:release=900[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,atrim=0:{DUR}")
out = A / "chain5p-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/chain5p-mix.wav")]); print("wrote", out.name)
