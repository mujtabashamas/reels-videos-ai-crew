import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}

def tts(text, name):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": env["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try: r = json.load(urllib.request.urlopen(req, timeout=240))
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read()[:300]}")
    (HERE / f"audio/{name}.mp3").write_bytes(base64.b64decode(r["audio_base64"])); return r["alignment"]

def words(al):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, cs, ce, inside = [], "", None, None, False
    for c, s, e in zip(ch, st, en):
        if c == "[": inside = True
        if inside:
            if c == "]": inside = False
            continue
        if c in " \n":
            if cur: out.append([cur, cs, ce]); cur = ""
            continue
        if not cur: cs = s
        cur += c; ce = e
    if cur: out.append([cur, cs, ce])
    return out


SCRIPT = ("[calmly] If you freelance on Upwork, you've felt it. The easy jobs are gone. [pause] "
          "[thoughtful] Here's the proof. Upwork job postings fell from 212 thousand to 162 thousand in sixteen months. But the typical fixed-price budget went up, from 82 dollars to 120. [pause] "
          "So the work didn't vanish. The simple, cheap jobs did. [pause] "
          "Why? AI does them in minutes now, so clients stopped paying for them. What's left are the bigger jobs, where someone has to understand the problem first. [pause] "
          "[calmly] So what do Upwork clients want? Not AI. They want a problem gone. A phone that books the appointment without anyone picking up. Answers from their own documents, with the source shown. Follow-ups that go out, so no customer gets forgotten. [pause] "
          "And before they hire, they want proof you've done it before. [pause] "
          "Here's what we do on Upwork. [pause] "
          "One. Your headline says the problem you fix, not AI developer. [pause] "
          "Two. Your first line answers their post. Their problem, not your resume. [pause] "
          "Three. One proof, the project closest to theirs. Not a list of ten. [pause] "
          "Four. Offer a small first step they can say yes to this week. [pause] "
          "Five. Check the client first. Payment verified, a real budget, a clear brief. [pause] "
          "[calmly] The work didn't leave Upwork. It moved. Send this to a freelancer who's rethinking their next step.")

al = tts(SCRIPT, "aiv1-v4-raw")
json.dump(words(al), open(HERE / "audio/aiv1-v4-words.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-i",str(HERE/"audio/aiv1-v4-raw.mp3"),"-af",
  "acompressor=threshold=-26dB:ratio=3:attack=15:release=250:makeup=5,loudnorm=I=-16:TP=-1.5:LRA=7",
  "-b:a","192k",str(HERE/"audio/aiv1-voice-v4.mp3")],check=True)
d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(HERE/"audio/aiv1-voice-v4.mp3")],capture_output=True,text=True).stdout)
print("duration", round(d,1), "s | words", len(json.load(open(HERE/"audio/aiv1-v4-words.json"))))
