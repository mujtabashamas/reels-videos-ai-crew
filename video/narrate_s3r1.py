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


SCRIPT = ("[calmly] What came before the universe? [pause] "
          "Here is what we actually know. The universe we can see had a beginning. What happened at that beginning, or before it, physics cannot tell us. Its models break down. [pause] "
          "So what could it have been? [pause] "
          "Not nothing. Even the emptiest vacuum has fields and laws. [pause] "
          "Not matter, energy or time. If the universe began, they are part of what began. [pause] "
          "[thoughtful] Then maybe it goes back forever. Picture an endless line of people, each one borrowing a coin from the one behind. However long the line, the coin is still borrowed. An endless line doesn't make it owned. [pause] "
          "The same goes for a multiverse, or a cycle. It's still a system that depends on something. You still haven't explained why it exists at all. [pause] "
          "You can't find the Necessary using tools built to measure the contingent. [pause] "
          "So logic brings us to a door. We can't prove what is on the other side. We can only show that everything inside is borrowed, and points beyond itself to something that needs nothing. [pause] "
          "That is the first knowledge. Not what is behind the door. Not how it works. Just: that it must be. [pause] "
          "[reverently] And into exactly this gap, revelation speaks. Not as the answer to an equation. As an answer from the other side. [pause] "
          "The Prophet, peace be upon him, taught: First of all, there was nothing but Allah.")

al = tts(SCRIPT, "s3r1-raw")
json.dump(words(al), open(HERE / "audio/s3r1-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3r1-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3r1-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3r1-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3r1-words.json"))))
