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


SCRIPT = ("[calmly] You live in a universe of forgetfulness. [pause] And you are the one who remembers. [pause] "
          "You are the only being who chose the burden of freedom. [pause] "
          "Who fell... and rose again. [pause] "
          "Who forgot... and then remembered. [pause] "
          "Who was given the choice between truth and illusion, and in your finest moments, chose truth. [pause] "
          "[thoughtful] And the falling was never the problem. [pause] "
          "[reverently] The Prophet, peace be upon him, said: By the One in whose hand is my soul, if you did not sin, "
          "Allah would replace you with a people who would sin, and seek forgiveness from Allah, and Allah would forgive them. [pause] "
          "[calmly] The one who never falls... can never rise. [pause] "
          "So you are not the most perfect being. [pause] "
          "[reverently] You are the most becoming being. [pause] And that is your glory.")

al = tts(SCRIPT, "reel5-v1-raw")
json.dump(words(al), open(HERE / "audio/reel5-v1-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/reel5-v1-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/reel5-voice-v1.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/reel5-voice-v1.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/reel5-v1-words.json"))))
