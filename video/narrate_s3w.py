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


SCRIPT = ("[calmly] It's night. Someone knocks on your door. You know someone is there. But you don't know who. You don't know if they're kind. You don't even know their name. [pause] "
          "[thoughtful] That is exactly where the first knowledge stops. It tells you that Allah is, and that Allah needs nothing. It never tells you what. [pause] "
          "So try to describe Allah. Everything you reach for, you reach for from what you have seen. And everything you have seen was made. Whatever you say, you would be measuring the Creator with something created. [pause] "
          "So if anything can be known about Allah, that knowing cannot climb up from us. It has to come down to us. [pause] "
          "[reverently] And it came. Not a theory. Not a guess. The names were told to us, in revelation. [pause] "
          "Look at the names. The Knower of the unseen and the witnessed. The Entirely Merciful. The Sovereign. The Creator. The Inventor. The Fashioner. [pause] "
          "We do not define these names. We do not decode them. We receive them as they were given. [pause] "
          "The Prophet, peace be upon him, said: Allah has ninety-nine names, one hundred minus one. Whoever knows them will enter Paradise. [pause] "
          "[thoughtful] Now notice what the names are. Each one points at something done. The Knower. The Creator. The Fashioner. A name that says Creator is a doorway to creation. [pause] "
          "The Second Knowledge culminated in the Pen writing the Preserved Tablet. The complete blueprint of all possibilities. Written before anything was built. [pause] "
          "Consider what this means through the lens of modern physics. The universe operates on mathematical laws of extraordinary precision. The cosmological constant is fine-tuned to one part in ten to the power of one hundred and twenty. The most precisely calibrated number in all of physics. The gravitational constant, the strong nuclear force, the electromagnetic coupling constant. Alter any of them by a fraction and no stars form, no carbon exists, no complexity emerges. Physicists call this the fine-tuning problem and argue about it endlessly: coincidence, calibration, or something we have not yet understood. For the believer, the answer is already written: these constants were set in the Preserved Tablet before the first particle existed. Not randomness. Architecture. [pause] "
          "But here is a knowledge that cannot exist without creation. [pause] "
          "We do not say what that means for Allah. We say what it means for us. [pause] "
          "That is why the second knowledge is not an ending. It is a doorway. [pause] "
          "[reverently] Our knowing did not climb up to the Creator. It was taught.")

al = tts(SCRIPT, "s3w-raw")
json.dump(words(al), open(HERE / "audio/s3w-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3w-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3w-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3w-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3w-words.json"))))
