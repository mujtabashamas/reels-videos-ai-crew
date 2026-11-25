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


SCRIPT = ("[calmly] A cause is one thing. Intelligence is another. [pause] "
          "But the universe does not merely exist. It exists with a specificity that annihilates chance. [pause] "
          "[thoughtful] The gravitational constant: a fraction weaker, and no stars form. A fraction stronger, and the universe collapses back into itself. [pause] "
          "The strong nuclear force: a marginal difference, and carbon, the foundation of organic chemistry, becomes impossible. [pause] "
          "The expansion rate of the universe: tuned to one part in ten to the hundred and twenty. [pause] "
          "This is not order. This is specification. And specification demands explanation. [pause] "
          "And inside every cell, coded information. More functional information than the operating system running your device. [pause] "
          "[reverently] We do not find hieroglyphics on a cave wall and attribute them to wind erosion. We do not find a computer program and credit random bit flips. We do not find a symphony and call it acoustic coincidence. [pause] "
          "Why, then, when we find information far more complex in the machinery of life, do we suspend this principle? [pause] "
          "[calmly] The evidence declares it a Supreme Intelligence.")

al = tts(SCRIPT, "chain3-raw")
json.dump(words(al), open(HERE / "audio/chain3-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/chain3-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/chain3-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/chain3-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/chain3-words.json"))))
