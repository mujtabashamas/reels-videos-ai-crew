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


SCRIPT = ("[calmly] The second knowledge. At the smallest level, reality is not made of things. It is made of possibilities. [pause] "
          "Until it is measured, a particle is every place it could be. Physicists still argue about what measured even means. [pause] "
          "[thoughtful] Not proof. A direction. Before reality becomes one thing, it is a complete map of everything it could be. [pause] "
          "Where does a map like that come from? [pause] "
          "Imagine something that needs nothing. Nothing outside it. Nothing to hide anything from it. So its knowing has no gaps. [pause] "
          "And what does a complete knowing hold? [pause] "
          "First, everything it is. Words we did not invent. The Ever-Living. The All-Knowing. The Knower of the unseen and the witnessed. The Entirely Merciful. The Sovereign. We receive them as they were given. [pause] "
          "Second, everything it could ever bring about. The Creator. The Inventor. The Fashioner. A name that says Creator already holds what will be made. [pause] "
          "Not before in time. Before in order. First the plan. Then the thing. [pause] "
          "That is the second knowledge. What has been made known. The names, and the plan. [pause] "
          "And the universe carries the writing. The gravitational constant. The strong nuclear force. The electromagnetic coupling. The cosmological constant, tuned to one part in ten to the power of one hundred and twenty. Change any of them by a fraction and no stars form. No carbon exists. A setting that exact looks like a decision. Not randomness. Architecture. [pause] "
          "[reverently] Now listen to what was revealed fourteen centuries ago. [pause] The names. [pause] "
          "And a pen, writing it all down. [pause] "
          "Written before it was built. The same conclusion, reached from the other direction. And the text tells you what to do with it. Read the signs.")

al = tts(SCRIPT, "s3y-raw")
json.dump(words(al), open(HERE / "audio/s3y-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3y-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3y-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3y-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3y-words.json"))))
