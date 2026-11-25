#!/usr/bin/env python3
"""Kling avatar: photo + audio -> talking video. Usage: kling_avatar.py photo audio out.mp4 [std|pro]"""
import json,sys,time,base64,pathlib,urllib.request,urllib.error
HERE=pathlib.Path(__file__).parent.parent
env=dict(l.split("=",1) for l in (HERE/".env").read_text().splitlines() if "=" in l)
KEY,BASE=env["KLING_API_KEY"],env["KLING_BASE_URL"]
def call(m,p,b=None):
    r=urllib.request.Request(BASE+p,method=m,data=json.dumps(b).encode() if b else None,headers={"Authorization":f"Bearer {KEY}","Content-Type":"application/json"})
    try: return json.load(urllib.request.urlopen(r,timeout=120))
    except urllib.error.HTTPError as e: return json.loads(e.read() or b"{}")|{"http":e.code}
img,aud,out=map(pathlib.Path,sys.argv[1:4]); mode=sys.argv[4] if len(sys.argv)>4 else "std"
t=call("POST","/v1/videos/avatar/image2video",{"image":base64.b64encode(img.read_bytes()).decode(),
  "sound_file":base64.b64encode(aud.read_bytes()).decode(),"mode":mode,
  "prompt":"A man speaking naturally to the camera, calm confident expression, subtle head movement"})
print({k:v for k,v in t.items() if k!="data"}); 
if t.get("code")!=0: sys.exit("create failed")
tid=t["data"]["task_id"]; print("task",tid,flush=True)
for _ in range(120):
    time.sleep(10); d=call("GET",f"/v1/videos/avatar/image2video/{tid}").get("data",{})
    print(d.get("task_status"),flush=True)
    if d.get("task_status")=="succeed":
        u=d["task_result"]["videos"][0]["url"]; urllib.request.urlretrieve(u,out); print("saved",out,out.stat().st_size); break
    if d.get("task_status")=="failed": sys.exit(d.get("task_status_msg"))
