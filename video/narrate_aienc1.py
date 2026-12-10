import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.1}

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


BEATS = ["AI isn't powerful because it's fast.", 'This week, AI labs reportedly said their models found weak spots in the math behind encryption.', 'Everything online, your bank, your WhatsApp, is locked with a math puzzle. Normal computers would need millions of years to open it.', "Quantum computers are different. Wrong answers cancel out, and the right one stands out. That opens today's locks.", "So the world is switching to new locks. But they're still math puzzles, and nobody has proven they can't be solved.", 'One of them was already broken. No supercomputer. Just a new idea.', "That's what AI really does. It finds new ideas. It already beat a math method humans had used for fifty-six years.", 'The same ability can break a lock, or find the weak spot before anyone else does.', "AI isn't good or bad. It's a discoverer. What it finds depends on who's asking."]
SCRIPT = " ".join(BEATS)
al = tts(SCRIPT, "aienc1-raw")
W = words(al)
json.dump(W, open(HERE / "audio/aienc1-words.json", "w"))
cnt, starts = 0, []
for b in BEATS: starts.append(W[cnt][1]); cnt += len(b.split())
assert cnt == len(W), (cnt, len(W))
json.dump(starts, open(HERE / "audio/aienc1-beats.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/aienc1-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/aienc1-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/aienc1-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "beats", [round(s,2) for s in starts])
