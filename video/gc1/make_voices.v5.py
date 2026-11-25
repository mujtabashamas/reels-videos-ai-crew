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
 ("01","F","[tired] Sixteen Connects. Five dollars. Fifty proposals already. I'll just send it.",0.30),
 ("02","N","[cheerfully, deadpan] Wait! I love a screening. I screened it. This client has posted forty jobs and hired nobody.",0.35),
 ("03","F","[flatly] ...Nobody?",0.30),
 ("04","N","[proudly] Congratulations. You saved sixteen Connects. It's my best work.",0.40),
 ("05","F","[tired] Fine. Different job. [proudly, reading aloud] Dear Hiring Manager. I am a passionate, results-driven expert with...",0.10),
 ("06","C","[cheerfully, deadpan] I'm the client. I love proposals. Scroll past.",0.40),
 ("07","F","[outraged] That was one sentence!",0.30),
 ("08","C","[cheerfully] It was the same sentence as the last forty. I love it. No.",0.40),
 ("09","F","[tired] Finn. Ada. Help.",0.30),
 ("10","D","[cheerfully, deadpan] I estimate you rank fourteenth. I love fourteen. It is a number. Shortlist chance: small. Your proposal says passionate. The job says WhatsApp.",0.40),
 ("11","N","[proudly] I will rewrite it. Real job. Real work. Your problem in line one. One proof. One question.",0.45),
 ("12","C","[cheerfully, surprised] Open.",0.40),
 ("13","D","[cheerfully, deadpan] I estimate you rank third. I'm so excited. I'm a machine.",0.40),
 ("14","N","[calmly] Nothing sends until you type yes.",0.30),
 ("15","F","[thrilled] Yes!",0.60),
 ("16","N","[cheerfully] Sent. I can't promise they'll reply. Nobody honest can.",0.40),
 ("17","D","[cheerfully] I will check for replies every minute.",0.30),
 ("18","F","[tired] Please don't.",0.30),
 ("19","D","[proudly] I love checking. It's my best work.",0.60),
 ("20","N","[warm, clear] Flight Deck for Upwork. Comment FLIGHT and we will send it to you.",0.0),
]
VS = {"F": {"stability": 0.28, "similarity_boost": 0.75, "style": 0.55, "use_speaker_boost": True}, "N": {"stability": 0.4, "similarity_boost": 0.75, "style": 0.5, "use_speaker_boost": True}, "D": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.35, "use_speaker_boost": True}, "C": {"stability": 0.42, "similarity_boost": 0.75, "style": 0.4, "use_speaker_boost": True}}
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
L_ = {t["id"]: t for t in timeline}
cues = {"typing": [[L_["05"]["start"] + 1.4, L_["05"]["end"]], [L_["11"]["start"] + 0.3, L_["11"]["end"]]], "thuds": [L_["06"]["start"], L_["12"]["start"]], "ticks": [L_["02"]["start"] + 2.0, L_["10"]["start"] + 1.5, L_["13"]["start"] + 1.0], "dings": [L_["04"]["start"] + 0.6, L_["15"]["start"] + 0.8, L_["20"]["start"]]}
json.dump(cues, open(HERE / "gc1" / "cues.json", "w"))
print("total", round(total, 1), "s")
for tl in timeline: print(tl["id"], tl["sp"], f'{tl["start"]:5.1f}-{tl["end"]:5.1f}', tl["text"][:60])
