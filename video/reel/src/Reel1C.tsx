import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel1-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R1C_FRAMES = Math.round(48.5 * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], clamp);

type W = [string, number, number];
const NW = WORDS as unknown as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
const wordTimes = (text: string, from: number, to: number): number[] => {
  const toks = text.replace(/\*/g, "").split(" ").filter(Boolean);
  let idx = NW.findIndex((w) => w[1] >= from - 0.3); const out: number[] = []; let last = from;
  for (const tk of toks) {
    let j = idx; while (j < NW.length && NW[j][1] <= to && norm(NW[j][0]) !== norm(tk)) j++;
    if (j < NW.length && NW[j][1] <= to) { out.push(NW[j][1]); last = NW[j][1]; idx = j + 1; } else { out.push(last + 0.15); last += 0.15; }
  }
  return out;
};
const tOf = (word: string, after: number) => (NW.find((w) => w[1] >= after && norm(w[0]) === norm(word)) || [0, after])[1] as number;

// Each clip plays whole (5 s at its speed). Chained clips (2>3>4>5 and 7>8) were generated from the previous clip's last frame, so those cuts land on identical frames.
const SHOTS = [
  { src: "r1-shot1-trim.mp4", from: 0.0, dur: 3.8, pr: 2.5 / 3.8, fi: 0.4, fo: 0.3 },
  { src: "r1-shot2.mp4", from: 3.8, dur: 4.0, pr: 5 / 4.0, fi: 0.3, fo: 0 },
  { src: "r2-shot3.mp4", from: 7.8, dur: 8.2, pr: 5 / 8.2, fi: 0, fo: 0 },
  { src: "r2-shot4.mp4", from: 16.0, dur: 5.0, pr: 1, fi: 0, fo: 0 },
  { src: "r2-shot5.mp4", from: 21.0, dur: 7.5, pr: 5 / 7.5, fi: 0, fo: 0.3 },
  { src: "r1-shot6.mp4", from: 28.5, dur: 5.8, pr: 5 / 5.8, fi: 0.3, fo: 0.3 },
  { src: "r1-shot7.mp4", from: 34.3, dur: 5.7, pr: 5 / 5.7, fi: 0.3, fo: 0 },
  { src: "r2-shot8.mp4", from: 40.0, dur: 8.5, pr: 5 / 8.5, fi: 0, fo: 0 },
];
const Shot: React.FC<{ s: (typeof SHOTS)[number] }> = ({ s }) => {
  const f = useCurrentFrame(), t = f / 30;
  const o = interpolate(t, [0, Math.max(s.fi, 0.001), s.dur - Math.max(s.fo, 0.001), s.dur], [s.fi ? 0 : 1, 1, 1, s.fo ? 0 : 1], clamp);
  return <AbsoluteFill style={{ opacity: o }}><OffthreadVideo src={staticFile(s.src)} muted playbackRate={s.pr} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
};

const Words: React.FC<{ text: string; t: number; at: number; size: number; times?: number[]; stagger?: number }> = ({ text, t, at, size, times, stagger = 0.14 }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.27, fontSize: size, lineHeight: 1.14 }}>
    {tokens.map((k, i) => {
      const st = times ? times[i] : at + i * stagger, p = P(t, st, st + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>;
    })}
  </div>;
};

type Beat = { a: number; b: number; text: string; size: number; kicker?: string; sync?: boolean };
const BEATS: Beat[] = [
  { a: 0.1, b: 4.0, text: "Nothing exists on its own. *Not even you.*", size: 92, sync: true },
  { a: 4.3, b: 7.3, text: "There is only one *Absolute Reality.*", size: 90, kicker: "One Absolute Reality", sync: true },
  { a: 7.3, b: 15.9, text: "Everything else exists *in relation* to it.", size: 86, sync: true },
  { a: 16.4, b: 20.4, text: "Everything will perish except *His Face.*", size: 86 },
  { a: 20.5, b: 24.3, text: "We are not it. *But we reflect it.*", size: 92, sync: true },
  { a: 24.4, b: 28.4, text: "Its *echo.* Its *shadow.* Its *question.*", size: 88, sync: true },
  { a: 28.4, b: 33.6, text: "If we are not the Absolute, and never will be, *why journey at all?*", size: 72, kicker: "The question", sync: true },
  { a: 33.7, b: 39.6, text: "The answer is not found in arrival. It is found in the nature of *becoming* itself.", size: 70, kicker: "The answer", sync: true },
  { a: 39.7, b: 45.2, text: "You are not here to arrive. *You are here to become.*", size: 90, sync: true },   // held until after the last word has finished
];
const SUB = ["Stars", "Souls", "Time", "The space between breaths"];
const SUB_T = [tOf("stars", 7), tOf("souls", 7), tOf("time", 7), tOf("space", 7)];

export const Reel1C: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 45.4, 46.2);
  const drift = interpolate(t, [0, 48.5], [1.0, 1.05], clamp);   // one slow drift for the whole Reel, no per-shot zoom
  return <AbsoluteFill style={{ background: "#04070a" }}>
    <Audio src={staticFile("reel1-mix-m4f.wav")} volume={(fr) => interpolate(fr, [1380, 1455], [1, 0], clamp)} />
    <AbsoluteFill style={{ transform: `scale(${drift})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={Math.round(s.from * 30)} durationInFrames={Math.round(s.dur * 30)}><Shot s={s} /></Sequence>)}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.35) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.5) 58%, rgba(4,7,10,0.88) 100%)" }} />
    {BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.45);
      const times = b.sync ? wordTimes(b.text, b.a, b.b) : undefined;
      return <React.Fragment key={i}>
        {b.kicker && <div style={{ position: "absolute", left: 70, right: 70, top: 944, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: o * P(t, b.a, b.a + 0.5) }}>{b.kicker}</div>}
        <div style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}>
          <Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} stagger={i === 3 ? 0.42 : 0.14} />
          {i === 2 && <div style={{ marginTop: 34, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "10px 30px", fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.16em", textTransform: "uppercase", color: GOLD }}>
            {SUB.map((s, k) => <span key={s} style={{ opacity: P(t, SUB_T[k], SUB_T[k] + 0.5) }}>{s}</span>)}</div>}
          {i === 3 && <div style={{ marginTop: 30, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", color: "#7db9b2", opacity: P(t, 18.0, 18.8) }}>QURAN 28:88</div>}
        </div>
      </React.Fragment>;
    })}
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 45.4, 48.5)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 40, color: GOLD }}>Full essay: link in bio</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
