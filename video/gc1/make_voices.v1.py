import json, urllib.request, urllib.error, pathlib, subprocess, sys, math
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent.parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"]
req = urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY})
allv = json.load(urllib.request.urlopen(req, timeout=60))["voices"]
def vid(prefix): return next(v["voice_id"] for v in allv if v["voice_id"].startswith(prefix))
# F = the freelancer (Will), N = Finn (Adam, firm), D = Ada (River, neutral and flat), C = Claire (Lily, dry)
VOICE = {"F": vid("bIHbv2"), "N": vid("pNInz6"), "D": vid("SAz9YH"), "C": vid("pFZP5J")}
LINES = [
 ("01","F","[nervously] Okay. I wrote the proposal. Be honest.",0.30),
 ("02","N","[flatly] Always.",0.50),
 ("03","F","[proudly, reading aloud] Dear Hiring Manager. I am a passionate, results-driven expert with...",0.15),
 ("04","C","[dryly] Scroll past.",0.45),
 ("05","F","[confused] I'm on line one.",0.35),
 ("06","C","[dryly] I know. That was line one.",0.50),
 ("07a","D","[flat, robotic] Reading proposal.",0.30),
 ("07b","D","[flat, robotic] Requirement one: AI agent. Found: zero.",0.35),
 ("07c","D","[flat, robotic] Requirement two: WhatsApp. Found: zero.",0.35),
 ("07d","D","[flat, robotic] Found: passionate. Passionate is not a requirement.",0.50),
 ("08","F","[hopeful] Finn?",0.30),
 ("09","N","[bluntly] Skip.",0.45),
 ("10","F","[hurt] The job?",0.30),
 ("11","N","[flatly] The proposal. Also the job. Mostly the proposal.",0.50),
 ("12","F","[pleading] Can you tell me one good thing?",0.40),
 ("13","N","[deadpan] Your name is spelled correctly.",1.40),
 ("14","F","[determined, reading aloud] Okay. Different one. I built a WhatsApp support agent last month. Here's the link. Quick question: web first, or WhatsApp first?",0.60),
 ("15","D","[flat, robotic] Requirement coverage: two of two.",0.40),
 ("16","C","[dryly, slightly surprised] Open.",0.50),
 ("17","N","[bluntly] Apply. Priced. Written in your voice. Say yes and I send it.",0.35),
 ("18","F","[excited] Yes!",0.30),
 ("19","N","[calmly] Typed yes. Good. Sent. Next move: breathe.",1.00),
 ("20","C","[dryly] ...Maybe.",0.40),
 ("21","F","[shocked] Maybe?!",0.35),
 ("22","C","[dryly, deadpan] I'm a client. Maybe is a yes.",0.0),
]
VS = {"F": {"stability": 0.38, "similarity_boost": 0.75, "style": 0.35, "use_speaker_boost": True}, "N": {"stability": 0.45, "similarity_boost": 0.75, "style": 0.3, "use_speaker_boost": True}, "D": {"stability": 0.75, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}, "C": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.25, "use_speaker_boost": True}}
out = HERE / "audio" / "gc1"; out.mkdir(parents=True, exist_ok=True)
def tts(text, sp, path):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS[sp]}).encode()
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[sp]}?output_format=mp3_44100_128", data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try: path.write_bytes(urllib.request.urlopen(r, timeout=240).read())
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
def pcm(path):
    raw = subprocess.run(["ffmpeg","-v","error","-i",str(path),"-ac","1","-ar","44100","-f","s16le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
timeline, chunks, t = [], [], 0.0
for lid, sp, text, gap in [(a, b, c, round(d * 0.75, 2)) for a, b, c, d in LINES]:
    raw = out / f"raw_{lid}.mp3"; clean = out / f"line_{lid}.wav"
    if not raw.exists(): tts(text, sp, raw)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af",f"silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,atempo={1.22 if sp == "D" else 1.10},loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-ac","1",str(clean)],check=True)
    a = pcm(clean); dur = len(a) / 44100
    timeline.append({"id": lid, "sp": sp, "text": text, "start": round(t, 3), "end": round(t + dur, 3)})
    chunks.append((a, gap)); t += dur + gap
total = t
# full dialogue track + per-speaker envelopes at 30 fps
sr = 44100; track = np.zeros(int(total * sr) + sr, dtype=np.float32); env_ = {k: np.zeros(int(total * 30) + 40) for k in "FNDC"}
for (a, gap), tl in zip(chunks, timeline):
    s0 = int(tl["start"] * sr); track[s0:s0 + len(a)] += a
    hop = sr // 30
    for i in range(0, len(a) - hop, hop):
        rms = float(np.sqrt(np.mean(a[i:i + hop] ** 2)))
        env_[tl["sp"]][int(tl["start"] * 30) + i // hop] = rms
for k in env_:
    m = env_[k].max() or 1; env_[k] = np.round(np.clip(env_[k] / m * 1.3, 0, 1), 3)
import wave
w = wave.open(str(out / "dialogue.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
json.dump({"total": round(total, 3), "lines": timeline, "env": {k: v.tolist() for k, v in env_.items()}}, open(HERE / "gc1" / "timeline.json", "w"))
print("total", round(total, 1), "s")
for tl in timeline: print(tl["id"], tl["sp"], f'{tl["start"]:5.1f}-{tl["end"]:5.1f}', tl["text"][:60])
