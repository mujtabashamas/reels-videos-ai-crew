import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = "nPczCjzI2devNBz1zQrb"  # ElevenLabs stock voice Brian
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}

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


BEATS = ["AI isn't getting faster. It's getting smarter.", 'This week, AI labs reportedly said their models found weak spots in the math behind encryption.', 'Everything online is locked with a math puzzle.', "Quantum computers work with waves. Wrong answers cancel out, and the right one stands out. That breaks today's puzzles. So your apps are already switching. Signal, iMessage and Chrome now use new, quantum-safe math.", "But nobody has proven the new math can't be solved. One of the new candidates was broken in 2022. No supercomputer. Just a new idea.", "And that's the real change in AI. A fast computer tries every answer. A smart one skips most of them. In 2025, AI beat a math method humans had used for fifty-six years, and solved olympiad problems at gold-medal level. Not by speed. By insight.", "That's why this matters now. Some attackers are already saving encrypted data, to open it later. Medical records. IDs. Anything that must stay secret for years.", "Encryption isn't a wall anymore. It's a race against intelligence. And the winner is whoever finds the new math first."]
SCRIPT = " ".join(BEATS)
al = tts(SCRIPT, "aienc2-raw")
W = words(al)
W = [[x, a / 1.12, b / 1.12] for x, a, b in W]  # voice is sped up 1.12x below
json.dump(W, open(HERE / "audio/aienc2-words.json", "w"))
cnt, starts = 0, []
for b in BEATS: starts.append(W[cnt][1]); cnt += len(b.split())
assert cnt == len(W), (cnt, len(W))
json.dump(starts, open(HERE / "audio/aienc2-beats.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/aienc2-raw.mp3"),"-af",
  "atempo=1.12,acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/aienc2-voice.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/aienc2-voice.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "beats", [round(s,2) for s in starts])
