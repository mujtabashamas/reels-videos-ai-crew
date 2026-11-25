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


SCRIPT = ("[calmly] Imagine you are the only thing that exists. No universe. No one to talk to. Nothing to look at. [pause] "
          "What could you know? [pause] "
          "Only one thing. Yourself. [pause] "
          "[thoughtful] That is only a thought for us. But before everything, it was not a thought. There was only Allah. [pause] "
          "Everything we can measure depends on something. Even a multiverse, or a cycle, is still a system that depends on something. You still haven't explained why it exists at all. [pause] "
          "You can't find the Necessary using tools built to measure the contingent. [pause] "
          "We can only show that everything inside the universe is borrowed, and points beyond itself to something that needs nothing. [pause] "
          "Now follow the logic. If something needs nothing, then nothing outside it can add anything to it. Nothing to look at. Nothing to learn from. Nothing to complete it. That is the first knowledge. [pause] "
          "Compare that with you. You can only know yourself, and even that slowly. Over years. And you still get surprised by your own reactions, your own choices. Our knowing comes from outside. We look. We learn. We are told. [pause] "
          "Allah's knowledge is not like that. No surprise. No beginning. There is nothing like Him. [pause] "
          "[reverently] And the Qur'an tells us how Allah describes Himself. Knowing, of all things. The First. The Last. [pause] "
          "The Prophet, peace be upon him, taught us to say, before sleep: O Allah, You are the First, and there is nothing before You. You are the Last, and there is nothing after You. You are the Evident, and there is nothing above You. You are the Innermost, and there is nothing beyond You. [pause] "
          "And the Qur'an says it in one verse. [pause] "
          "The First. The Last. The Evident. The Innermost. Not added later. Not found along the way. Already true. And the Qur'an: To Him belong the best names.")

al = tts(SCRIPT, "s3t-raw")
json.dump(words(al), open(HERE / "audio/s3t-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/s3t-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/s3t-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/s3t-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/s3t-words.json"))))
