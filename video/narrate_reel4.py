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


SCRIPT = ("[calmly] There is a question most believers never dare to ask. [pause] "
          "If the destination is unreachable... why journey at all? [pause] "
          "Because we were created to witness endlessness. [thoughtful] And more than that, to become endless witnesses. [pause] "
          "Not to know the Absolute once. To know it deeper, again and again, without end. [pause] "
          "This is why your existence is a story, not a state. Your consciousness a journey, not a destination. Your heart made to long, not to rest. [pause] "
          "Even in Paradise. [pause] "
          "[reverently] The Prophet, peace be upon him, said: when the people of Paradise enter Paradise, they will be asked: Do you wish for anything more? "
          "They will say: Have our faces not been brightened? Have we not been saved from the Fire? [pause] "
          "Then the veil will be lifted. And nothing they were ever given will be dearer to them than looking at their Lord. [pause] "
          "[calmly] Fulfilled. And still... there was more. [pause] "
          "You were not made to reach the Absolute. [reverently] You were made to forever approach it.")

al = tts(SCRIPT, "reel4-v5-raw")
json.dump(words(al), open(HERE / "audio/reel4-v5-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/reel4-v5-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/reel4-voice-v5.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/reel4-voice-v5.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/reel4-v5-words.json"))))
