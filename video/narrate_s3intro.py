import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]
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


SCRIPT = ("[calmly] Three knowledges. The third one is you. [pause] "
          "Before the universe, before time, there was one. [pause] "
          "The first knowledge: that Allah is. The second: what has been made known, the names, as given. The third... only exists because you do. [pause] "
          "[thoughtful] Everything you have ever held was borrowed. Only one thing never was. [pause] "
          "What existed before the universe? How do you describe what needed nothing? Why was anything made at all? Why were you made able to forget, and why did only one accept the Trust? Who sends the signal back, and who makes the test real? And where does it all end? [pause] "
          "Each one starts with a question. Each one ends with a verse. [pause] "
          "[reverently] Not what the universe is made of. What it was made for. [pause] "
          "[calmly] Start with the first. Before everything. Follow, so you don't miss it.")

al = tts(SCRIPT, "s3intro-raw")
json.dump(words(al), open(HERE / "audio/s3intro-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3intro-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3intro-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3intro-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3intro-words.json"))))
