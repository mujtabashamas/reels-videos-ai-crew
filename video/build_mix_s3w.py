import subprocess, pathlib
HERE = pathlib.Path(__file__).parent
AT1, SH1, AT2, SH2, AT3, SH3 = 44.7, 6.6, 88.9, 6.0, 154.5, 7.0
DUR = AT3 + SH1 + SH2 + SH3 + 0.3
A = HERE / "audio"
rt = lambda t: t if t < AT1 else (t + SH1 if t < AT2 else t + SH1 + SH2)
src = A / "s3w-voice.mp3"
def seg(a, b, name): subprocess.run(["ffmpeg","-v","error","-y","-i",str(src),"-ss",str(a),"-to",str(b),"-ar","44100","-ac","2",str(A/f"s3w-{name}.wav")],check=True)
seg(0, AT1, "p1"); seg(AT1, AT2, "p2"); seg(AT2, AT3, "p3")
def sil(d, name): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t",str(d),str(A/f"s3w-{name}.wav")],check=True)
sil(SH1, "g1"); sil(SH2, "g2"); sil(SH3 + 0.3, "g3")
(A / "s3w-list.txt").write_text("".join(f"file 's3w-{n}.wav'\n" for n in ["p1", "g1", "p2", "g2", "p3", "g3"]))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(A/"s3w-list.txt"),"-c","copy",str(A/"s3w-voice-v.wav")],check=True)
music = HERE / "music/music-4-alexgrohl-drone.mp3"
def sfx(name, expr, d): subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"s3w-sfx-{name}.wav")],check=True)
sfx("tick", "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25); sfx("soft", "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud", "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2); sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("rise", "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
story = [("soft", 0.4, .5), ("thud", 1.7, .6), ("thud", 2.1, .55), ("thud", 2.5, .5), ("soft", 5.6, .6), ("soft", 7.2, .6), ("soft", 9.0, .6), ("chime", 12.9, .6), ("tick", 13.8, .5), ("soft", 17.0, .5),
         ("tick", 21.4, .5), ("soft", 25.6, .6), ("rise", 28.0, .5), ("tick", 32.6, .5), ("rise", 36.2, .5), ("chime", 38.7, .7), ("soft", 41.8, .6), ("chime", 43.8, .8),
         ("chime", 46.3, .7), ("chime", 49.1, .7), ("chime", 50.8, .7), ("chime", 51.7, .7), ("chime", 52.6, .7), ("chime", 53.6, .7), ("soft", 55.4, .6), ("soft", 57.1, .6), ("chime", 58.4, .8),
         ("soft", 62.8, .5), ("tick", 66.1, .5), ("chime", 68.3, .7), ("soft", 73.6, .6), ("soft", 74.6, .6), ("soft", 75.4, .6), ("rise", 76.6, .5), ("chime", 78.4, .8),
         ("soft", 81.8, .6), ("chime", 82.4, .6), ("tick", 83.8, .4), ("tick", 85.0, .4), ("tick", 86.2, .4), ("tick", 87.4, .4),
         ("soft", 92.3, .5), ("chime", 96.4, .7), ("rise", 99.0, .5), ("tick", 102.8, .5), ("soft", 106.4, .6), ("soft", 108.0, .6), ("soft", 109.6, .6), ("thud", 112.4, .6), ("tick", 114.4, .5), ("tick", 116.0, .5), ("tick", 117.6, .5),
         ("soft", 123.3, .5), ("soft", 124.2, .5), ("soft", 125.3, .5), ("chime", 127.4, .7), ("rise", 130.6, .5), ("chime", 136.6, .8),
         ("soft", 138.7, .6), ("soft", 141.2, .6), ("chime", 143.6, .8), ("rise", 145.8, .5), ("chime", 149.0, .8), ("rise", 152.2, .5), ("chime", 153.6, .8)]
cues = [(n, rt(t), g) for n, t, g in story] + [("chime", AT1 + 0.35, .9), ("soft", AT1 + 2.6, .9), ("chime", AT1 + 3.2, .5), ("chime", AT2 + SH1 + 0.35, .9), ("soft", AT2 + SH1 + 2.4, .9), ("chime", AT3 + SH1 + SH2 + 0.35, .9), ("soft", AT3 + SH1 + SH2 + 2.8, .9), ("chime", AT3 + SH1 + SH2 + 3.4, .5)]
inputs = ["-i", str(A / "s3w-voice-v.wav"), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"s3w-sfx-{n}.wav")]
fc = [f"[1:a]aloop=loop=-1:size=2e9,atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]", "[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]", "[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "s3w-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/s3w-mix.wav")]); print("wrote", out.name, round(DUR, 1))
