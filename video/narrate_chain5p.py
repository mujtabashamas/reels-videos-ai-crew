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


SCRIPT = ("[calmly] It looks at a child in pain, and demands: if the Source is all-powerful and all-good, why? [pause] "
          "This is the problem of evil, and it has haunted theology for millennia. But the objection assumes a limited frame. It mistakes the pixel for the panorama. [pause] "
          "[thoughtful] Imagine a canvas a thousand miles wide. You are standing one inch from a single black dot. From there, the entire world seems dark. You cannot see that the dot is a shadow that gives definition to the light. [pause] "
          "We see a pixel. The Source sees the panorama. [pause] "
          "A doctor gives a child a painful injection. To the child, in that moment, it is cruelty. To the parent, who understands the context, it is mercy. [pause] "
          "The same event, viewed from different perspectives, reveals different meanings. [pause] "
          "Without the contrast of shadow, light has no meaning. Without the test of resistance, strength has no measure. [pause] "
          "[reverently] Consciousness itself, the capacity to choose, to grow, to become, may require the friction of a world like this. A world where stakes are real and choices matter. [pause] "
          "[calmly] A world without suffering might also be a world without significance.")

al = tts(SCRIPT, "chain5p-raw")
json.dump(words(al), open(HERE / "audio/chain5p-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/chain5p-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/chain5p-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/chain5p-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/chain5p-words.json"))))
