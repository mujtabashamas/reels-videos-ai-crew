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


SCRIPT = ("[calmly] The first knowledge gave us one fact. Allah is. And Allah needs nothing. [pause] "
          "Now try this. It's night. Someone knocks on your door. You know someone is there. But you don't know who. You don't know if they're kind. You don't even know their name. [pause] "
          "[thoughtful] That is exactly where the first knowledge stops. It tells you that. It never tells you what. [pause] "
          "So try to describe Allah. Everything you reach for, you reach for from what you have seen. And everything you have seen was made. Whatever you say, you would be measuring the Creator with something created. [pause] "
          "So if anything can be known about Allah, that knowing cannot climb up from us. It has to come down to us. [pause] "
          "[reverently] And it came. Not a theory. Not a guess. The names were told to us, in revelation. [pause] "
          "Look at the names. The Knower of the unseen and the witnessed. The Entirely Merciful. The Sovereign. The Creator. The Inventor. The Fashioner. [pause] "
          "We do not define these names. We do not decode them. We receive them as they were given. [pause] "
          "The Prophet, peace be upon him, said: Allah has ninety-nine names, one hundred minus one. Whoever knows them will enter Paradise. [pause] "
          "[thoughtful] Now notice what the names are. Each one points at something done. The Knower. The Creator. The Fashioner. A name that says Creator is a doorway to creation. [pause] "
          "That is why the second knowledge is not an ending. It is a doorway. [pause] "
          "[reverently] Our knowing did not climb up to the Creator. It was taught.")

al = tts(SCRIPT, "s3v-raw")
json.dump(words(al), open(HERE / "audio/s3v-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3v-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3v-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3v-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3v-words.json"))))
