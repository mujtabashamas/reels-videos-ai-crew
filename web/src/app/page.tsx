import Clip from "@/components/Clip";
import CursorRing from "@/components/CursorRing";
import Reveal from "@/components/Reveal";
import ScrollStory from "@/components/ScrollStory";
import ScrollWords from "@/components/ScrollWords";
import Shader from "@/components/Shader";

const wall = [
  ["motion", "skit1"],
  ["story", "skit2", "motion2"],
  ["story2", "skit3"],
];

const ticker = ["Reels", "Shorts", "TikTok", "اردو", "English", "9:16", "Captions", "Voice", "Motion", "Story", "Presenter"];

export default function Home() {
  return (
    <main>
      <CursorRing />
      <nav className="nav">
        <span className="display font-bold">Reels Studio</span>
        <a href="#how" className="link hide-m">How</a>
        <a href="#lanes" className="link hide-m">Lanes</a>
        <a href="#made" className="link hide-m">Made with it</a>
        <a href="#access" className="pill">Early access</a>
      </nav>

      <section className="hero">
        <Shader />
        <div className="hero-in">
          <div>
            <p className="label mb-6">Short-form video · English + اردو</p>
            <h1 className="display">
              Script in.<br />
              <em>Reel</em> out.
            </h1>
            <p className="mt-8 max-w-md text-lg text-[color:var(--muted)]">
              The studio behind our own reels, as an app. Animated, animated with voice, or with a presenter.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#access" className="pill">Get early access</a>
              <a href="#how" className="pill pill-ghost">Watch it build</a>
            </div>
          </div>
          <div className="wall" aria-hidden="true">
            {wall.map((col, ci) => (
              <div className="col" key={ci}>
                {col.map((c) => (
                  <div className="card-v" key={c}><Clip src={`/clips/${c}.mp4`} eager /></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <section className="statement">
        <div className="mx-auto max-w-5xl px-6 py-28">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] opacity-70">The problem</p>
          <h2 className="display text-5xl font-extrabold leading-[0.95] sm:text-8xl">
            Everyone wants to post videos.<br />Nobody has the hours.
          </h2>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-28">
        <ScrollWords
          className="display text-3xl font-bold leading-[1.15] sm:text-5xl"
          text="We already make a reel like this every day. Same pipeline, same look, with the voice, the captions and the music handled for you. Now it is yours to use."
        />
      </section>

      <ScrollStory />

      <section id="lanes" className="mx-auto max-w-6xl px-6 py-32">
        <Reveal><p className="label mb-4">Three lanes</p></Reveal>
        <Reveal as="h2" className="display mb-14 max-w-3xl text-5xl font-extrabold leading-[0.95] sm:text-7xl">Pick how it looks.</Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          <Reveal className="lane">
            <div className="lane-clip"><Clip src="/clips/motion2.mp4" /></div>
            <div className="p-7">
              <p className="label">Animated videos</p>
              <h3 className="display mt-2 text-3xl font-bold">Motion</h3>
              <p className="mt-3 text-[color:var(--muted)]">Faceless designed scenes. Diagrams, shapes and kinetic type that move with the beat.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lane">
            <div className="lane-clip"><Clip src="/clips/story2.mp4" /></div>
            <div className="p-7">
              <p className="label">Animation with voice</p>
              <h3 className="display mt-2 text-3xl font-bold">Story</h3>
              <p className="mt-3 text-[color:var(--muted)]">Animated scenes that follow a narrated script, with word-timed captions and music underneath.</p>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="lane">
            <div className="lane-clip lane-soon" aria-hidden="true">
              <div className="pulse"><span style={{ width: 22, height: 22, borderRadius: 999, background: "#ff5c35", boxShadow: "0 0 30px #ff5c35" }} /><b /><b style={{ animationDelay: "1.1s" }} /><b style={{ animationDelay: "2.2s" }} /></div>
              <span className="soon-tag">Sample in progress</span>
            </div>
            <div className="p-7">
              <p className="label">Avatar videos</p>
              <h3 className="display mt-2 text-3xl font-bold">Presenter</h3>
              <p className="mt-3 text-[color:var(--muted)]">A talking presenter speaking your script. Built from your own footage and voice, with your consent.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="made" className="border-t border-[color:var(--line)] bg-[color:var(--ink-2)]">
        <div className="mx-auto max-w-6xl px-6 py-28">
          <Reveal><p className="label mb-4">Made with it</p></Reveal>
          <Reveal as="h2" className="display mb-4 max-w-3xl text-5xl font-extrabold leading-[0.95] sm:text-7xl">Character skits too.</Reveal>
          <Reveal as="p" className="mb-12 max-w-xl text-[color:var(--muted)]">Short scenes with distinct characters and their own voices, built the same way. These are our own reels.</Reveal>
          <div className="grid gap-5 sm:grid-cols-3">
            {["skit1", "skit2", "skit3"].map((c, i) => (
              <Reveal key={c} delay={i * 0.1} className="card-v lane-clip-rounded"><Clip src={`/clips/${c}.mp4`} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="access" className="relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-6 py-40 text-center">
          <Reveal as="h2" className="display text-6xl font-extrabold leading-[0.92] sm:text-8xl">One plan.<br />Three lanes.</Reveal>
          <Reveal delay={0.1} as="p" className="mx-auto mt-8 max-w-md text-lg text-[color:var(--muted)]">
            Monthly or yearly. The app is in development and early access opens soon.
          </Reveal>
          <Reveal delay={0.2} className="mt-10"><span className="pill">Early access opening soon</span></Reveal>
        </div>
      </section>

      <footer className="border-t border-[color:var(--line)] px-6 py-8 text-center text-sm text-[color:var(--muted)]">
        © 2026 Reels Studio
      </footer>
    </main>
  );
}
