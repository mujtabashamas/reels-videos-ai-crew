import subprocess, pathlib
P = pathlib.Path(__file__).parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
NA = "Independent tool. Not affiliated with Upwork."
FIN, ADA, CLA = "#c3ccd6", "#6ee05a", "#e0bd68"
CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden}
body{background:#0a0e12;position:relative;font-family:'Inter',sans-serif;color:#e9edf1}
.haze{position:absolute;inset:0;background:radial-gradient(circle at 88% 5%,rgba(224,189,104,.17),transparent 36%),radial-gradient(circle at 6% 98%,rgba(79,181,142,.13),transparent 42%),linear-gradient(180deg,#141a21,#0a0e12 72%)}
.wrap{position:absolute;inset:0;padding:60px 72px 56px}
.top{display:flex;align-items:center;gap:16px}.top img{width:54px;height:54px;border-radius:14px}.top b{font-weight:700;font-size:22px;letter-spacing:8px}.top span{margin-left:auto;font-weight:700;font-size:22px;color:#c3ccd6;letter-spacing:2px}
.chip{display:inline-block;font-weight:700;font-size:20px;letter-spacing:3px;padding:9px 18px;border-radius:24px;border:2px solid var(--acc);color:var(--acc);line-height:1.3}
h1{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;color:#e0bd68;line-height:.98}
.fig{border-radius:26px;border:2px solid rgba(233,237,241,.16);background-repeat:no-repeat;background-image:url(../src/scene.png);flex:none}
ul{list-style:none;display:grid;gap:12px}
li{display:flex;gap:16px;align-items:flex-start;padding:18px 24px;border-radius:22px;background:rgba(28,39,51,.62);border:2px solid rgba(233,237,241,.13);font-weight:600;line-height:1.28}
li i{flex:none;width:13px;height:13px;border-radius:50%;background:var(--acc);margin-top:11px}
li small{display:block;font-weight:500;color:#a3aebb;margin-top:3px}
.foot{position:absolute;left:72px;right:72px;bottom:48px}
.foot .a{font-size:29px;font-weight:700;line-height:1.25}.foot .b{font-size:19px;font-weight:500;color:rgba(233,237,241,.5);margin-top:9px}
"""
def bg(x0, y0, w, k): return f"background-size:{2560*k}px auto;background-position:-{x0*k}px -{y0*k}px;width:{w}px;height:{w}px"
def li(items, fs, sfs): return "".join(f"<li style='font-size:{fs}px'><i></i><span>{b[0]}{('<small style=font-size:'+str(sfs)+'px>'+b[1]+'</small>') if len(b)>1 else ''}</span></li>" for b in items)
def page(n, acc, body, foot, fcol="#e9edf1"):
    return f"""<!doctype html><meta charset=utf-8><style>:root{{--acc:{acc}}}{CSS}</style><body><div class=haze></div>
<div class=wrap><div class=top><img src="../src/mark.png"><b>GROUNDCREW</b><span>{n} / 4</span></div>{body}</div>
<div class=foot><div class=a style="color:{fcol}">{foot[0]}</div><div class=b>{foot[1]}</div></div></body>"""
S = []
# 1 product name first
def mini(c, name, role): return f"<div style='padding:16px 12px;border-radius:22px;background:rgba(28,39,51,.62);border:2px solid rgba(233,237,241,.14);text-align:center;font-size:30px;font-weight:800;color:{c}'>{name}<br><span style='font-size:20px;font-weight:600;color:#a3aebb;line-height:1.25;display:block;margin-top:4px'>{role}</span></div>"
S.append(page(1, CLA, f"""
<div style="margin-top:30px;font-weight:700;font-size:24px;letter-spacing:6px;color:#c3ccd6">FROM GROUNDCREW</div>
<h1 style="font-size:122px;margin-top:10px;line-height:.92">Freelance Crew<br><span style="font-size:74px;color:#e9edf1">for Upwork</span></h1>
<div style="margin-top:20px;font-size:38px;font-weight:700;line-height:1.2">Three agents. Three Upwork jobs.</div>
<div class=fig style="margin-top:26px;width:936px;height:470px;background-size:1917px auto;background-position:-985px -285px"></div>
<div style="margin-top:18px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">{mini(FIN,'Finn','finds the jobs, writes the proposals')}{mini(ADA,'Ada','optimizes your profile and search rank')}{mini(CLA,'Claire','reviews like a busy client')}</div>""",
 ("Pick the right jobs. Get found. See your work the way a buyer does.<br><span style='color:#e0bd68'>Each agent has its own job. Use one, or all three.</span>", "One payment. " + NA)))
# 2 Finn
S.append(page(2, FIN, f"""
<div style="display:flex;gap:30px;margin-top:34px;align-items:flex-start">
<div style="width:570px"><div class=chip>FINN · FINDS AND WINS THE JOBS</div><h1 style="font-size:76px;margin-top:22px">Picks the jobs worth your Connects.</h1></div>
<div class=fig style="margin-top:6px;{bg(1290,440,340,0.8)}"></div></div>
<ul style="margin-top:30px">{li([("Verdict first: Apply, Consider or Skip","scored out of 50"),("Prices the bid and writes the proposal","cover letter and screening answers, in your voice"),("Runs your saved searches","returns only the jobs that pass your gate"),("Handles invitations and client messages","scope creep, delays, rate rises, endings"),("Drafts your profile copy","title, overview, skills, portfolio order, catalog listings")],31,24)}</ul>""",
 ("Submits only after you type yes. Finn tells you the Connects cost before drafting.", NA)))
# 3 Ada + Claire
def card(acc, chip, head, items, x0, y0):
    return f"""<div style="display:flex;gap:26px;align-items:stretch;padding:18px 22px;border-radius:30px;background:rgba(20,26,33,.7);border:2px solid {acc}55;margin-top:14px">
<div class=fig style="{bg(x0,y0,230,0.55)}"></div>
<div style="flex:1"><div class=chip style="--acc:{acc};border-color:{acc};color:{acc};font-size:18px">{chip}</div>
<h1 style="font-size:44px;margin-top:8px">{head}</h1>
<ul style="margin-top:10px;gap:5px">{li(items,22,18).replace("padding:18px 24px","padding:6px 6px").replace("rgba(28,39,51,.62)","rgba(28,39,51,0)").replace("2px solid rgba(233,237,241,.13)","0 solid transparent")}</ul></div></div>"""
S.append(page(3, ADA, card(ADA, "ADA · OPTIMIZES HOW YOU GET FOUND", "Shows where you rank, and how to climb.", [("Audits your live profile, fixes ordered by evidence",),("Probes your rank for the phrases buyers type, logged over time",),("Would you be shortlisted for this job? Which requirement hurts most?",),("Shows who outranks you and what they have that you don't",)], 1640, 500)
 + card(CLA, "CLAIRE · REVIEWS LIKE A BUSY CLIENT", "Sees your work as the buyer does.", [("Proposals: open, maybe or scroll past, next to the competition",),("Profile: what a buyer understands in 30 seconds, what makes them hesitate",),("The one change that matters most",)], 2125, 440),
 ("Every claim graded: documented, observed, inferred or unverified.", "Ada never quotes a ranking weight. "+NA), ADA))
# 4 flow + safety + CTA
steps = [("1","Finn","screens the job and drafts",FIN),("2","Ada","checks what the matching system can match",ADA),("3","Claire","says open, maybe or scroll past",CLA),("4","Finn","revises",FIN),("5","You","type yes. Only then it sends.","#e9edf1")]
st = "".join(f'<div style="display:flex;align-items:center;gap:20px;padding:20px 26px;border-radius:24px;background:rgba(28,39,51,.62);border:2px solid rgba(233,237,241,.14)"><em style="flex:none;width:48px;height:48px;border-radius:50%;font-style:normal;font-weight:800;font-size:26px;display:flex;align-items:center;justify-content:center;background:{c};color:#0a0e12">{n}</em><b style="font-size:30px;font-weight:800;min-width:100px;color:{c}">{w}</b><span style="font-size:26px;font-weight:600;color:#c3ccd6">{t}</span></div>' for n, w, t, c in steps)
S.append(page(4, "#6ee05a", f"""
<h1 style="font-size:80px;margin-top:34px">Each works alone. For a bid that matters, use all three.</h1>
<div style="margin-top:26px;display:grid;gap:11px">{st}</div>
<ul style="margin-top:22px;gap:10px">{li([("Official Upwork connector only","no scraping, no auto-apply, no browser automation"),("Nothing invented about you","only facts from your own proof file; every send needs your typed yes")],26,21)}</ul>""",
 ("groundcrew.studio/agent-fleet/freelance-crew", "One payment. Runs in Claude Code or Desktop. No promise of results. " + NA), "#6ee05a"))
for i, h in enumerate(S, 1):
    (P/f"slides/s{i}.html").write_text(h)
    out = P/f"slides/slide-{i}.png"
    subprocess.run([CHROME,"--headless=new","--disable-gpu","--hide-scrollbars","--window-size=1080,1500","--virtual-time-budget=8000","--force-device-scale-factor=1",f"--screenshot={out}",f"file://{P}/slides/s{i}.html"],capture_output=True)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(out),"-vf","crop=1080:1350:0:0",str(out)+".c.png"]); (out.parent/(out.name+".c.png")).replace(out)
    print(out.name, out.exists())
