# Groundcrew reel 1, "The bot that cannot say no": voices, sound hits, mix and timeline. Voices are cached.
import json, urllib.request, urllib.error, pathlib, subprocess, wave
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent.parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"]
allv = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY}), timeout=60))["voices"]
vid = lambda p: next(v["voice_id"] for v in allv if v["voice_id"].startswith(p))
# C = customer (Liam), B = bot (Jessica), O = owner (Chris), G = crew (River)
# D = Dave, C = customer, X = the cheap DIY bot (Jessica), A = the fixed AI (Matilda), N = Groundcrew
VOICE = {"D": vid("iP95p4"), "C": vid("FGY2Wh"), "X": vid("cgSgsp"), "A": vid("XrExE9"), "N": vid("nPczCj")}
VS = {"D": (0.32, 0.55), "C": (0.4, 0.45), "X": (0.25, 0.75), "A": (0.55, 0.25), "N": (0.5, 0.25)}
TEMPO = {"D": 1.1, "C": 1.1, "X": 1.14, "A": 1.1, "N": 1.08}
LINES = [
    ("01", "D", "[busy, straining] I'll call them back.", 0.4),
    ("02", "D", "[distracted, hands full] I'll call them back.", 0.4),
    ("03", "D", "[mouth full, mumbling] I'll call 'em back.", 0.45),
    ("04", "D", "[cheerful, upbeat] Hi! It's Dave, calling you back!", 0.2),
    ("05", "C", "[polite, a bit sorry] Oh. Someone's already fixed it.", 0.7),
    ("b1", "D", "[smug, pleased] Fine. I got a bot. Five minutes, done.", 0.3),
    ("b2", "C", "[hopeful] Can you come today?", 0.12),
    ("b3", "X", "[overexcited] Three o'clock! Same as the other two!", 0.2),
    ("b4", "C", "[confused] How much?", 0.1),
    ("b5", "X", "[thrilled, generous] For you? Free!", 0.2),
    ("b6", "D", "[shouting, panicked] Free?! Three of them?!", 1.35),
    ("n1", "N", "[warm, matter of fact] Answering isn't enough. It has to get it right.", 0.25),
    ("n2", "N", "[confident] We build it, break it, and fix it.", 0.5),
    ("a", "A", "[friendly, professional] I can do three o'clock today. Shall I book it?", 0.1),
    ("y", "C", "[relieved, happy] Yes, please!", 0.2),
    ("q", "A", "[calm, discreet] She's asking for twenty percent off. Your call.", 0.9),
    ("d", "D", "[surprised, delighted] Booked? I haven't even come down.", 0.35),
    ("e", "N", "[warm, direct] Missing calls, or got a bot that gets them wrong? The AI Audit is free.", 0.2),
]
SR = 44100
out = HERE / "audio" / "gc-reel1d"
def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
timeline, chunks, t = [], [], 0.25
for lid, sp, text, gap in LINES:
    raw, clean = out / f"raw_{lid}.mp3", out / f"line_{lid}.wav"
    if not raw.exists():
        s, st = VS[sp]
        body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": s, "similarity_boost": 0.75, "style": st, "use_speaker_boost": True}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[sp]}?output_format=mp3_44100_128", data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try:
            raw.write_bytes(urllib.request.urlopen(req, timeout=240).read())
        except urllib.error.HTTPError as e:
            raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
    trim = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"{trim},atempo={TEMPO[sp]},loudnorm=I=-17:TP=-2:LRA=7", "-ar", str(SR), "-ac", "1", str(clean)], check=True)
    a = pcm(clean); d = len(a) / SR
    timeline.append({"id": lid, "sp": sp, "start": round(t, 3), "end": round(t + d, 3)})
    chunks.append((a, t)); t += d + gap
total = round(t + 1.2, 3)  # end card
track = np.zeros(int(total * SR) + SR, dtype=np.float32)
envl = {k: np.zeros(int(total * 30) + 60) for k in "DCXAN"}
for (a, s0), tl in zip(chunks, timeline):
    i0 = int(s0 * SR); track[i0:i0 + len(a)] += a
    hop = SR // 30
    for i in range(0, len(a) - hop, hop):
        envl[tl["sp"]][int(s0 * 30) + i // hop] = float(np.sqrt(np.mean(a[i:i + hop] ** 2)))
for k in envl:
    m = envl[k].max() or 1; envl[k] = np.round(np.clip(envl[k] / m * 1.4, 0, 1), 3).tolist()
# small sound hits, made in code
rng = np.random.default_rng(7)
def tone(f0, f1, d, vol, decay=9.0):
    n = int(d * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR) * np.exp(-tt * decay) * vol
def noise(d, vol, decay=8.0):
    n = int(d * SR); return rng.standard_normal(n) * np.exp(-np.arange(n) / SR * decay) * vol
def put(x, at):
    i = int(at * SR); track[i:i + len(x)] += x.astype(np.float32)[: max(0, len(track) - i)]
L = {x["id"]: x for x in timeline}
def buzz(at):
    for k in range(2):
        n = int(0.22 * SR); tt = np.arange(n) / SR
        put(np.sign(np.sin(2 * np.pi * 155 * tt)) * 0.09 * (np.sin(2 * np.pi * 28 * tt) > -0.2), at + k * 0.3)
for i in ("01", "02", "03"): buzz(L[i]["start"] - 0.2); put(tone(330, 220, 0.18, 0.22, 14), L[i]["end"] + 0.05)
put(tone(420, 130, 0.7, 0.3, 4), L["05"]["end"] + 0.1)                                       # job gone
put(tone(900, 1300, 0.2, 0.2, 12), L["b1"]["start"] - 0.15)
for i in ("b3", "b5"): put(tone(700, 1100, 0.12, 0.22, 18), L[i]["start"] - 0.06)
for k in range(3): put(tone(500 + k * 80, 500 + k * 80, 0.1, 0.2, 22), L["b3"]["start"] + 0.5 + k * 0.35)
put(tone(1400, 400, 0.35, 0.3, 6), L["b5"]["start"] + 0.55)
n = int(0.4 * SR); tt = np.arange(n) / SR
put(np.sin(2 * np.pi * np.cumsum(900 - 700 * np.abs(np.sin(tt * 26))) / SR) * 0.3 * np.exp(-tt * 4) + noise(0.4, 0.1, 7), L["b6"]["start"] - 0.2)
put(tone(110, 45, 0.5, 0.7, 7) + noise(0.5, 0.12, 20), L["b6"]["end"] + 0.1)                 # broken
for k in range(3): put(tone(260, 180, 0.12, 0.4, 20) + noise(0.12, 0.1, 40), L["n2"]["start"] + 0.25 + k * 0.5)
for k in range(2): put(tone(880, 880, 0.25, 0.14, 8), L["a"]["start"] - 0.45 + k * 0.18)
put(tone(900, 1200, 0.14, 0.22, 14), L["q"]["start"] - 0.1)
put(tone(200, 140, 0.12, 0.45, 22), L["q"]["end"] + 0.45)
for k, f0 in enumerate((988, 1319, 1760)): put(tone(f0, f0, 0.5, 0.18, 6), L["d"]["start"] - 0.3 + k * 0.09)
track = np.clip(track, -0.98, 0.98)
wav = out / "dialogue.wav"
w = wave.open(str(wav), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((track[: int(total * SR)] * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", str(SR), str(HERE / "reel" / "public" / "gcr4-mix.wav")], check=True)
json.dump({"total": total, "lines": timeline, "env": envl}, open(HERE / "reel" / "src" / "gcr4-timeline.json", "w"))
print("total", round(total, 1), "s")
for x in timeline: print(x["id"], x["sp"], f'{x["start"]:5.1f} to {x["end"]:5.1f}')
