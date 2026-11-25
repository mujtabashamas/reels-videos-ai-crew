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


SCRIPT = ("[calmly] The second knowledge. At the smallest level, reality is not made of things. It is made of possibilities. And nobody fully understands why. [pause] "
          "A particle is not here or there. Until it is measured, it is every place it could be. A cloud of possibilities. Physicists call it the wave function. And they still argue about what measured even means. [pause] "
          "[thoughtful] We are not saying physics proves anything. But look at the direction it points. Before reality becomes one thing, it is a complete map of everything it could be. [pause] "
          "Where does a complete map of possibilities come from? Follow it. [pause] "
          "Imagine something that needs nothing. Nothing outside it. Nothing to learn from. Nothing to hide anything from it. [pause] "
          "Does it know itself fully? It has to. What could stand in the way? There is nothing else. [pause] "
          "So its knowing has no gaps. And what does a complete knowing hold? [pause] "
          "First, everything it is. And we have words for that, words we did not invent. The Ever-Living. The All-Knowing. The Knower of the unseen and the witnessed. The Entirely Merciful. The Sovereign. We do not define them. We do not decode them. We receive them as they were given. [pause] "
          "Second, everything it could ever bring about. Look at the next three names. The Creator. The Inventor. The Fashioner. A name that says Creator already holds what will be made. Every possibility. Already there. [pause] "
          "Not before in time. Before in order. First the plan. Then the thing. [pause] "
          "That is the second knowledge. What has been made known. The names, and the plan. [pause] "
          "So nothing that exists was improvised. Whatever is built was known before it was built. And that is what the quantum level looks like: the plan of every possibility, before it becomes one. [pause] "
          "It is not only the smallest level. The settings of the whole universe carry the writing too. The gravitational constant. The strong nuclear force. The electromagnetic coupling. The cosmological constant, tuned to one part in ten to the power of one hundred and twenty. Change any of them by a fraction and no stars form. No carbon exists. No complexity emerges. [pause] "
          "Physicists call it the fine-tuning problem and argue about it endlessly: coincidence, calibration, or something we have not yet understood. But a setting that exact looks like a decision. Not randomness. Architecture. [pause] "
          "[reverently] Now listen to what was revealed fourteen centuries ago. [pause] The names. [pause] "
          "A register, where all things are counted. [pause] "
          "A pen. [pause] "
          "And a saying of the Prophet, peace be upon him: the first thing created was the pen, and it was told to write what is decreed about everything. [pause] "
          "Written before it was built. The same conclusion, reached from the other direction. [pause] "
          "And the text tells you what to do with it. Read the signs.")

al = tts(SCRIPT, "s3x-raw")
json.dump(words(al), open(HERE / "audio/s3x-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3x-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3x-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3x-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3x-words.json"))))
