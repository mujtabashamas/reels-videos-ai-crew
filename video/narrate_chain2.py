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


SCRIPT = ("[calmly] A universe that screamed: begin. [pause] "
          "We are not left to wonder if the chain has a beginning. [pause] Modern cosmology confirms it with forensic precision. [pause] "
          "[thoughtful] The red-shift of galaxies, showing universal expansion from a point. The cosmic microwave background, the afterglow of creation itself. [pause] "
          "All matter, energy, space, and time itself, erupted from a singular origin, approximately 13.8 billion years ago. [pause] "
          "The universe is not eternal. It began to be. [pause] And everything that begins to be requires a cause. [pause] "
          "[reverently] Outside of time, for it created time itself. Outside of space, for it brought space into being. Unimaginably powerful, for it summoned all energy from absolute void. [pause] "
          "And volitional. Because a timeless state does not spontaneously decide to become a universe. Only a will can enact a change from eternity into temporality. [pause] "
          "[calmly] The universe is not the whole story. It is part of it.")

al = tts(SCRIPT, "chain2-raw")
json.dump(words(al), open(HERE / "audio/chain2-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/chain2-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/chain2-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/chain2-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/chain2-words.json"))))
