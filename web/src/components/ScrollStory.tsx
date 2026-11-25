"use client";

import { useEffect, useRef, useState } from "react";
import Clip from "./Clip";

const STEPS = [
  { t: "Script", b: "Start with an idea or a finished script. English or اردو." },
  { t: "Voice", b: "A natural voice reads it. Stock now, your own cloned voice later." },
  { t: "Visuals", b: "Pick a lane. Motion, Story or Presenter builds the picture." },
  { t: "Captions", b: "Words land on the beat, timed to the voice." },
  { t: "Export", b: "Vertical 1080×1920, ready for Reels, Shorts and TikTok." },
];
const SCRIPT = ["Every coin found.", "No plastic found.", "So: no plastic here."];
const CAPS = ["So:", "no", "plastic", "here."];

/** Pinned scroll story: the phone stays put while the reel is assembled step by step. Progress is read from scroll position. */
export default function ScrollStory() {
  const wrap = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      setP(Math.min(0.9999, Math.max(0, -r.top / total)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const f = p * STEPS.length;
  const step = Math.floor(f);
  const local = f - step;
  const typed = Math.min(1, local * 1.6);
  const capIdx = step === 3 ? Math.min(CAPS.length, Math.floor(local * 1.5 * CAPS.length) + 1) : step > 3 ? CAPS.length : 0;

  return (
    <div ref={wrap} className="story" id="how">
      <div className="story-pin">
        <div className="story-grid">
          <div className="story-steps">
            <p className="label mb-6">How it works</p>
            {STEPS.map((s, i) => (
              <div key={s.t} className={`story-step ${i === step ? "act" : i < step ? "past" : ""}`}>
                <span className="story-n">0{i + 1}</span>
                <div>
                  <h3 className="display">{s.t}</h3>
                  <p>{s.b}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="story-phone">
            <div className="sp">
              <div className="sp-screen">
                {/* layer 1: script */}
                <div className="sp-layer sp-script" style={{ opacity: step <= 1 ? 1 : 0 }}>
                  <span className="sp-tag">script.txt</span>
                  {SCRIPT.map((line, i) => {
                    const shown = step === 0 ? Math.max(0, Math.min(line.length, Math.floor((typed * SCRIPT.length - i) * line.length))) : line.length;
                    return <p key={line}>{line.slice(0, shown)}<i className={step === 0 && shown < line.length && shown > 0 ? "caret" : "hide"} /></p>;
                  })}
                </div>
                {/* layer 2: voice */}
                <div className="sp-layer sp-voice" style={{ opacity: step === 1 ? 1 : 0 }}>
                  <div className="sp-bars">{Array.from({ length: 30 }).map((_, i) => <i key={i} style={{ animationDelay: `${(i % 9) * 0.08}s` }} />)}</div>
                  <div className="sp-chips"><b>English</b><b>اردو</b></div>
                </div>
                {/* layer 3: real clip */}
                <div className="sp-layer" style={{ opacity: step >= 2 ? 1 : 0 }}>
                  <Clip src="/clips/motion.mp4" className="sp-video" />
                </div>
                {/* captions chrome */}
                <div className="sp-caps" style={{ opacity: step === 3 ? 1 : 0 }}>
                  {CAPS.map((w, i) => <span key={w} className={i < capIdx ? "on" : ""}>{w}</span>)}
                </div>
                {/* export */}
                <div className="sp-done" style={{ opacity: step === 4 ? 1 : 0, transform: step === 4 ? "none" : "translateY(14px)" }}>
                  <span className="sp-check">✓</span>
                  <b>reel.mp4</b>
                  <small>1080×1920 · 9:16</small>
                </div>
                <div className="sp-progress"><b style={{ width: `${p * 100}%` }} /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
