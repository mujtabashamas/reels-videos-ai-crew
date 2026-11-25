import subprocess, pathlib, html

HERE = pathlib.Path(__file__).parent
CHROME = pathlib.Path.home() / "Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
URL = "thefinalequation.com"

# (kicker, headline, body html, source)
Q = lambda t: f"<p class='q'>{t}</p>"
P = lambda t: f"<p class='p'>{t}</p>"
SLIDES = [
    ("The Final Equation", "The Hidden Treasure<br><em>The Three Knowledges That Architect Reality</em>", P("Why does anything exist at all?"), "Swipe →"),
    ("Before anything", "Before the universe, before time, <em>there was one consciousness</em>", P("It needed no space. No matter. No energy. No prior condition. Because consciousness is the only thing that exists without needing anything else to exist first.") + P("<i>“Consciousness” is the closest word we have. Allah is beyond any word we reach for.</i>"), ""),
    ("Follow the logic", "Consciousness <em>needed nothing</em>", P("Matter needs space. Space needs time. Time needs a universe. The universe needs a cause.") + P("We live as though consciousness is the fragile thing. But follow the logic back: everything else depends on it, and it depends on nothing.") + P("That is not faith. That is logic."), ""),
    ("Physics is circling this", "Matter is <em>not primary</em>", P("Quantum mechanics found that particles do not settle into definite states until they are measured. Physicists still argue about what counts as an observer, and this proves nothing.") + P("But look at the direction it points. The physical was created for those who would come to know their Creator."), ""),
    ("First Knowledge", "That Allah is. Not what. Not how. <em>Just: that.</em>", Q("“Indeed, I am Allah. There is no deity except Me.”") + P("We do not look into Allah and describe what we find. We say only what Allah has said. It is the foundation of everything. Before this, nothing. After this, everything follows."), "Quran 20:14"),
    ("Second Knowledge", "What has been made known. <em>The names, as given.</em>", P("The Ever-Living. The All-Knowing. The Creator.") + P("We do not define them. We do not decode them. We receive them as they were given.") + P("And with the Creator comes creation. With creation, a Third Knowledge becomes possible."), ""),
    ("The Pen", "Written before <em>anything was built</em>", Q("“Nun. By the Pen and what they inscribe.”") + P("The blueprint of all possibilities. The universe runs on laws of extraordinary precision. Change the constants by a fraction and no stars form, no carbon exists, no complexity emerges. Physicists argue about why. For the believer, the answer is already written. Not randomness. Architecture."), "Quran 68:1"),
    ("Third Knowledge", "To be known. <em>You.</em>", P("There is one kind of knowing that cannot exist without creatures: the knowing of the created for their Creator.") + P("A mirror would only be an echo. For this knowing to be real, there must be a genuine other.") + P("Not because Allah needs us. Allah is the Free of need. Because knowing Allah is something only a creature can do."), "Quran 35:15 · 51:56"),
    ("The Trust", "Recognition that cannot refuse <em>is not recognition</em>", Q("“Indeed, We offered the Trust to the heavens and the earth and the mountains, and they declined to bear it and feared it; but mankind undertook it.”") + P("So the Trust came with freedom, forgetting, and the capacity to return. The Prophets carry the signal back into the noise. Shaytan makes the cost real. The trials of the end test it. Judgment completes it."), "Quran 33:72 · 16:36"),
    ("The Final Equation", "You are the knower <em>the Third Knowledge was made for</em>", P("<b>First:</b> that Allah is. <b>Second:</b> what has been made known. <b>Third:</b> to be known.") + P("You are not an accident. You are not random matter. You are not a ghost in a machine.") + "<p class='url'>Read the full essay:<br>https://www.thefinalequation.com/blog/the-hidden-treasure-the-three-knowledges</p>", ""),
]
DENSE = {7, 8, 9, 10}

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Inter+Tight:wght@500;600&display=swap');
.dense .p{font-size:31px;line-height:1.45}.dense .q{font-size:34px}.dense .h{font-size:58px}
.url{white-space:nowrap;font:500 22px/1.6 'Inter Tight',sans-serif;color:#7db9b2;letter-spacing:.01em}
.p b{color:#d8aa52;font-weight:600}


*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;background:#0b1115}
body{position:relative;overflow:hidden;color:#f3efe6;font-family:'Source Serif 4',Georgia,serif;
 background:radial-gradient(ellipse 80% 50% at 50% 0%,#17242d 0%,#0b1115 70%)}
.frame{position:absolute;inset:48px;border:1px solid #2d555d}
.kicker{position:absolute;top:112px;left:112px;font:600 24px 'Inter Tight',sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#d8aa52}
.num{position:absolute;top:112px;right:112px;font:500 24px 'Inter Tight',sans-serif;letter-spacing:.2em;color:#89949a}
.main{position:absolute;left:112px;right:112px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:30px}
em{font-style:italic;color:#d8aa52}
h1{font-weight:600;font-size:104px;line-height:1.08;letter-spacing:-.01em}
h1 em{font-size:80px;font-weight:400;display:inline-block;margin-top:20px}
.h{font-size:68px;font-weight:600;line-height:1.1;letter-spacing:-.01em}
.h.cover{font-size:96px;line-height:1.08}.h.cover em{font-size:64px;display:inline-block;margin-top:16px;line-height:1.15}
.q{font-size:38px;line-height:1.35;font-style:italic;color:#e9e4da}
.p{font-size:34px;line-height:1.5;color:#d6d1c6;font-family:'Source Serif 4',serif}
.list{font-size:48px;line-height:1.5;font-weight:600}
.big{font-size:86px;line-height:1.16;font-weight:600;letter-spacing:-.01em}
.big em{font-weight:400}
.quote{font-size:60px;line-height:1.28;font-weight:400;font-style:italic}
.quote.dim{color:#c9c4ba;font-size:48px}
.sub{font-size:44px;line-height:1.4;color:#c9c4ba}
.path{font-size:76px;font-weight:600;line-height:1.5;display:flex;flex-direction:column}
.path span{color:#2d555d;font-size:56px;line-height:1;margin:4px 0}
.path em{font-weight:400}
.source{position:absolute;left:112px;bottom:176px;font:600 24px 'Inter Tight',sans-serif;letter-spacing:.14em;color:#7db9b2}
.foot{position:absolute;left:112px;right:112px;bottom:112px;display:flex;justify-content:space-between;font:500 22px 'Inter Tight',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#89949a}
.rule{position:absolute;left:112px;bottom:156px;width:72px;height:2px;background:#c58a20}
"""

def page(i, kicker, head, body, source):
    n = len(SLIDES)
    src = f"<div class='source'>{html.escape(source)}</div>" if source else ""
    return f"""<!doctype html><meta charset=utf-8><style>{CSS}</style>
<div class=frame></div>
<div class=kicker>{html.escape(kicker)}</div><div class=num>{i:02d} / {n:02d}</div>
<div class='main{ ' dense' if i in DENSE else ''}'><h2 class='h{ ' cover' if i==1 else ''}'>{head}</h2>{body}</div>{src}
<div class=rule style='display:none'></div>
<div class=foot><span>The Final Equation</span><span>{URL}</span></div>"""

for i, (k, h, b, s) in enumerate(SLIDES, 1):
    f = HERE / f"slide-{i:02d}.html"
    f.write_text(page(i, k, h, b, s))
    subprocess.run([str(CHROME), "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--force-device-scale-factor=1", "--window-size=1080,1350", "--virtual-time-budget=8000",
        f"--screenshot={HERE / f'slide-{i:02d}.png'}", f"file://{f}"], check=True, capture_output=True)
    f.unlink()
print("done", len(SLIDES))
