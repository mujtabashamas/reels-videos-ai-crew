import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel3-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R3_FRAMES = Math.round(45.8 * 30);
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

// Two library backdrops only (the figure far off, and the figure facing the light); everything else is drawn in code.
const SHOTS = [
  { src: "v2-s1.mp4", from: 5.8, dur: 3.4, pr: 1, fi: 0.5, fo: 0.6, op: 0.65 },
  { src: "v2-s6.mp4", from: 26.6, dur: 8.8, pr: 5 / 8.8, fi: 0.6, fo: 0.9, op: 0.75 },
];
const Shot: React.FC<{ s: (typeof SHOTS)[number] }> = ({ s }) => {
  const t = useCurrentFrame() / 30;
  const o = interpolate(t, [0, s.fi, s.dur - s.fo, s.dur], [0, 1, 1, 0], clamp) * s.op;
  return <AbsoluteFill style={{ opacity: o }}><OffthreadVideo src={staticFile(s.src)} muted playbackRate={s.pr} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
};

const Words: React.FC<{ text: string; t: number; at: number; size: number; times?: number[] }> = ({ text, t, at, size, times }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.27, fontSize: size, lineHeight: 1.14 }}>
    {tokens.map((k, i) => {
      const st = times ? times[i] : at + i * 0.14, p = P(t, st, st + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>;
    })}
  </div>;
};

type Beat = { a: number; b: number; text: string; size: number; kicker?: string };
const BEATS: Beat[] = [
  { a: 0.1, b: 2.3, text: "You keep forgetting *what matters.*", size: 84 },
  { a: 2.4, b: 6.0, text: "Prayer. Purpose. Why you *started.*", size: 84 },
  { a: 6.0, b: 8.8, text: "What if forgetting isn't *only a loss?*", size: 78 },
  { a: 8.8, b: 12.0, text: "The stars move by *law,* not by *longing.*", size: 78, kicker: "The stars" },
  { a: 12.0, b: 14.7, text: "The universe expands *without knowing it.*", size: 74, kicker: "The universe" },
  { a: 14.7, b: 18.8, text: "Angels know the truth in *constant light.* They never *wander.*", size: 68, kicker: "The angels" },
  { a: 18.8, b: 22.7, text: "The jinn submit or rebel... but *not from forgetting.*", size: 70, kicker: "The jinn" },
  { a: 22.7, b: 26.6, text: "None of them forget. So none can know *what remembering is.*", size: 66 },
  { a: 26.9, b: 28.8, text: "But *you* forget.", size: 96 },
  { a: 28.8, b: 31.2, text: "And then something in you *turns back.*", size: 80 },
  { a: 31.3, b: 35.0, text: "That turning is a knowing only *the one who forgot* can have.", size: 66 },
  { a: 35.0, b: 37.6, text: "So forgetting is not only *what you lost.*", size: 74 },
  { a: 37.6, b: 39.0, text: "It is *the price.*", size: 96 },
  { a: 39.0, b: 42.4, text: "The price of a knowing *only you* can have.", size: 78 },
];

// A tiny seeded RNG so the particles are the same on every frame.
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const N = 150, CX = 540, CY = 600, R = 190;
const PARTS = (() => {
  const r = rng(7);
  return Array.from({ length: N }, (_, i) => ({
    wx: 250 + r() * 580, wy: CY - 38 + r() * 76,                                  // inside the word REMEMBER
    sx: 60 + r() * 960, sy: 180 + r() * 800, ph: r() * 6.28, sp: 0.15 + r() * 0.25, // scattered, drifting
    ang: (i / N) * 6.2832, jit: 1 + (r() - 0.5) * 0.04, sz: 3 + r() * 4,
  }));
})();
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// The word REMEMBER breaks into particles, they drift (forgetting), gather into a gold ring (turning back), and return to the word (the loop).
const Particles: React.FC<{ t: number }> = ({ t }) => {
  const w1 = P(t, 0.3, 2.4), w2 = P(t, 28.4, 31.0), w3 = P(t, 38.4, 40.2), w4 = P(t, 40.2, 41.8);
  const ambient = mix(1, 0.3, L(t, 0.3, 2.6)), bright = mix(ambient, 1, w2);
  const word = ((1 - L(t, 0.2, 1.6)) + L(t, 40.6, 41.9)) * (1 - L(t, 42.7, 43.3));
  const spin = (t - 31) * 0.05;
  return <AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {PARTS.map((p, i) => {
        const dx = Math.sin(t * p.sp + p.ph) * 26, dy = Math.cos(t * p.sp * 0.8 + p.ph) * 22;
        const sx = p.sx + dx, sy = p.sy + dy;
        const ra = p.ang + spin, rx = CX + Math.cos(ra) * R * p.jit, ry = CY + Math.sin(ra) * R * p.jit;
        let x = mix(p.wx, sx, w1), y = mix(p.wy, sy, w1);
        x = mix(x, rx, w2); y = mix(y, ry, w2);
        x = mix(x, sx, w3); y = mix(y, sy, w3);
        x = mix(x, p.wx, w4); y = mix(y, p.wy, w4);
        const g = w2 * (1 - w3), c = `rgb(${Math.round(mix(243, 232, g))},${Math.round(mix(239, 187, g))},${Math.round(mix(230, 98, g))})`;
        const o = mix(bright, 0.5, w3) * (1 - w4) * (i % 3 === 0 ? 1 : 0.8);
        return <circle key={i} cx={x} cy={y} r={p.sz * (0.7 + 0.5 * g)} fill={c} opacity={o} style={{ filter: g > 0.3 ? "drop-shadow(0 0 8px rgba(232,187,98,0.9))" : undefined }} />;
      })}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: CY - 80, textAlign: "center", fontFamily: serif, fontWeight: 600, fontSize: 118, letterSpacing: "0.16em", color: PAPER, opacity: Math.min(1, word), filter: `blur(${(1 - Math.min(1, word)) * 18}px)`, textShadow: "0 0 40px rgba(0,0,0,0.8)" }}>REMEMBER</div>
  </AbsoluteFill>;
};

// The beings that never forget, drawn as things that never change: even orbits, a steady beam, two paths.
const Constants: React.FC<{ t: number }> = ({ t }) => {
  const stars = win(t, 8.8, 12.4, 0.5, 0.5), uni = win(t, 12.0, 15.0, 0.5, 0.6);
  const angel = win(t, 14.7, 19.2, 0.5, 0.5), jinn = win(t, 18.8, 23.0, 0.5, 0.6), flat = win(t, 22.7, 27.4, 0.6, 0.8);
  return <AbsoluteFill>
    {stars > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: stars }}>
      {[130, 210, 290].map((r, i) => <g key={r}><ellipse cx={CX} cy={CY} rx={r} ry={r * 0.42} fill="none" stroke={PAPER} strokeOpacity={0.28} strokeWidth={2} />
        <circle cx={CX + Math.cos(t * (1.1 - i * 0.28) + i) * r} cy={CY + Math.sin(t * (1.1 - i * 0.28) + i) * r * 0.42} r={9} fill={PAPER} /></g>)}
    </svg>}
    {uni > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: uni }}>
      {[0, 1, 2].map((i) => { const k = ((t - 12.0) * 0.32 + i / 3) % 1; return <circle key={i} cx={CX} cy={CY} r={40 + k * 330} fill="none" stroke={PAPER} strokeOpacity={0.5 * (1 - k)} strokeWidth={2} />; })}
    </svg>}
    {angel > 0 && <div style={{ position: "absolute", left: 539, top: 190, width: 3, height: 800, background: "linear-gradient(180deg, rgba(232,187,98,0), #f3d27e 30%, #f3d27e)", boxShadow: "0 0 34px 8px rgba(232,187,98,0.5)", opacity: angel }} />}
    {jinn > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: jinn }}>
      <line x1={400} y1={230} x2={400} y2={930} stroke={PAPER} strokeOpacity={0.7} strokeWidth={3} />
      <path d={`M 680 230 L 680 ${230 + 220 * L(t, 19.6, 21.0)} L ${680 + 150 * L(t, 20.0, 21.6)} ${480 + 450 * L(t, 20.0, 21.6)}`} fill="none" stroke={GOLD} strokeOpacity={0.8} strokeWidth={3} />
    </svg>}
    {flat > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: flat }}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={PAPER} strokeOpacity={0.6} strokeWidth={3} />
      <line x1={140} y1={CY + R + 70} x2={940} y2={CY + R + 70} stroke={PAPER} strokeOpacity={0.4} strokeWidth={2} />
    </svg>}
  </AbsoluteFill>;
};

// The gold ring beside the plain one: the same circle, known differently.
const Ring: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 30.0, 38.6, 1.0, 0.8);
  if (a <= 0) return null;
  return <AbsoluteFill style={{ opacity: a }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={CX} cy={CY} r={R + 40} fill="none" stroke={PAPER} strokeOpacity={0.3 * (1 - L(t, 31.3, 33.0))} strokeWidth={2} />
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={GOLD} strokeOpacity={0.55 + 0.25 * Math.sin(t * 2.2)} strokeWidth={3} style={{ filter: "drop-shadow(0 0 22px rgba(232,187,98,0.85))" }} />
    </svg>
  </AbsoluteFill>;
};

export const Reel3: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 43.2, 44.0);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("reel3-mix-m4f.wav")} volume={(fr) => interpolate(fr, [1290, 1360], [1, 0], clamp)} />
    {SHOTS.map((s, i) => <Sequence key={i} from={Math.round(s.from * 30)} durationInFrames={Math.round(s.dur * 30)}><Shot s={s} /></Sequence>)}
    <Constants t={t} />
    <Ring t={t} />
    <Particles t={t} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.4);
      const times = wordTimes(b.text, b.a, b.b);
      return <React.Fragment key={i}>
        {b.kicker && <div style={{ position: "absolute", left: 70, right: 70, top: 944, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: o * P(t, b.a, b.a + 0.5) }}>{b.kicker}</div>}
        <div style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}><Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} /></div>
      </React.Fragment>;
    })}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 43.2, 45.8)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 40, color: GOLD }}>Full essay: link in bio</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
