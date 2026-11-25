import json, base64, urllib.request, urllib.error, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
VID = env["ELEVENLABS_VOICE_D"]
VS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}

def tts(text, name):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "voice_settings": VS, "previous_text": PREV, "next_text": NEXT}).encode()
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


PREV = "A doctor gives a child a painful injection. To the child, in that moment, it is cruelty. To the parent, who understands the context, it is mercy."
NEXT = "The same event, viewed from different perspectives, reveals different meanings."
SCRIPT = "[thoughtful] A storm uproots a tree. To the bird whose nest is destroyed, it is disaster. To the forest, it is sunlight breaking through the canopy, allowing new life to flourish."
al = tts(SCRIPT, "chain5p-storm-raw")
json.dump(words(al), open(HERE / "audio/chain5p-storm-words.json", "w"))
print(json.dumps([(w[0], round(w[1],2), round(w[2],2)) for w in json.load(open(HERE / "audio/chain5p-storm-words.json"))]))
