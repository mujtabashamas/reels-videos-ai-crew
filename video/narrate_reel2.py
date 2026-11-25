import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]; SILENCE = 5.2   # the verse beat (Quran 28:88) is text only, no voice
PART_A = ("[calmly] You carry something the mountains refused. [pause] "
          "[thoughtful] What was offered? And why did we say yes? [pause] "
          "The heavens, the earth and the mountains obey by design. Then came an offer... a Trust. Not a command. A choice. [pause] "
          "[reverently] To carry it meant being answerable. They declined. Not out of defiance. Out of awe.")
PART_B = ("[reverently] But mankind undertook it. [pause] "
          "[thoughtful] Scholars gave many answers to what the Trust is. All of them come down to one thing... being answerable. [pause] "
          "[calmly] So it was never a prize. It is a responsibility we took up before we understood it. A danger. And a privilege. [pause] "
          "[reverently] Only through being lost... do we learn the value of return.")
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}

def tts(text, name):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": env["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try: r = json.load(urllib.request.urlopen(req, timeout=240))
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
    (HERE / f"audio/{name}.mp3").write_bytes(base64.b64decode(r["audio_base64"])); return r["alignment"]

def words(al):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, cs, ce, inside = [], "", None, None, False
    for c, s, e in zip(ch, st, en):
        if c == "[": inside = True
        if inside:
            if c == "]": inside = False
            continue
        if c in " \n":
            if cur: out.append([cur, cs, ce]); cur = ""
            continue
        if not cur: cs = s
        cur += c; ce = e
    if cur: out.append([cur, cs, ce])
    return out

alA = tts(PART_A, "reel2-v4-partA"); alB = tts(PART_B, "reel2-v4-partB")
wa, wb = words(alA), words(alB)
durA = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/reel2-v4-partA.mp3")],capture_output=True,text=True).stdout)
offB = durA + SILENCE
allw = wa + [[w, s + offB, e + offB] for w, s, e in wb]
json.dump(allw, open(HERE / "audio/reel2-v4-words.json", "w"))
# join: part A + silence + part B, then even out the levels
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/reel2-v4-partA.mp3"),"-f","lavfi","-t",str(SILENCE),"-i","anullsrc=r=44100:cl=mono",
  "-i",str(HERE/"audio/reel2-v4-partB.mp3"),"-filter_complex",
  "[0:a]aresample=44100,aformat=channel_layouts=mono[a];[1:a]aformat=channel_layouts=mono[s];[2:a]aresample=44100,aformat=channel_layouts=mono[b];[a][s][b]concat=n=3:v=0:a=1,"
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/reel2-voice-v4.mp3")],check=True)
print("part A", round(durA,1), "s | silence", SILENCE, "| part B starts at", round(offB,1), "| words", len(allw))
