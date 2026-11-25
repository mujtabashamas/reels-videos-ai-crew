import subprocess, sys, pathlib
HERE = pathlib.Path(__file__).parent; DUR = 45.8
voice = HERE / "audio/reel3-voice-v4.mp3"
for tag, music in (("m4f", "music/music-4-alexgrohl-drone.mp3"),):
    out = HERE / f"audio/reel3-mix-{tag}.wav"
    fc = (f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-27:TP=-3:LRA=7,"
          f"afade=t=in:st=0:d=2.5,afade=t=out:st={DUR-5}:d=5[m];"
          f"[0:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={DUR},atrim=0:{DUR}[v];[v]asplit=2[v1][v2];"
          f"[m][v1]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[d];"
          f"[d][v2]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{DUR}")
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(voice),"-i",str(HERE/music),"-filter_complex",fc,"-t",str(DUR),"-ar","44100",str(out)],check=True)
    (HERE / "reel/public").mkdir(exist_ok=True); subprocess.run(["cp",str(out),str(HERE/"reel/public"/out.name)])
    print("wrote", out.name)
