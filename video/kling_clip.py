#!/usr/bin/env python3
"""Generate one Kling text-to-video clip. Usage:
python3 kling_clip.py "prompt" out.mp4 [duration=5] [resolution=720p] [aspect=9:16]
Reads KLING_API_KEY / KLING_BASE_URL from video/.env (git-ignored)."""
import json, sys, time, pathlib, urllib.request, urllib.error

HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY, BASE = env["KLING_API_KEY"], env.get("KLING_BASE_URL", "https://api-singapore.klingai.com")
MODEL = sys.argv[6] if len(sys.argv) > 6 else "kling-3.0-turbo"

def call(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method,
        data=json.dumps(body).encode() if body else None,
        headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return json.loads(e.read() or b"{}") | {"http": e.code}

prompt, out = sys.argv[1], pathlib.Path(sys.argv[2])
duration = int(sys.argv[3]) if len(sys.argv) > 3 else 5
resolution = sys.argv[4] if len(sys.argv) > 4 else "720p"
aspect = sys.argv[5] if len(sys.argv) > 5 else "9:16"

task = call("POST", f"/text-to-video/{MODEL}", {
    "prompt": prompt,
    "options": {"watermark_info": {"enabled": False}},
    "settings": {"duration": duration, "resolution": resolution, "aspect_ratio": aspect},
})
if task.get("code") != 0:
    sys.exit(f"create failed: {task}")
tid = task["data"]["id"]
print("task", tid, task["data"]["status"])

for _ in range(90):
    time.sleep(8)
    r = call("GET", f"/tasks?task_ids={tid}")
    d = (r.get("data") or [{}])[0]
    print(" ", d.get("status"))
    if d.get("status") == "succeeded":
        print("billing:", d.get("billing"))
        url = d["outputs"][0]["url"]
        urllib.request.urlretrieve(url, out)
        print("saved", out, out.stat().st_size, "bytes")
        break
    if d.get("status") == "failed":
        sys.exit(f"failed: {d.get('message')}")
else:
    sys.exit("timed out")
