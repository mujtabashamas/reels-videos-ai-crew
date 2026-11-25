import subprocess, pathlib, html

HERE = pathlib.Path(__file__).parent
CHROME = pathlib.Path.home() / "Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
URL = "thefinalequation.com"

# (kicker, headline, body html, source)
Q = lambda t: f"<p class='q'>{t}</p>"
P = lambda t: f"<p class='p'>{t}</p>"
SLIDES = [
    ("The Final Equation", "The One Real Reality <em>&amp; Our Endless Becoming</em>", P("There is only one Absolute Reality. Everything else exists not independently, but in relation to that One. We are not it, but we reflect it. We are its echo, its shadow, its question."), "Swipe →"),
    ("One Absolute Reality", "Everything exists <em>in relation to the One</em>", P("Stars, souls, time, and the space between breaths exist not independently, but in relation to that One. We are not the Absolute, and never will be.") + Q("“There is no deity except Him, the Ever-Living, the Sustainer of existence.”") + Q("“Everything will perish except His Face.”"), "Quran 2:255 · 28:88"),
    ("The question", "If the destination is unreachable, <em>why journey at all?</em>", P("Here is the most crucial question, the one most never dare to ask: if we are not the Absolute, and never will be, then what is the point of this existence?") + P("The answer is not found in arrival. It is found in the nature of becoming itself."), ""),
    ("The Trust", "The mountains refused. The heavens refused. <em>We said yes.</em>", Q("“We offered the Trust to the heavens and the earth and the mountains, and they declined to bear it and feared it; but mankind undertook it. Indeed, he was unjust and ignorant.”") + P("We accepted the weight of forgetting, the danger of choice, the pain of separation, and the privilege of remembrance."), "Quran 33:72"),
    ("Why forget?", "Only through forgetting <em>do we learn to remember</em>", P("Only through being lost do we learn the value of return.") + P("Allah created by His will, without need or deficiency. He does not depend on being known. Our longing to know Him is ours, and it can turn us toward worship, love, and remembrance."), "Quran 35:15"),
    ("Not angels, not stars", "They know by law and light. <em>We know by contrast.</em>", P("Angels know the truth in constant light. They never question, never wander, never doubt. The stars orbit in silent obedience, moving by law, not by longing.") + P("We know light because we have sat in darkness. We know closeness because we have felt distance. We know truth because we have tasted illusion."), "Quran 21:19-20"),
    ("The path", "Forgetting → Longing → Seeking → <em>Returning</em>", P("We are the only beings who walk this path.") + P("That return, that conscious choosing of the Real after experiencing its absence, is a kind of knowing that no angel or star can ever possess."), ""),
    ("The highest state", "Not an end, <em>but an eternal unfolding</em>", P("In the place of final peace, you do not become the Absolute, nor dissolve into it. Paradise brings fulfillment and rest: its people are free from fatigue and will not be expelled from it.") + P("Imagine an ocean that has no shore. You sail forever, and the horizon never ceases to expand. This is an image of spiritual hope, not a revealed account."), "Quran 15:48"),
    ("The vision of the Divine", "The peak <em>of eternal becoming</em>", Q("“Then the veil will be lifted, and they will never have been given anything dearer to them than looking at their Lord.”") + P("We were created to witness endlessness, and to become endless witnesses. The Absolute did not make us to reach it, but to forever approach it. Our existence is a story, not a state."), "Sahih Muslim 181a"),
    ("The Rememberers", "We are not the most perfect beings. <em>We are the most becoming beings.</em>", P("We chose the burden of freedom. We fell, and rose again. We forgot, and then remembered. And in our finest moments, we chose truth.") + P("And that is our glory."), "Read the full essay · thefinalequation.com/blog"),
]

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Inter+Tight:wght@500;600&display=swap');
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
.h.cover{font-size:92px}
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
<div class=main><h2 class='h{ ' cover' if i==1 else ''}'>{head}</h2>{body}</div>{src}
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
