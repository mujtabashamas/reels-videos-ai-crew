import subprocess, pathlib, json, math
HERE = pathlib.Path(__file__).parent
INS = json.load(open(HERE / "reel/src/chain1-ins.json")); SH = INS["sh"]; DUR = round(56.0 + SH, 3)
WS = lambda i: INS["words"][i][1]
rnd = lambda n: (math.sin(n * 127.1 + 311.7) * 43758.5453) % 1.0
A = HERE / "audio"; voice = A / "chain1-voice.mp3"; music = HERE / "music/music-4-alexgrohl-drone.mp3"
START = 0.0      # same bed and same settings as Reels 1 to 5
def sfx(name, expr, d):
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"aevalsrc='{expr}':d={d}:s=44100","-ac","2",str(A/f"chain1-sfx-{name}.wav")],check=True)
sfx("tick",  "sin(2*PI*1760*t)*exp(-60*t)*0.5", 0.25)
sfx("soft",  "sin(2*PI*1100*t)*exp(-30*t)*0.35", 0.3)
sfx("thud",  "(sin(2*PI*62*t)*0.9+sin(2*PI*93*t)*0.4)*exp(-7*t)", 1.2)
sfx("chime", "(sin(2*PI*880*t)+0.6*sin(2*PI*1318.5*t)+0.35*sin(2*PI*1760*t))*exp(-2.4*t)*0.28", 3.5)
sfx("coin",  "sin(2*PI*2100*t)*exp(-26*t)*0.3+sin(2*PI*3150*t)*exp(-34*t)*0.12", 0.3)
sfx("rise",  "sin(2*PI*(180*t+260*t*t))*0.35*exp(-1.6*t)*min(1,t*8)", 1.8)
old = [("tick", 4.0, 1.0), ("tick", 5.0, 1.0), ("tick", 6.8, 1.0), ("tick", 8.8, 1.0), ("tick", 11.2, 1.1),
       ("soft", 15.4, 0.9), ("soft", 15.8, 0.9), ("soft", 16.2, 0.9), ("soft", 16.7, 0.9), ("soft", 17.0, 0.9),
       ("thud", 32.7, 1.0), ("rise", 33.95, 1.0), ("chime", 40.7, 1.0), ("chime", 44.8, 0.9), ("chime", 48.4, 1.3)]
cues = [(n, (t + SH if t >= 12 else t), g) for n, t, g in old]
# the metal detector scene: a coin ping as the beam passes each coin, a stamp, a swell, a tick on "Logic."
for i in range(88):
    if rnd(i + 400) < 0.16:
        x = 540 + ((i % 11) - 5) * 84
        cues.append(("coin", (WS(0) + 0.1) + (x - 80) / 920 * ((WS(5) + 0.1) - (WS(0) + 0.1)), 0.7))
cues += [("thud", WS(7), 0.8), ("rise", WS(10), 0.6), ("tick", WS(26), 1.0)]
inputs = ["-i", str(voice), "-ss", str(START), "-i", str(music)]
for n, _, _ in cues: inputs += ["-i", str(A / f"chain1-sfx-{n}.wav")]
# music: normalise, then a hush on "Nothing ever has" (32.7 to 33.9) before the track's swell arrives
dip = "volume='if(between(t,%.2f,%.2f),0.35,1)':eval=frame" % (32.6 + SH, 33.9 + SH)
fc = [f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-25.5:TP=-3:LRA=7,{dip},afade=t=in:st=0:d=0.3,afade=t=out:st={DUR-5}:d=5[m]",
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v]","[v]asplit=2[v1][v2]",
      "[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d0]","[d0]volume='1+4.0*max(0,1-t/6)':eval=frame[d]"]
labels = []
for i, (n, t, g) in enumerate(cues):
    fc.append(f"[{i+2}:a]aresample=44100,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]"); labels.append(f"[s{i}]")
fc.append("[d][v2]" + "".join(labels) + f"amix=inputs={2+len(cues)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
out = A / "chain1-mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp", str(out), str(HERE/"reel/public/chain1-mix.wav")]); print("wrote", out.name)
