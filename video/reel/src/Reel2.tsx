import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel2-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R2_FRAMES = Math.round(55.8 * 30);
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

// Backdrops: the silhouette set (chained, so the cuts between neighbours land on identical frames). Mismatched cuts get a 0.3 s dip.
const SHOTS = [
  { src: "v2-s1.mp4", from: 0.0, dur: 6.4, pr: 5 / 6.4, fi: 0.4, fo: 0 },
  { src: "v2-s2.mp4", from: 6.4, dur: 4.6, pr: 5 / 4.6, fi: 0, fo: 0 },
  { src: "v2-s3.mp4", from: 11.0, dur: 5.0, pr: 1, fi: 0, fo: 0 },
  { src: "v2-s4.mp4", from: 16.0, dur: 6.8, pr: 5 / 6.8, fi: 0, fo: 0 },
  { src: "v2-s5.mp4", from: 22.8, dur: 5.0, pr: 1, fi: 0, fo: 0 },
  { src: "v2-s6.mp4", from: 27.8, dur: 7.2, pr: 5 / 7.2, fi: 0, fo: 0 },
  { src: "v2-s7.mp4", from: 35.0, dur: 7.5, pr: 5 / 7.5, fi: 0, fo: 0 },
  { src: "v2-r7.mp4", from: 42.5, dur: 5.5, pr: 5 / 5.5, fi: 0, fo: 0.3 },
  { src: "v2-s1.mp4", from: 48.0, dur: 7.8, pr: 5 / 7.8, fi: 0.3, fo: 0.3 },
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
  { a: 0.1, b: 3.0, text: "You carry something *the mountains refused.*", size: 86, sync: true },
  { a: 3.2, b: 6.5, text: "What was *offered?* And why did we *say yes?*", size: 84, kicker: "The questions", sync: true },
  { a: 6.9, b: 10.9, text: "The heavens, the earth and the mountains *obey by design.*", size: 70, sync: true },
  { a: 11.0, b: 15.9, text: "Then came an offer: *a Trust.* Not a command. *A choice.*", size: 76, kicker: "The offer", sync: true },
  { a: 16.1, b: 18.8, text: "To carry it meant *being answerable.*", size: 78, sync: true },
  { a: 18.9, b: 22.6, text: "They declined. Not out of defiance. *Out of awe.*", size: 78, kicker: "The refusal", sync: true },
  { a: 23.0, b: 27.4, text: "Indeed, We offered the Trust to the heavens and the earth and the mountains, and they declined to bear it and feared it; but mankind undertook it. Indeed, he was unjust and ignorant.", size: 50 },
  { a: 27.9, b: 30.4, text: "But *mankind* undertook it.", size: 90, sync: true },
  { a: 30.8, b: 34.2, text: "Scholars gave many answers to *what the Trust is.*", size: 64, kicker: "The answers", sync: true },
  { a: 34.3, b: 38.4, text: "All of them come down to one thing: *being answerable.*", size: 76, sync: true },
  { a: 38.8, b: 44.4, text: "So it was never a prize. It is *a responsibility* we took up before we understood it.", size: 66, sync: true },
  { a: 44.5, b: 47.4, text: "A *danger.* And a *privilege.*", size: 92, sync: true },
  { a: 47.5, b: 52.4, text: "Only through being *lost* do we learn the value of *return.*", size: 80, sync: true },
];
const LIST = [["Obedience", 31.6], ["The obligatory duties", 32.2], ["Prayer and fasting", 32.8], ["A person's chastity", 33.4]] as const;
const LAYERS = [["Heavens", 7.1], ["Earth", 8.0], ["Mountains", 8.8]] as const;

// One picture for the idea: three layers (the heavens, the earth, the mountains), the offer as a beam, the layers drawing back in awe.
const Layers: React.FC<{ t: number }> = ({ t }) => {
  const back = L(t, 19.3, 22.4), gone = L(t, 22.8, 24.0), show = win(t, 6.9, 24.0, 0.4, 1.0);
  const beam = L(t, 11.8, 15.0);
  if (show <= 0) return null;
  return <AbsoluteFill style={{ opacity: show }}>
    <div style={{ position: "absolute", left: 539, top: 300, width: 3, height: 560 * beam, background: "linear-gradient(180deg, rgba(232,187,98,0), #f3d27e)", boxShadow: "0 0 30px 6px rgba(232,187,98,0.55)", opacity: 1 - 0.0 * gone }} />
    {LAYERS.map(([n, st], i) => {
      const p = P(t, st, st + 0.6), y = 560 + i * 90 - back * 55 * (2 - i) * 0.4;
      return <div key={n} style={{ position: "absolute", left: 140 + back * 120, right: 140 + back * 120, top: y, textAlign: "center", opacity: p * (1 - 0.65 * back), transform: `scale(${1 - 0.18 * back})` }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 30, letterSpacing: "0.34em", color: PAPER, textTransform: "uppercase", textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>{n}</div>
        <div style={{ margin: "14px auto 0", height: 2, width: `${p * 100}%`, background: `linear-gradient(90deg, rgba(232,187,98,0), ${GOLD}, rgba(232,187,98,0))` }} />
      </div>;
    })}
  </AbsoluteFill>;
};

export const Reel2: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 52.8, 53.6);
  const drift = interpolate(t, [0, 55.8], [1.0, 1.05], clamp);
  return <AbsoluteFill style={{ background: "#04070a" }}>
    <Audio src={staticFile("reel2-mix-m4f.wav")} volume={(fr) => interpolate(fr, [1580, 1650], [1, 0], clamp)} />
    <AbsoluteFill style={{ transform: `scale(${drift})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={Math.round(s.from * 30)} durationInFrames={Math.round(s.dur * 30)}><Shot s={s} /></Sequence>)}
    </AbsoluteFill>
    <Layers t={t} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.35) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.45);
      const times = b.sync ? wordTimes(b.text, b.a, b.b) : undefined;
      const verse = i === 6;
      return <React.Fragment key={i}>
        {b.kicker && <div style={{ position: "absolute", left: 70, right: 70, top: 944, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: o * P(t, b.a, b.a + 0.5) }}>{b.kicker}</div>}
        <div style={{ position: "absolute", left: 70, right: 70, top: verse ? 900 : 1000, opacity: o }}>
          <Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} stagger={verse ? 0.1 : 0.14} />
          {verse && <div style={{ marginTop: 34, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", color: "#7db9b2", opacity: P(t, 25.0, 25.8) }}>QURAN 33:72</div>}
          {i === 8 && <div style={{ marginTop: 34, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "10px 30px", fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.16em", textTransform: "uppercase", color: GOLD }}>
            {LIST.map(([n, st]) => <span key={n} style={{ opacity: P(t, st, st + 0.5) }}>{n}</span>)}</div>}
        </div>
      </React.Fragment>;
    })}
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 52.8, 55.8)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 40, color: GOLD }}>Full essay: link in bio</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
