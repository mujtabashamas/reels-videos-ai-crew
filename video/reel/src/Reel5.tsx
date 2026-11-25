import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel5-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R5_FRAMES = Math.round(53.5 * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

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

const Words: React.FC<{ text: string; t: number; at: number; size: number; times?: number[]; align?: "center" | "left" }> = ({ text, t, at, size, times, align = "center" }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.27, fontSize: size, lineHeight: 1.18 }}>
    {tokens.map((k, i) => {
      const st = times ? times[i] : at + i * 0.14, p = P(t, st, st + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>;
    })}
  </div>;
};

type Beat = { a: number; b: number; text: string; size: number };
const BEATS: Beat[] = [
  { a: 0.2, b: 3.4, text: "You live in a universe *of forgetfulness.*", size: 72 },
  { a: 3.6, b: 6.4, text: "And you are the one *who remembers.*", size: 76 },
  { a: 6.6, b: 10.3, text: "You are the only being who chose *the burden of freedom.*", size: 62 },
  { a: 10.5, b: 13.0, text: "Who fell... *and rose again.*", size: 84 },
  { a: 13.2, b: 15.7, text: "Who forgot... *and then remembered.*", size: 78 },
  { a: 15.9, b: 22.2, text: "Given the choice between truth and illusion, in your finest moments, *chose truth.*", size: 58 },
  { a: 22.4, b: 24.9, text: "And the falling was *never the problem.*", size: 72 },
  { a: 38.9, b: 42.1, text: "The one who never falls... *can never rise.*", size: 70 },
  { a: 42.4, b: 45.0, text: "So you are not the *most perfect* being.", size: 72 },
  { a: 45.3, b: 47.8, text: "You are the *most becoming* being.", size: 78 },
  { a: 48.0, b: 50.4, text: "And that is *your glory.*", size: 92 },
];

const HADITH_A = 25.0, HADITH_B = 38.7;
const HADITH = "The Prophet ﷺ said: “By the One in whose hand is my soul, if you did not sin, Allah would replace you with a people who would sin, and seek forgiveness from Allah, *and Allah would forgive them.”*";

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CX = 540, CY = 600;
// the universe: many lights, each goes out at its own moment; under the hadith each one falls and rises again
const FIELD = (() => { const r = rng(5); return Array.from({ length: 170 }, () => ({ x: 50 + r() * 980, y: 150 + r() * 820, s: 1.5 + r() * 2.5, off: 0.4 + r() * 3.0, ph: r() * 6.28, sp: 0.8 + r() * 0.7 })); })();
// the particles the one light breaks into when it forgets
const BITS = (() => { const r = rng(9); return Array.from({ length: 28 }, () => ({ ang: r() * 6.28, d: 80 + r() * 160, s: 2 + r() * 3, ph: r() * 6.28 })); })();

const lightY = (t: number) => CY + 30 * P(t, 6.6, 9.0) + 170 * interpolate(t, [10.5, 11.3], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) - 230 * P(t, 11.5, 12.6) + 130 * P(t, 22.4, 23.8) - 190 * P(t, 38.9, 41.3);

const Scene: React.FC<{ t: number }> = ({ t }) => {
  const y = lightY(t);
  const remember = P(t, 3.6, 5.6);
  const burden = win(t, 6.6, 11.0, 1.2, 0.8);
  const forget = P(t, 13.2, 14.2) * (1 - P(t, 14.4, 15.5));                     // scattered, then gathered
  const choice = win(t, 15.9, 22.4, 0.8, 0.6), chose = P(t, 20.6, 21.6);
  const hadith = win(t, HADITH_A, HADITH_B, 1.0, 0.8);
  const rise = P(t, 38.9, 41.3);
  const becoming = P(t, 45.3, 47.8), glory = P(t, 48.0, 49.6);
  const loop = P(t, 50.2, 50.9);
  const bright = (1 - forget * 0.92) * (0.6 + 0.4 * remember) * (1 - loop * 0.0);
  const fieldDim = mix(1, 0.9, hadith);
  const dim = 1 - loop;
  const trailFall = win(t, 10.5, 12.0, 0.1, 0.8), trailRise = win(t, 11.5, 13.2, 0.2, 0.9);
  return <AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="lg"><stop offset="0%" stopColor={PAPER} stopOpacity={0.95} /><stop offset="35%" stopColor={GOLD} stopOpacity={0.4} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="bloom"><stop offset="0%" stopColor={GOLD} stopOpacity={0.45} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
      </defs>
      {/* the universe of lights: they go out one by one, then under the hadith they fall and rise, flashing gold when they rise */}
      <g opacity={dim}>
        {FIELD.map((s, i) => {
          const out = 1 - L(t, s.off, s.off + 0.5);
          const base = 0.08 + 0.55 * out;
          const w = Math.sin(t * s.sp + s.ph), dip = hadith * 26 * Math.max(0, -w), risen = hadith * Math.max(0, w);
          const o = (base * (1 - hadith) + hadith * (0.14 + 0.7 * risen)) * fieldDim * (1 - L(t, 42.4, 44.0)) + 0.06 * L(t, 42.4, 44.0);
          return <circle key={i} cx={s.x + Math.sin(t * 0.2 + s.ph) * 5} cy={s.y + dip} r={s.s * (1 + 0.6 * risen)} fill={risen > 0.5 ? GOLD : PAPER} opacity={o} />;
        })}
      </g>
      <g opacity={dim}>
        {/* the burden: a ring that rises up and hangs under the light */}
        {burden > 0 && <ellipse cx={CX} cy={y + 60 - 40 * (1 - P(t, 6.6, 8.6))} rx={70} ry={26} fill="none" stroke={GOLD} strokeWidth={2.5} strokeOpacity={0.75 * burden} />}
        {/* falling and rising trails */}
        <line x1={CX} y1={CY + 30} x2={CX} y2={y} stroke={GOLD} strokeWidth={2.5} strokeOpacity={0.55 * Math.max(trailFall, trailRise)} />
        {/* truth and illusion: two paths; the illusion flickers, the truth holds, and the light goes to the truth */}
        {choice > 0 && <g opacity={choice}>
          <line x1={CX} y1={y} x2={CX - 300} y2={y - 220} stroke={PAPER} strokeWidth={2} strokeOpacity={0.35 * (1 - chose) * (0.5 + 0.5 * Math.abs(Math.sin(t * 13)))} strokeDasharray="6 10" />
          <circle cx={CX - 300} cy={y - 220} r={7} fill={PAPER} opacity={(1 - chose) * (0.3 + 0.7 * Math.abs(Math.sin(t * 9 + 1)))} />
          <line x1={CX} y1={y} x2={CX + 300} y2={y - 220} stroke={GOLD} strokeWidth={2.5} strokeOpacity={0.5 + 0.5 * chose} style={chose > 0.3 ? { filter: "drop-shadow(0 0 10px rgba(232,187,98,0.9))" } : undefined} />
          <circle cx={CX + 300} cy={y - 220} r={8 + 6 * chose} fill={GOLD} opacity={0.8} />
          {/* a small spark travels up the true path when truth is chosen */}
          <circle cx={CX + 300 * chose} cy={y - 220 * chose} r={6} fill={PAPER} opacity={chose > 0 && chose < 1 ? 1 : 0} />
        </g>}
        {/* rising rings on "can never rise" */}
        {rise > 0 && rise < 1 && [0, 1, 2].map((i) => { const k = (rise * 1.4 - i * 0.25); if (k <= 0 || k >= 1) return null; return <ellipse key={i} cx={CX} cy={y + 30 + k * 120} rx={30 + k * 200} ry={(30 + k * 200) * 0.3} fill="none" stroke={GOLD} strokeWidth={2} strokeOpacity={0.6 * (1 - k)} />; })}
        {/* becoming: open arcs keep adding around the light, none of them closed */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = P(t, 45.3 + i * 0.4, 45.9 + i * 0.4) * (1 - loop); if (a <= 0) return null;
          const r = 60 + i * 38, rot = t * (0.25 + i * 0.07) * (i % 2 ? -1 : 1), sweep = 3.9 + glory * 1.2;
          const x0 = CX + Math.cos(rot) * r, y0 = y + Math.sin(rot) * r, x1 = CX + Math.cos(rot + sweep) * r, y1 = y + Math.sin(rot + sweep) * r;
          return <path key={i} d={`M ${x0} ${y0} A ${r} ${r} 0 1 1 ${x1} ${y1}`} fill="none" stroke={GOLD} strokeWidth={2} strokeOpacity={a * (0.7 - i * 0.07)} />;
        })}
        {/* the bits the light breaks into when it forgets */}
        {BITS.map((b, i) => { const d = b.d * forget; if (d < 2) return null; return <circle key={i} cx={CX + Math.cos(b.ang + t * 0.4) * d} cy={y + Math.sin(b.ang + t * 0.4) * d * 0.7} r={b.s} fill={PAPER} opacity={0.6 * Math.min(1, forget * 2)} />; })}
        {/* the one light */}
        <circle cx={CX} cy={y} r={200 + 160 * glory} fill="url(#bloom)" opacity={0.6 * glory} />
        <circle cx={CX} cy={y} r={(80 + Math.sin(t * 1.4) * 8) * (0.7 + 0.5 * remember + 0.6 * glory) * (1 - forget * 0.8)} fill="url(#lg)" opacity={bright} />
        <circle cx={CX} cy={y} r={9 + 4 * remember + 5 * glory} fill={PAPER} opacity={bright} style={{ filter: "drop-shadow(0 0 16px rgba(243,239,230,0.95))" }} />
      </g>
      {/* the loop: back to the one light in a dark universe */}
      <circle cx={CX} cy={CY} r={60} fill="url(#lg)" opacity={loop * 0.9} />
      <circle cx={CX} cy={CY} r={10} fill={PAPER} opacity={loop} style={{ filter: "drop-shadow(0 0 16px rgba(243,239,230,0.95))" }} />
    </svg>
  </AbsoluteFill>;
};

export const Reel5: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 50.6, 51.4);
  const hadith = win(t, HADITH_A, HADITH_B, 0.8, 0.8);
  const hadithTimes = wordTimes(HADITH, 25.2, 38.4);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("reel5-mix-m4f.wav")} volume={(fr) => interpolate(fr, [1518, 1590], [1, 0], clamp)} />
    <Scene t={t} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.4);
      const times = wordTimes(b.text, b.a, b.b);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}><Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} /></div>;
    })}
    {!bare && hadith > 0 && <div style={{ position: "absolute", left: 80, right: 80, top: 860, opacity: hadith }}>
      <div style={{ padding: "54px 56px 46px", borderRadius: 8, background: "rgba(4,7,10,0.62)", border: "1px solid rgba(232,187,98,0.28)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <Words text={HADITH} t={t} at={25.2} size={44} times={hadithTimes} align="left" />
        <div style={{ marginTop: 34, fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: P(t, 36.4, 37.4) }}>Sahih Muslim 2749</div>
      </div>
    </div>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 50.6, 53.5)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 40, color: GOLD }}>Full essay: link in bio</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
