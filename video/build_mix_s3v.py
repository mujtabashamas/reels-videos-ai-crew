import subprocess, pathlib, math
HERE = pathlib.Path(__file__).parent
AT1, SH1, AT2, SH2 = 50.9, 6.6, 95.5, 7.0
DUR = AT2 + SH1 + SH2 + 0.3
A = HERE / "audio"
rt = lambda t: t if t < AT1 else t + SH1
# voice with the two silent card gaps
src = A / "s3v-voice.mp3"
def seg(a, b, name): subprocess.run(["ffmpeg","-v","error","-y","-i",str(src),"-ss",str(a),"-to",str(b),"-ar","44100","-ac","2",str(A/f"s3v-{name}.wav")],check=True)
seg(0, AT1, "p1"); seg(AT1, AT2, "p2")
def sil(d, name): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t",str(d),str(A/f"s3v-{name}.wav")],check=True)
sil(SH1, "g1"); sil(SH2 + 0.3, "g2")
(A / "s3v-list.txt").write_text("".join(f"file 's3v-{n}.wav'\n" for n in ["p1", "g1", "p2", "g2"]))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(A/"s3v-list.txt"),"-c","copy",str(A/"s3v-voice-v.wav")],check=True)
music = HERE / "music/music-4-alexgrohl-drone.mp3"
def sfx(name, expr, d): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s3v-sfx-{name}.wav")],check=True)
sfx("tick", "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25); sfx("soft", "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud", "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2); sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise", "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
story = [("soft", 0.4, .6), ("chime", 2.9, .7), ("soft", 4.6, .5), ("thud", 9.8, .6), ("thud", 10.2, .55), ("thud", 10.6, .5), ("soft", 13.6, .6), ("soft", 15.2, .6), ("soft", 17.0, .6), ("chime", 21.6, .6), ("soft", 23.5, .5),
         ("tick", 26.7, .5), ("soft", 30.4, .6), ("rise", 34.0, .5), ("tick", 38.6, .5), ("rise", 42.0, .5), ("chime", 44.4, .7), ("soft", 47.6, .6), ("chime", 49.7, .8),
         ("chime", 52.4, .7), ("chime", 55.2, .7), ("chime", 57.1, .7), ("chime", 58.1, .7), ("chime", 59.1, .7), ("chime", 60.1, .7), ("soft", 62.0, .6), ("soft", 63.7, .6), ("chime", 64.9, .8),
         ("soft", 69.6, .5), ("tick", 72.8, .5), ("chime", 75.1, .7), ("soft", 80.5, .6), ("soft", 81.3, .6), ("soft", 82.2, .6), ("rise", 84.6, .5), ("chime", 85.4, .8), ("chime", 89.7, .8), ("rise", 93.4, .5), ("chime", 94.3, .8)]
cues = [(n, rt(t), g) for n, t, g in story] + [("chime", AT1 + 0.35, .9), ("soft", AT1 + 2.6, .9), ("chime", AT1 + 3.2, .5), ("chime", AT2 + SH1 + 0.35, .9), ("soft", AT2 + SH1 + 2.8, .9), ("chime", AT2 + SH1 + 3.4, .5)]
inputs = ["-i", str(A / "s3v-voice-v.wav"), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s3v-sfx-{n}.wav")]
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]", "[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]", "[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s3v-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s3v-mix.wav")]); print("wrote", out.name, round(DUR, 1))
