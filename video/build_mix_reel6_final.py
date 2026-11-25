import subprocess, pathlib, numpy as np
HERE = pathlib.Path(__file__).parent; DUR = 71.6; CLIMAX = 64.9   # "become": the bloom
voice = HERE / "audio/reel6-voice-v2.mp3"; music = HERE / "music/luminary-epic-trailer.mp3"
# find the track's loudest quarter-second between 135 s and 158 s, and slide the track so it lands on the bloom
raw = subprocess.run(["ffmpeg","-v","error","-i",str(music),"-ac","1","-ar","11025","-f","s16le","-"],capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.int16).astype(np.float32)/32768; sr = 11025; hop = sr // 4
win = [(i/sr, float(np.sqrt(np.mean(a[i:i+hop]**2)))) for i in range(135*sr, 158*sr, hop)]
peak = max(win, key=lambda w: w[1])[0]; offset = round(peak - CLIMAX, 2)
print("track peak at", peak, "s -> start the track at", offset, "s")
# music envelope (linear gain over the Reel): low and distant at the open, rising through the chapters, full for the ending, out with the end card
env = "volume='" + ("0.45 + 0.12*min(1,max(0,(t-17)/6)) + 0.13*min(1,max(0,(t-31)/6)) + 0.12*min(1,max(0,(t-46)/4)) + 0.18*min(1,max(0,(t-60)/2.5))") + "':eval=frame"
out = HERE / "audio/reel6-mix-epic.wav"
fc = (f"[1:a]atrim={offset}:{offset+DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-17:TP=-1.5:LRA=9,"
      f"{env},afade=t=in:st=0:d=1.5,afade=t=out:st={DUR-3.0}:d=3.0[m];"
      f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v];[v]asplit=2[v1][v2];"
      f"[m][v1]sidechaincompress=threshold=0.05:ratio=2.5:attack=80:release=900[d];"
      f"[d][v2]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,atrim=0:{DUR}")
subprocess.run(["ffmpeg","-v","error","-y","-i",str(voice),"-i",str(music),"-filter_complex",fc,"-t",str(DUR),"-ar","44100",str(out)],check=True)
subprocess.run(["cp",str(out),str(HERE/"reel/public/reel6-mix-m4f.wav")]); print("wrote", out.name, "(and replaced reel/public/reel6-mix-m4f.wav)")
