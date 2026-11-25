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
.tag{flex:none;font-size:17px;font-weight:800;letter-spacing:1px;padding:5px 12px;border-radius:14px;color:#0a0e12;margin-top:4px;min-width:66px;text-align:center}
.foot{position:absolute;left:72px;right:72px;bottom:48px}
.foot .a{font-size:29px;font-weight:700;line-height:1.25}.foot .b{font-size:19px;font-weight:500;color:rgba(233,237,241,.5);margin-top:9px}
"""
def bg(x0, y0, w, k): return f"background-size:{2560*k}px auto;background-position:-{x0*k}px -{y0*k}px;width:{w}px;height:{w}px"
def li(items, fs, sfs): return "".join(f"<li style='font-size:{fs}px'><i></i><span>{b[0]}{('<small style=font-size:'+str(sfs)+'px>'+b[1]+'</small>') if len(b)>1 else ''}</span></li>" for b in items)
def page(n, acc, body, foot, fcol="#e9edf1", side=72):
    return f"""<!doctype html><meta charset=utf-8><style>:root{{--acc:{acc}}}{CSS}.wrap{{padding:60px {side}px 56px}}.foot{{left:{side}px;right:{side}px}}</style><body><div class=haze></div>
<div class=wrap><div class=top><img src="../src/mark.png"><b>GROUNDCREW</b><span>{n} / 4</span></div>{body}</div>
<div class=foot><div class=a style="color:{fcol}">{foot[0]}</div><div class=b>{foot[1]}</div></div></body>"""
S = []
AC = {"Finn": FIN, "Ada": ADA, "Claire": CLA}
def tli(items, fs=31, sfs=24):
    out = ""
    for who, t, sub in items:
        out += f"<li style='font-size:{fs}px;padding:21px 24px'><span class=tag style='background:{AC[who]}'>{who.upper()}</span><span>{t}{('<small style=font-size:'+str(sfs)+'px>'+sub+'</small>') if sub else ''}</span></li>"
    return out
def sec(n, acc, kick, title, items, foot):
    return page(n, acc, f"""
<div class=chip style="margin-top:34px">{kick}</div>
<h1 style="font-size:104px;margin-top:16px">{title}</h1>
<ul style="margin-top:28px;gap:13px">{tli(items)}</ul>""", foot, acc)
# 1 name + everything it covers
def tile(t, who): return f"<div style='padding:14px 18px;border-radius:22px;background:rgba(28,39,51,.62);border:2px solid rgba(233,237,241,.14);font-size:25px;font-weight:700;line-height:1.2'>{t}<br><span style='font-size:19px;font-weight:800;color:{AC[who]};letter-spacing:1px'>{who.upper()}</span></div>"
S.append(page(1, CLA, f"""
<div style="margin-top:28px;font-weight:700;font-size:23px;letter-spacing:6px;color:#c3ccd6">FROM GROUNDCREW</div>
<h1 style="font-size:112px;margin-top:8px;line-height:.92">Freelance Crew<br><span style="font-size:68px;color:#e9edf1">for Upwork</span></h1>
<div style="margin-top:16px;font-size:33px;font-weight:700;line-height:1.22">Three agents. Everything an Upwork freelancer does.</div>
<div class=fig style="margin-top:22px;width:840px;height:380px;background-size:1720px auto;background-position:-884px -255px"></div>
<div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
{tile('Profile optimization','Ada')}{tile('Search rank tracking','Ada')}{tile('Job and client screening','Finn')}{tile('Proposals, written and sent','Finn')}{tile('Client messages and invitations','Finn')}{tile('Reviewed like a busy client','Claire')}</div>""",
 ("Finn, Ada and Claire. Each has its own job. Use one, or all three.", "One payment. " + NA), "#e9edf1", 120))
S.append(sec(2, ADA, "1 · GET FOUND", "Profile and search optimization.", [
 ("Ada","Audits your live profile","fixes ordered by evidence"),
 ("Ada","Tracks your rank for the phrases buyers type","logged over time, so you see if a change worked"),
 ("Ada","Shows who outranks you","and what they have that you don't"),
 ("Finn","Drafts your profile copy","title, overview, skills, portfolio order, catalog listings"),
 ("Claire","Reads your profile like a buyer","what they get in 30 seconds, what makes them hesitate")],
 ("Every claim graded: documented, observed, inferred or unverified.", "Ada never quotes a ranking weight. " + NA)))
S.append(sec(3, FIN, "2 · WIN THE JOB", "Proposals, screened, written, sent.", [
 ("Finn","Screens the job and the client","Apply, Consider or Skip, scored out of 50"),
 ("Finn","Sweeps your saved searches","keeps only the jobs that pass your gate"),
 ("Finn","Writes the proposal in your voice","cover letter, screening answers, priced bid"),
 ("Ada","Checks requirement coverage","the way the shortlist reads it"),
 ("Claire","Says open, maybe or scroll past","and the one change that matters most")],
 ("Sends only after you type yes. Finn gives the Connects cost before drafting.", NA)))
S.append(page(4, "#6ee05a", f"""
<div class=chip style="margin-top:34px">3 · KEEP THE CLIENT</div>
<h1 style="font-size:96px;margin-top:16px">Invitations, messages, interviews.</h1>
<ul style="margin-top:26px;gap:12px">{tli([
 ("Finn","Handles invitations","accept, reshape, or decline and refer"),
 ("Finn","Replies during interviews and contracts","scope creep, delays, rate rises, endings, review requests"),
 ("Ada","Prepares you for recorded video interviews",""),
],29,22)}</ul>
<ul style="margin-top:20px;gap:10px">{li([("Official Upwork connector only","no scraping, no auto-apply, no browser automation"),("Nothing invented about you","only facts from your own proof file; every send needs your typed yes")],25,20)}</ul>""",
 ("groundcrew.studio/agent-fleet/freelance-crew", "One payment. Runs in Claude Code or Desktop. No promise of results. " + NA), "#6ee05a"))
for i, h in enumerate(S, 1):
    (P/f"slides/s{i}.html").write_text(h)
    out = P/f"slides/slide-{i}.png"
    subprocess.run([CHROME,"--headless=new","--disable-gpu","--hide-scrollbars","--window-size=1080,1500","--virtual-time-budget=8000","--force-device-scale-factor=1",f"--screenshot={out}",f"file://{P}/slides/s{i}.html"],capture_output=True)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(out),"-vf","crop=1080:1350:0:0",str(out)+".c.png"]); (out.parent/(out.name+".c.png")).replace(out)
    print(out.name, out.exists())
