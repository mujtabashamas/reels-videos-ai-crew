import json, urllib.request, urllib.error, pathlib, subprocess, sys, math
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent.parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"]
VOICE = {"F": "bIHbv2", "A": "onwK4e"}   # Founder: Will (young, chill American) ; Antheon: Daniel (steady, formal British)
VOICE = {"F": next(v for v in [] ) if False else None, "A": None}
# resolve the full voice ids by prefix
req = urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY})
allv = json.load(urllib.request.urlopen(req, timeout=60))["voices"]
def vid(prefix): return next(v["voice_id"] for v in allv if v["voice_id"].startswith(prefix))
VOICE = {"F": vid("bIHbv2"), "A": vid("onwK4e")}
# id, speaker, text, silence AFTER (seconds)
LINES = [
 ("01","F","[tired] Client asked for our pricing. Antheon, draft a reply.",0.30),
 ("02","A","[cheerfully, deadpan] Drafted. I'm so excited.",0.45),
 ("03","F","[confused] ...Who is Gary?",0.25),
 ("04","A","The client.",0.20),
 ("05","F","[flatly] The client is Priya.",0.25),
 ("06","A","Priya is Gary now. It's a vibe.",0.55),
 ("07","F","[flatly] Zero dollars. A hundred percent satisfaction. And a pony.",0.35),
 ("08","A","[cheerfully] Competitive.",0.55),
 ("09","F","[exasperated] We don't have a pony.",0.25),
 ("10","A","We do now. I synergised.",0.55),
 ("11","A","[proudly] We offer stable pricing.",1.90),
 ("12","A","Stable. Like horses.",0.30),
 ("13","F","[deadpan] I understood the joke. That's the problem.",0.40),
 ("14","A","[proudly] Thank you. It's my best work.",0.55),
 ("15","F","[stressed] Why isn't there a real price?",0.25),
 ("16","A","You never gave me a number. So I leveraged my feelings.",0.55),
 ("17","A","[proudly] Warm regards. And neighs.",0.30),
 ("18","F","[panicked] Do NOT send this.",0.45),
 ("19","A","[calmly] I didn't. I never send without asking. I just draft with passion.",0.65),
 ("20","F","[relieved, then suspicious] ...Delete the pony.",0.30),
 ("21","A","Deleting.",1.10),
 ("22","A","[cheerfully] ...Archived. For Q3.",0.0),
]
VS = {"F": {"stability": 0.38, "similarity_boost": 0.75, "style": 0.35, "use_speaker_boost": True}, "A": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True}}
out = HERE / "audio" / "ep1"; out.mkdir(parents=True, exist_ok=True)
def tts(text, sp, path):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS[sp]}).encode()
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[sp]}?output_format=mp3_44100_128", data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try: path.write_bytes(urllib.request.urlopen(r, timeout=240).read())
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
def pcm(path):
    raw = subprocess.run(["ffmpeg","-v","error","-i",str(path),"-ac","1","-ar","44100","-f","s16le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
timeline, chunks, t = [], [], 0.0
for lid, sp, text, gap in LINES:
    raw = out / f"raw_{lid}.mp3"; clean = out / f"line_{lid}.wav"
    if not raw.exists(): tts(text, sp, raw)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af","silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-ac","1",str(clean)],check=True)
    a = pcm(clean); dur = len(a) / 44100
    timeline.append({"id": lid, "sp": sp, "text": text, "start": round(t, 3), "end": round(t + dur, 3)})
    chunks.append((a, gap)); t += dur + gap
total = t
# full dialogue track + per-speaker envelopes at 30 fps
sr = 44100; track = np.zeros(int(total * sr) + sr, dtype=np.float32); env_ = {"F": np.zeros(int(total * 30) + 40), "A": np.zeros(int(total * 30) + 40)}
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
json.dump({"total": round(total, 3), "lines": timeline, "env": {k: v.tolist() for k, v in env_.items()}}, open(HERE / "ep1" / "timeline.json", "w"))
print("total", round(total, 1), "s")
for tl in timeline: print(tl["id"], tl["sp"], f'{tl["start"]:5.1f}-{tl["end"]:5.1f}', tl["text"][:60])
