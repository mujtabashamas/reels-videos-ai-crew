"""7xCommerce skit 1, "Where's the price?": voices, sound effects, mix and timing."""
import json, urllib.request, urllib.error, pathlib, subprocess, wave
import numpy as np
V = pathlib.Path(__file__).resolve().parents[2]
env = dict(l.split("=", 1) for l in (V / ".env").read_text().splitlines() if "=" in l)
KEY = env["ELEVENLABS_API_KEY"].strip()
OUT = V / "audio" / "7x-ep1"; OUT.mkdir(parents=True, exist_ok=True)
VOICE = {"K": "IKne3m4meUyFtyxlV0Qs", "B": "FGY2WhTYpPnrIDTdsKH5", "N": "nPczCjzI2devNBz1zQrb"}  # Charlie, Laura, Brian
ids = {v["voice_id"][:6]: v["voice_id"] for v in json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": KEY}), timeout=60))["voices"]}
VOICE = {k: ids[v[:6]] for k, v in VOICE.items()}
SET = {"K": (0.25, 0.7), "B": (0.45, 0.35), "N": (0.5, 0.3)}  # stability, style
# id, speaker, text, pause after, shot
LINES = [
 ("01", "K", "[excited, cheesy] Welcome, bestie! Welcome to our brand journey!", 0.15),
 ("02", "B", "[flat] Hi. How much is this candle?", 0.15),
 ("03", "K", "[dramatic, emotional] It all began in twenty nineteen... when I smelled... a feeling.", 0.25),
 ("04", "B", "[annoyed] Cool. The price?", 0.15),
 ("05", "K", "[whispering, mysterious] Add it to your cart... and you shall see.", 0.3),
 ("06", "B", "[sighs] Fine. Added.", 0.2),
 ("07", "K", "[excited, fast] Yay! Plus shipping! Surprise! Plus a handling fee! Plus a vibe fee!", 0.2),
 ("08", "K", "[cheerful] Now just make an account. What is your first pet's name?", 0.2),
 ("09", "B", "[deadpan] I'm buying it somewhere else.", 0.35),
 ("10", "K", "[crying, desperate] No! Wait! Ten percent off! Spin the wheel! Please, spin it!", 0.5),
 ("11", "N", "[calmly, confident] Don't be Kevin. Show the price. Get three free fixes, link in bio.", 0.0),
]
def tts(text, sp, path):
    st, sty = SET[sp]
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": st, "similarity_boost": 0.75, "style": sty, "use_speaker_boost": True}}).encode()
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[sp]}?output_format=mp3_44100_128", data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try: path.write_bytes(urllib.request.urlopen(r, timeout=240).read())
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
SR = 44100
def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
timeline, chunks, t = [], [], 0.25
for lid, sp, text, gap in LINES:
    raw, clean = OUT / f"raw_{lid}.mp3", OUT / f"line_{lid}.wav"
    if not raw.exists(): tts(text, sp, raw)
    tempo = {"K": 1.12, "B": 1.08, "N": 1.05}[sp]
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"{trim},areverse,{trim},areverse,atempo={tempo},loudnorm=I=-17:TP=-2:LRA=7", "-ar", str(SR), "-ac", "1", str(clean)], check=True)
    a = pcm(clean); d = len(a) / SR
    timeline.append({"id": lid, "sp": sp, "start": round(t, 3), "end": round(t + d, 3)}); chunks.append(a); t += d + gap
total = t + 2.2
mix = np.zeros(int(total * SR) + SR, np.float32); mouth = {k: np.zeros(int(total * 30) + 40) for k in "KBN"}
def add(a, at, g=1.0):
    i = max(0, int(at * SR)); mix[i:i + len(a)] += a[:len(mix) - i] * g
for a, x in zip(chunks, timeline):
    add(a, x["start"])
    hop = SR // 30
    for n, i in enumerate(range(0, len(a) - hop, hop)): mouth[x["sp"]][int(x["start"] * 30) + n] = float(np.sqrt(np.mean(a[i:i + hop] ** 2)))
# ---- cheap shop music and cartoon effects, made here ----
def tone(f, d, decay=6.0):
    tt = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-decay * tt) * np.minimum(1, tt * 200)
L = {x["id"]: x for x in timeline}
chords = [[262, 330, 392, 494], [220, 262, 330, 392], [294, 349, 440, 523], [196, 247, 294, 349]]
music_end = L["09"]["start"] - 0.1; b = 0.0; i = 0
while b < music_end:   # cheesy lift music until the shopper gives up
    for k, f in enumerate(chords[i % 4]): add(tone(f, 0.5, 7), b + k * 0.22, 0.035)
    add(tone(chords[i % 4][0] / 2, 0.8, 3), b, 0.06); b += 0.88; i += 1
def sweep(f0, f1, d):
    tt = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * tt / d) / SR
    return np.sin(ph) * np.minimum(1, tt * 100) * np.minimum(1, (d - tt) * 20)
rng = np.random.default_rng(7)
def scratch(): n = int(0.28 * SR); return sweep(1400, 120, 0.28) * 0.5 + rng.uniform(-0.5, 0.5, n) * np.linspace(1, 0, n)
add(scratch(), L["02"]["start"] - 0.12, 0.16)
s7 = L["07"]; step = (s7["end"] - s7["start"]) / 4
for k in range(1, 4): add(tone(1320 + 180 * k, 0.35, 9), s7["start"] + step * k, 0.13)   # cash dings per fee
for k, f in enumerate([233, 220, 208]): add(sweep(f, f * 0.97, 0.3), L["09"]["end"] + 0.02 + k * 0.28, 0.13)
add(sweep(185, 130, 0.55), L["09"]["end"] + 0.88, 0.13)                                    # sad trombone
add(scratch(), L["11"]["start"] - 0.3, 0.14); add(tone(880, 0.9, 4), L["11"]["end"] + 0.1, 0.14); add(tone(1320, 0.9, 4), L["11"]["end"] + 0.22, 0.12)
mix = mix[: int(total * SR)]; mix /= max(1.0, np.abs(mix).max() / 0.97)
w = wave.open(str(OUT / "raw_mix.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / "raw_mix.wav"), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", str(SR), "-ac", "2", str(V / "reel" / "public" / "7x-ep1-mix.wav")], check=True)
for k in mouth: m = mouth[k].max() or 1; mouth[k] = np.round(np.clip(mouth[k] / m * 1.6, 0, 1), 3)
json.dump({"total": round(total, 3), "lines": timeline, "mouth": {k: v.tolist() for k, v in mouth.items()}}, open(V / "reel" / "src" / "7x-ep1-timeline.json", "w"))
print("total", round(total, 1)); [print(x["id"], x["sp"], f'{x["start"]:5.1f} {x["end"]:5.1f}') for x in timeline]
