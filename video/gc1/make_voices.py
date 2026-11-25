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
 ("01","F","[tired] Sixteen Connects. Five dollars. Fifty proposals. I'll send it.",0.30),
 ("02","N","[firmly, dramatic] Step away from the Send button.",0.30),
 ("03","F","[whining] It's one proposal!",0.25),
 ("04","N","[firmly] Screened it. Forty jobs posted. Zero hired. Sixteen Connects on a hobby.",0.35),
 ("05","F","[flatly] ...Nobody?",0.25),
 ("06","N","[firmly] Nobody. Sixteen Connects saved. You're welcome.",0.40),
 ("07","F","[tired] Fine. Different job. [proudly, reading aloud] Dear Hiring Manager. I am a passionate, results-driven expert with...",0.10),
 ("08","C","[bored, sarcastic] Wow. Dear Hiring Manager. Original. Scroll past.",0.40),
 ("09","F","[outraged] That was one sentence!",0.30),
 ("10","C","[exhausted] Same sentence, forty times today. I'm tired.",0.40),
 ("11","F","[tired] Ada. Where does this rank?",0.30),
 ("12","D","[flat, cold] Rank fourteen. Shortlist: low. You said passionate. The job said WhatsApp. Noted.",0.40),
 ("13","N","[firmly] On it. Your problem in line one. One proof. One question. Done.",0.45),
 ("14","C","[bored, grudgingly] Fine. Open. Don't tell anyone.",0.40),
 ("15","D","[flat, cold] Rank three. Shortlist: better. An estimate. Noted.",0.40),
 ("16","N","[firmly] Nothing leaves without your yes. I protect you from yourself.",0.35),
 ("17","F","[tired] Yes.",0.70),
 ("18","N","[firmly] Sent. To Sam, the real one. No promises. Nobody honest makes them.",0.40),
 ("19","D","[flat] Sam viewed it. Noted.",0.40),
 ("20","F","[whispering] ...He's typing.",0.80),
 ("21","D","[flat] Sam stopped typing. Noted.",0.40),
 ("22","F","[tired] Ada. Don't check every minute.",0.30),
 ("23","D","[flat] Noted. Every minute.",0.60),
 ("24","N","[warm, clear] Freelance Crew for Upwork. Comment CREW for the details.",0.0),
]
VS = {"F": {"stability": 0.28, "similarity_boost": 0.75, "style": 0.55, "use_speaker_boost": True}, "N": {"stability": 0.4, "similarity_boost": 0.75, "style": 0.5, "use_speaker_boost": True}, "D": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.35, "use_speaker_boost": True}, "C": {"stability": 0.4, "similarity_boost": 0.75, "style": 0.5, "use_speaker_boost": True}}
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
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af",f"silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,atempo={ {"F":1.16,"N":1.2,"D":1.3,"C":1.15}[sp] },loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-ac","1",str(clean)],check=True)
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
cues = {"typing": [[L_["07"]["start"] + 1.4, L_["07"]["end"]], [L_["13"]["start"] + 0.3, L_["13"]["end"]]], "thuds": [L_["08"]["start"], L_["14"]["start"]], "ticks": [L_["04"]["start"] + 1.0, L_["12"]["start"] + 1.0, L_["15"]["start"] + 1.0], "dings": [L_["06"]["start"], L_["17"]["end"] + 0.1, L_["19"]["start"], L_["24"]["start"]]}
json.dump(cues, open(HERE / "gc1" / "cues.json", "w"))
print("total", round(total, 1), "s")
for tl in timeline: print(tl["id"], tl["sp"], f'{tl["start"]:5.1f}-{tl["end"]:5.1f}', tl["text"][:60])
