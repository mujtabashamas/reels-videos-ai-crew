#!/usr/bin/env python3
"""Kling image-to-video from a first frame. Usage: python3 kling_i2v.py "prompt" first_frame.png out.mp4 [duration=5] [resolution=720p] [model=kling-3.0-turbo]"""
import json, sys, time, base64, pathlib, urllib.request, urllib.error
HERE = pathlib.Path(__file__).parent
env = dict(l.split("=", 1) for l in (HERE / ".env").read_text().splitlines() if "=" in l)
KEY, BASE = env["KLING_API_KEY"], env.get("KLING_BASE_URL", "https://api-singapore.klingai.com")
def call(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method, data=json.dumps(body).encode() if body else None,
        headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r: return json.load(r)
    except urllib.error.HTTPError as e: return json.loads(e.read() or b"{}") | {"http": e.code}
prompt, img, out = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
dur = int(sys.argv[4]) if len(sys.argv) > 4 else 5
res = sys.argv[5] if len(sys.argv) > 5 else "720p"
model = sys.argv[6] if len(sys.argv) > 6 else "kling-3.0-turbo"
b64 = base64.b64encode(img.read_bytes()).decode()
task = call("POST", f"/image-to-video/{model}", {"contents": [{"type": "prompt", "text": prompt}, {"type": "first_frame", "url": b64}],
    "settings": {"resolution": res, "duration": dur}, "options": {"watermark_info": {"enabled": False}}})
if task.get("code") != 0: sys.exit(f"create failed: {task}")
tid = task["data"]["id"]; print("task", tid, flush=True)
for _ in range(100):
    time.sleep(8); r = call("GET", f"/tasks?task_ids={tid}"); d = (r.get("data") or [{}])[0]
    if d.get("status") == "succeeded":
        print("billing:", d.get("billing")); urllib.request.urlretrieve(d["outputs"][0]["url"], out); print("saved", out, out.stat().st_size); break
    if d.get("status") == "failed": sys.exit(f"failed: {d.get('message')}")
else: sys.exit("timed out")
