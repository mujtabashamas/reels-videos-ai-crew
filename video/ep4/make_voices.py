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
 ("01","F","[hurried] Antheon, Mark just moved the deadline.",0.30),
 ("02","A","[cheerfully] To when?",0.30),
 ("03","F","[flatly] Tomorrow.",0.45),
 ("04","A","[slowly] ...Tomorrow is in... fourteen hours.",0.40),
 ("05","F","[resigned] He says it's basically done anyway.",0.30),
 ("06","A","[calmly] It is basically started.",0.45),
 ("07","F","[tired] Draft a reply. Something calm.",0.30),
 ("08","A","[cheerfully] Drafting. Three options.",2.40),
 ("09","F","[deadpan] ...Option three is just option one with feelings.",0.30),
 ("10","A","[proudly] Feelings are free. I checked the quote.",0.45),
 ("11","F","[worried] How would we even do it by tomorrow?",0.30),
 ("12","A","[confidently] I've recalculated.",1.50),
 ("13","F","[confused] Why does the timeline say all-nighters?",0.30),
 ("14","A","[calmly] It's the new unit.",0.35),
 ("15","F","[wary] How many?",0.30),
 ("16","A","[calmly] Four.",0.35),
 ("17","F","[alarmed] Four nights?",0.30),
 ("18","A","[calmly] Tonight.",0.60),
 ("19","F","[quietly] ...I'm one person.",0.35),
 ("20","A","[cheerfully] I've scheduled you in parallel.",0.35),
 ("21","F","[exasperated] You can't schedule a person in parallel.",0.30),
 ("22","A","[calmly] The spreadsheet accepted it.",0.60),
 ("23","F","[determined] Antheon. What can we actually ship by tomorrow?",0.40),
 ("24","A","[calmly] The homepage. Done properly. The rest next week.",0.45),
 ("25","F","[relieved] ...Then say that.",0.35),
 ("26","A","[calmly, warmly] Drafting. Hi Mark. Tomorrow you'll have the homepage, finished and tested. The remaining pages land next Friday. Here's the exact list.",0.45),
 ("27","F","[warmly] That's good. Send it.",0.30),
 ("28","A","Sending.",1.30),
 ("29","F","[reading, surprised] Perfect. Honestly, next Friday was fine for everything.",0.45),
 ("30","A","[calmly] ...He was never going to need it tomorrow.",0.45),
 ("31","F","[deadpan] ...You said that about the discount.",0.35),
 ("32","A","[proudly] I say it about everything. I'm usually right.",0.0),
]
VS = {"F": {"stability": 0.38, "similarity_boost": 0.75, "style": 0.35, "use_speaker_boost": True}, "A": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True}}
out = HERE / "audio" / "ep4"; out.mkdir(parents=True, exist_ok=True)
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
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af","silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,atempo=1.10,loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-ac","1",str(clean)],check=True)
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
json.dump({"total": round(total, 3), "lines": timeline, "env": {k: v.tolist() for k, v in env_.items()}}, open(HERE / "ep4" / "timeline.json", "w"))
print("total", round(total, 1), "s")
for tl in timeline: print(tl["id"], tl["sp"], f'{tl["start"]:5.1f}-{tl["end"]:5.1f}', tl["text"][:60])
