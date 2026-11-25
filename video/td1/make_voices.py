import json, urllib.request, urllib.error, pathlib, subprocess
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent.parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"]
req = urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY})
allv = json.load(urllib.request.urlopen(req, timeout=60))["voices"]
def vid(prefix): return next(v["voice_id"] for v in allv if v["voice_id"].startswith(prefix))
# F trader (Will), S Scout (Liam), E Sentinel (Callum), M Marshal (Adam), W Warden (Bill), N Mentor (Sarah), Q Quant (River)
VOICE = {"F": vid("bIHbv2"), "S": vid("TX3LPa"), "E": vid("N2lVS1"), "M": vid("pNInz6"), "W": vid("pqHfZK"), "N": vid("EXAVIT"), "Q": vid("SAz9YH")}
LINES = [
 ("01","F","[tired] Two losses. One more trade and I'm back to even.",0.30),
 ("02","M","[stern, firm] Stop. Two losses in a row. Day status: stop.",0.40),
 ("03","F","[pleading] Scout. Is there a setup?",0.25),
 ("04","S","[excited, breathless] Top-down on gold! Daily bias: sell. I drew eleven lines. Seven are gorgeous!",0.30),
 ("05","E","[panicked, shaky] It touched! Price touched a line! Alert! Alert!",0.30),
 ("06","W","[suspicious, gravelly] Objection. A touch is not a close. Wait for the M15 close.",0.35),
 ("07","W","[suspicious, gravelly] Also, your lot is four times your usual for that stop. Verdict: skip.",0.45),
 ("08","F","[defiant] I'll just widen the stop.",0.30),
 ("09","W","[dry, gravelly] Moving the stop isn't risk management. It's hope with a number on it.",0.40),
 ("10","F","[desperate] Quant. How often does this setup work?",0.30),
 ("11","Q","[deadpan, flat] Sample size: seven. Seven trades is an anecdote with a spreadsheet.",0.40),
 ("12","N","[gentle, warm] May I write this down? Third trade today, to make it back. I'll keep it kind.",0.45),
 ("13","F","[resigned] ...Fine. No trade.",0.40),
 ("14","M","[stern, firm] Cool-down: sixty minutes.",0.40),
 ("15","N","[warm] Logged. One trade not taken.",0.45),
 ("16","E","[nervous, whispering] Alert cleaned. Alert logged. ...It touched again.",0.60),
 ("17","N","[warm, clear] Trading Desk Crew. Six agents for your desk. You click. Always. Details in the description.",0.0),
]
VS = {"F": {"stability": 0.28, "similarity_boost": 0.75, "style": 0.55, "use_speaker_boost": True}, "S": {"stability": 0.3, "similarity_boost": 0.75, "style": 0.6, "use_speaker_boost": True}, "E": {"stability": 0.3, "similarity_boost": 0.75, "style": 0.55, "use_speaker_boost": True}, "M": {"stability": 0.4, "similarity_boost": 0.75, "style": 0.5, "use_speaker_boost": True}, "W": {"stability": 0.4, "similarity_boost": 0.75, "style": 0.45, "use_speaker_boost": True}, "N": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.3, "use_speaker_boost": True}, "Q": {"stability": 0.75, "similarity_boost": 0.75, "style": 0.05, "use_speaker_boost": True}}
TEMPO = {"F": 1.16, "S": 1.15, "E": 1.2, "M": 1.15, "W": 1.1, "N": 1.1, "Q": 1.25}
out = HERE / "audio" / "td1"; out.mkdir(parents=True, exist_ok=True)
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
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af",f"silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,atempo={TEMPO[sp]},loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-ac","1",str(clean)],check=True)
    a = pcm(clean); dur = len(a) / 44100
    timeline.append({"id": lid, "sp": sp, "text": text, "start": round(t, 3), "end": round(t + dur, 3)})
    chunks.append((a, gap)); t += dur + gap
total = t
sr = 44100; track = np.zeros(int(total * sr) + sr, dtype=np.float32); env_ = {k: np.zeros(int(total * 30) + 40) for k in "FSEMWNQ"}
for (a, gap), tl in zip(chunks, timeline):
    s0 = int(tl["start"] * sr); track[s0:s0 + len(a)] += a
    hop = sr // 30
    for i in range(0, len(a) - hop, hop):
        env_[tl["sp"]][int(tl["start"] * 30) + i // hop] = float(np.sqrt(np.mean(a[i:i + hop] ** 2)))
for k in env_:
    m = env_[k].max() or 1; env_[k] = np.round(np.clip(env_[k] / m * 1.3, 0, 1), 3)
import wave
w = wave.open(str(out / "dialogue.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
json.dump({"total": round(total, 3), "lines": timeline, "env": {k: v.tolist() for k, v in env_.items()}}, open(HERE / "td1" / "timeline.json", "w"))
L_ = {x["id"]: x for x in timeline}
cues = {"whistles": [L_["02"]["start"] - 0.2, L_["14"]["start"] - 0.2], "beeps": [L_["05"]["start"] + 0.1, L_["05"]["start"] + 0.55, L_["05"]["start"] + 1.0, L_["16"]["end"] - 0.2], "stamp": [L_["07"]["end"] - 0.25], "typing": [[L_["12"]["start"] + 0.4, L_["12"]["end"]]], "dings": [L_["15"]["start"] + 0.3, L_["17"]["start"]], "scroutpops": [L_["04"]["start"] + 1.6 + 0.4 * i for i in range(8)]}
json.dump(cues, open(HERE / "td1" / "cues.json", "w"))
print("total", round(total, 1), "s")
for x in timeline: print(x["id"], x["sp"], f'{x["start"]:5.1f}-{x["end"]:5.1f}', x["text"][:56])
