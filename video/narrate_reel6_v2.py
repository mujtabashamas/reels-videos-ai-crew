import json, base64, urllib.request, urllib.error, pathlib, subprocess
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]; SILENCE = 1.3   # the beat before "You are the journey."
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}
PART_A = ("[calmly] You were not made to be complete. [pause] You were made to become. You were made to seek. [pause] "
          "[thoughtful] This is not a flaw in your design. It is your purpose. [pause] "
          "You are a question the universe is asking itself. [pause] And it does not end in Paradise. [pause] "
          "[reverently] The Prophet, peace be upon him, said: In Paradise there is a market to which the people will come every Friday, "
          "and the north wind will blow and scatter fragrance on their faces and on their clothes, and they will increase in beauty. [pause] "
          "[calmly] Imagine an ocean that has no shore. You sail forever. [thoughtful] Each day you see deeper blues, stranger currents, more brilliant depths. "
          "The horizon never stops expanding... because the ocean itself is infinite. [pause] "
          "[reverently] That is the human condition. That is the gift of existence. That is why we are here. [pause] "
          "[calmly] You are the story that never ends. The question that keeps unfolding. The witness who forever sees more.")
PART_B = ("[reverently] You are the journey. [pause] And the journey has no end.")
def tts(text, name):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=mp3_44100_128", data=body, headers={"xi-api-key": env["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try: r = json.load(urllib.request.urlopen(req, timeout=240))
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
    (HERE / f"audio/{name}.mp3").write_bytes(base64.b64decode(r["audio_base64"])); return r["alignment"]
def words(al, off=0.0):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, cs, ce, inside = [], "", None, None, False
    for c, s, e in zip(ch, st, en):
        if c == "[": inside = True
        if inside:
            if c == "]": inside = False
            continue
        if c in " \n":
            if cur: out.append([cur, round(cs + off, 3), round(ce + off, 3)]); cur = ""
            continue
        if not cur: cs = s
        cur += c; ce = e
    if cur: out.append([cur, round(cs + off, 3), round(ce + off, 3)])
    return out
alA = tts(PART_A, "reel6-v2-a"); alB = tts(PART_B, "reel6-v2-b")
dur = lambda p: float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],capture_output=True,text=True).stdout)
# trim the tail silence of part A so the beat is exactly SILENCE
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/reel6-v2-a.mp3"),"-af","areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse","-b:a","192k",str(HERE/"audio/reel6-v2-a-trim.mp3")],check=True)
dA = dur(HERE/"audio/reel6-v2-a-trim.mp3"); offB = dA + SILENCE
W = words(alA) + words(alB, offB)
json.dump(W, open(HERE / "audio/reel6-v2-words.json", "w"))
fc = f"[0:a]aresample=44100[a];[1:a]aresample=44100,adelay={int(offB*1000)}|{int(offB*1000)}[b];[a][b]amix=inputs=2:duration=longest:normalize=0,acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7"
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/reel6-v2-a-trim.mp3"),"-i",str(HERE/"audio/reel6-v2-b.mp3"),"-filter_complex",fc,"-b:a","192k",str(HERE/"audio/reel6-voice-v2.mp3")],check=True)
print("part A", round(dA,2), "| part B starts", round(offB,2), "| total", round(dur(HERE/"audio/reel6-voice-v2.mp3"),2), "| words", len(W))
