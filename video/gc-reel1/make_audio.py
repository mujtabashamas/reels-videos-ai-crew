# Groundcrew reel 1, "The bot that cannot say no": voices, sound hits, mix and timeline. Voices are cached.
import json, urllib.request, urllib.error, pathlib, subprocess, wave
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent.parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"]
allv = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY}), timeout=60))["voices"]
vid = lambda p: next(v["voice_id"] for v in allv if v["voice_id"].startswith(p))
# C = customer (Liam), B = bot (Jessica), O = owner (Chris), G = crew (River)
VOICE = {"C": vid("TX3LPa"), "B": vid("cgSgsp"), "O": vid("iP95p4"), "G": vid("SAz9YH")}
VS = {"C": (0.4, 0.45), "B": (0.25, 0.75), "O": (0.3, 0.55), "G": (0.55, 0.2)}
TEMPO = {"C": 1.1, "B": 1.12, "O": 1.05, "G": 1.08}
LINES = [  # id, speaker, spoken text (tags are not spoken), gap after
    ("01", "C", "[smug, casual] Can I get ninety percent off?", 0.15),
    ("02", "B", "[overexcited, squealing] Oh my gosh, bestie, YES! You deserve it!", 0.25),
    ("03", "C", "[deadpan] And a refund.", 0.1),
    ("04", "B", "[giggling, thrilled] Refunding you for things you haven't even bought!", 0.25),
    ("05", "C", "[slyly] Can I have the business?", 0.2),
    ("06", "B", "[proudly, sweet] It's yours, king.", 0.55),
    ("07", "O", "[confused, horrified] ...Why does he own my company?", 0.5),
    ("08", "G", "[calmly, confident] We break it before your customers do.", 0.35),
    ("09", "C", "[hopeful] Ninety percent off?", 0.2),
    ("10", "B", "[politely, strained] I'd love to. I'm not allowed. I've asked my boss.", 0.9),
    ("11", "B", "[whispering] ...but you do deserve it.", 0.6),
]
SR = 44100
out = HERE / "audio" / "gc-reel1"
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
total = round(t + 2.6, 3)  # end card
track = np.zeros(int(total * SR) + SR, dtype=np.float32)
envl = {k: np.zeros(int(total * 30) + 60) for k in "CBOG"}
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
for i in ("01", "03", "05", "09"): put(tone(500, 900, 0.09, 0.22, 25), L[i]["start"] - 0.06)          # message pop
for i in ("02", "04", "06", "10"): put(tone(700, 1100, 0.12, 0.2, 18), L[i]["start"] - 0.06)         # reply pop
put(tone(1400, 400, 0.35, 0.3, 6), L["02"]["start"] + 0.7)                                             # price drop
for k in range(6): put(tone(1800 + k * 90, 2200 + k * 90, 0.07, 0.12, 30), L["04"]["start"] + 0.15 + k * 0.11)  # coins
put(noise(0.4, 0.12, 6), L["06"]["start"] + 0.2)                                                        # deed whoosh
scratch = L["06"]["end"] + 0.05
n = int(0.4 * SR); tt = np.arange(n) / SR
put(np.sin(2 * np.pi * np.cumsum(900 - 700 * np.abs(np.sin(tt * 26))) / SR) * 0.35 * np.exp(-tt * 4) + noise(0.4, 0.1, 7), scratch)  # record scratch
put(tone(110, 45, 0.5, 0.7, 7) + noise(0.5, 0.12, 20), L["07"]["end"] + 0.1)                            # stamp thud
for k in range(2): put(tone(260, 180, 0.12, 0.4, 20) + noise(0.12, 0.1, 40), L["08"]["start"] + 0.7 + k * 0.45)  # limits snap
put(tone(880, 880, 0.35, 0.22, 7), L["10"]["end"] + 0.35); put(tone(1320, 1320, 0.5, 0.2, 6), L["10"]["end"] + 0.47)  # held ding
track = np.clip(track, -0.98, 0.98)
wav = out / "dialogue.wav"
w = wave.open(str(wav), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((track[: int(total * SR)] * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", str(SR), str(HERE / "reel" / "public" / "gcr1-mix.wav")], check=True)
json.dump({"total": total, "lines": timeline, "env": envl}, open(HERE / "reel" / "src" / "gcr1-timeline.json", "w"))
print("total", round(total, 1), "s")
for x in timeline: print(x["id"], x["sp"], f'{x["start"]:5.1f} to {x["end"]:5.1f}')
