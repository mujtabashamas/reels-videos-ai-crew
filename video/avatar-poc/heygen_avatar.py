#!/usr/bin/env python3
"""HeyGen Avatar IV: photo + audio -> talking video. Usage: heygen_avatar.py photo audio out.mp4"""
import json,sys,time,pathlib,subprocess,urllib.request,urllib.error
env=dict(l.split("=",1) for l in (pathlib.Path(__file__).parent.parent/".env").read_text().splitlines() if "=" in l)
K=env["HEYGEN_API_KEY"]; B="https://api.heygen.com"
def up(p):
    o=subprocess.run(["curl","-s","-X","POST",B+"/v3/assets","-H","X-Api-Key: "+K,"-F","file=@"+p],capture_output=True,text=True).stdout
    return json.loads(o)["data"]["asset_id"]
def call(m,p,b=None):
    r=urllib.request.Request(B+p,method=m,data=json.dumps(b).encode() if b else None,headers={"x-api-key":K,"Content-Type":"application/json"})
    try: return json.load(urllib.request.urlopen(r,timeout=90))
    except urllib.error.HTTPError as e: return {"http":e.code,"body":e.read()[:400].decode()}
img,aud,out=sys.argv[1:4]
ia,aa=up(img),up(aud); print("assets",ia,aa,flush=True)
t=call("POST","/v3/videos",{"type":"image","image":{"type":"asset_id","asset_id":ia},"audio_asset_id":aa,
  "aspect_ratio":"9:16","resolution":"720p","title":"urdu-poc","expressiveness":"medium"})
print(t)
vid=t.get("data",{}).get("video_id") or sys.exit("create failed")
for _ in range(90):
    time.sleep(10); d=call("GET","/v3/videos/"+vid).get("data",{}); print(d.get("status"),flush=True)
    if d.get("status")=="completed": urllib.request.urlretrieve(d["video_url"],out); print("saved",out); break
    if d.get("status")=="failed": sys.exit(d.get("failure_message"))
