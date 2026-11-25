import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel4-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R4_FRAMES = Math.round(67.6 * 30);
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
  { a: 0.1, b: 4.4, text: "There is a question most believers *never dare to ask.*", size: 70 },
  { a: 4.6, b: 9.0, text: "If the destination is unreachable... *why journey at all?*", size: 70 },
  { a: 9.2, b: 12.5, text: "We were created to *witness endlessness.*", size: 76 },
  { a: 12.7, b: 16.1, text: "And more than that, to become *endless witnesses.*", size: 70 },
  { a: 16.3, b: 22.5, text: "Not to know the Absolute once. To know it *deeper, again and again,* without end.", size: 60 },
  { a: 22.7, b: 26.1, text: "Your existence is *a story,* not a state.", size: 76 },
  { a: 26.2, b: 29.4, text: "Your consciousness *a journey,* not a destination.", size: 68 },
  { a: 29.5, b: 32.6, text: "Your heart made *to long,* not to rest.", size: 76 },
  { a: 32.9, b: 34.6, text: "*Even in Paradise.*", size: 92 },
  { a: 55.4, b: 58.7, text: "Fulfilled. *And still,* there was more.", size: 78 },
  { a: 58.9, b: 61.3, text: "You were not made to *reach* the Absolute.", size: 70 },
  { a: 61.5, b: 64.3, text: "You were made to *forever approach it.*", size: 76 },
];

// The hadith, held on screen as a card while it is read.
const HADITH_A = 34.6, HADITH_B = 55.0;
const HADITH = "The Prophet ﷺ said: When the people of Paradise enter Paradise, they will be asked, “Do you wish for anything more?” They will say, “Have our faces not been brightened? Have we not been saved from the Fire?” *Then the veil will be lifted,* and nothing they were ever given will be dearer to them than *looking at their Lord.*";

// Scene geometry: a traveller on a path toward a horizon that keeps receding.
const CX = 540, HY0 = 520, TY0 = 860;
const STEPS = [18.3, 19.8, 21.0];                    // "once", "deeper", "again and again"
const STEP = (t: number, k: number, d = 0.7) => P(t, STEPS[k], STEPS[k] + d);
const travellerY = (t: number) => TY0 - STEPS.reduce((acc, _, k) => acc + STEP(t, k) * 110, 0) - P(t, 58.9, 63.4) * 220;
const horizonY = (t: number) => HY0 - STEPS.reduce((acc, _, k) => acc + STEP(t, k + 0, 0.9) * 70, 0) - P(t, 59.2, 63.6) * 220 + 0;

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const STARS = (() => { const r = rng(11); return Array.from({ length: 110 }, () => ({ x: 40 + r() * 1000, y: 100 + r() * 1000, s: 1 + r() * 2.2, ph: r() * 6.28, sp: 0.3 + r() * 0.5, d: 0.3 + r() })); })();
const SPARKS = (() => { const r = rng(23); return Array.from({ length: 40 }, () => ({ ph: r(), dx: (r() - 0.5) * 60, sp: 0.5 + r() * 0.5, s: 1.5 + r() * 2 })); })();
const EMBERS = (() => { const r = rng(37); return Array.from({ length: 60 }, () => ({ x: r(), ph: r(), sp: 0.04 + r() * 0.06, s: 1.5 + r() * 2.5, w: 20 + r() * 40 })); })();
const GRID_N = 16, PATH_N = 12;

// The scene: a traveller on a path toward a horizon that keeps receding, with a floor grid that never stops moving toward the viewer.
const Scene: React.FC<{ t: number }> = ({ t }) => {
  const ty = travellerY(t), hy = horizonY(t);
  const first = 1 - L(t, 0.6, 4.6);                                           // the far point before anything else exists
  const pathIn = P(t, 4.8, 8.4), horizonIn = P(t, 9.2, 11.8), travIn = P(t, 12.7, 14.2), gridIn = P(t, 9.6, 13.0);
  const trail = P(t, 22.7, 25.4), pull = P(t, 26.2, 29.2), heart = win(t, 29.5, 33.0, 0.5, 0.6);
  const warm = P(t, 32.9, 34.8), hadith = win(t, HADITH_A, HADITH_B, 1.0, 0.8), veil = P(t, 49.1, 50.8);
  const more1 = P(t, 56.0, 57.2), more2 = P(t, 57.0, 58.3);
  const loop = P(t, 62.6, 64.1);                                                // back to the single far point
  const beat = heart > 0 ? 1 + 0.35 * Math.max(0, Math.sin(t * 6.6)) * Math.max(0, Math.sin(t * 3.3)) : 1;
  const glowK = 0.35 + warm * 0.9 + veil * 1.2;
  const scale = mix(1, 0.78, pull);
  const dim = mix(1, 0.45, hadith) * (1 - loop);
  const drift = Math.sin(t * 0.21) * 18, bob = Math.sin(t * 1.7) * 4;
  // grid speed: slow at first, fastest through the journey lines, slow under the hadith, fast again at the end
  const speed = 0.05 + 0.09 * win(t, 12.0, 34.0, 4, 3) + 0.10 * P(t, 58.9, 60.5) * (1 - loop);
  const phase = t * speed;
  const rays = veil * (1 - L(t, 58.5, 62.5));
  return <AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="hglow" cx="50%" cy="100%" r="50%"><stop offset="0%" stopColor={GOLD} stopOpacity={0.55} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="tglow"><stop offset="0%" stopColor={PAPER} stopOpacity={0.9} /><stop offset="40%" stopColor={GOLD} stopOpacity={0.35} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={GOLD} stopOpacity={0.5} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      <g opacity={dim}>
        {STARS.map((s, i) => <circle key={i} cx={s.x + drift * s.d} cy={s.y + Math.cos(t * 0.17 + s.ph) * 6 * s.d} r={s.s} fill={PAPER} opacity={(0.18 + 0.22 * Math.sin(t * s.sp + s.ph)) * L(t, 2.0, 6.0)} />)}
      </g>
      <g transform={`translate(${CX} 600) scale(${scale}) translate(${-CX} -600)`} opacity={dim}>
        {/* horizon glow and line, the far light the traveller moves toward */}
        <rect x={CX - 520} y={hy - 420} width={1040} height={420} fill="url(#hglow)" opacity={glowK * horizonIn} />
        {/* light rays, once the veil is lifted */}
        {rays > 0 && [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((a, i) => { const ang = a + Math.sin(t * 0.35 + i) * 0.03; return <polygon key={i} points={`${CX - 6},${hy} ${CX + 6},${hy} ${CX + Math.sin(ang) * 900 + 40},${hy - Math.cos(ang) * 900} ${CX + Math.sin(ang) * 900 - 40},${hy - Math.cos(ang) * 900}`} fill="url(#ray)" opacity={rays * (0.5 + 0.3 * Math.sin(t * 1.3 + i * 1.1))} />; })}
        <line x1={CX - (470 + Math.sin(t * 0.9) * 12) * horizonIn} y1={hy} x2={CX + (470 + Math.sin(t * 0.9) * 12) * horizonIn} y2={hy} stroke={GOLD} strokeWidth={3} strokeOpacity={0.85} style={{ filter: "drop-shadow(0 0 18px rgba(232,187,98,0.9))" }} />
        {/* embers rising out of the light, from "Even in Paradise" onward */}
        {EMBERS.map((e, i) => { const k = (e.ph + t * e.sp) % 1, a = warm * (1 - L(t, 60.5, 62.5)); if (a <= 0) return null; return <circle key={i} cx={CX - 420 + e.x * 840 + Math.sin(t * 0.8 + e.ph * 9) * e.w} cy={hy - k * 380} r={e.s * (1 - k * 0.5)} fill={GOLD} opacity={a * 0.7 * Math.sin(k * Math.PI)} />; })}
        {/* "there was more": further horizons beyond */}
        <line x1={CX - 380 * more1} y1={hy - 140} x2={CX + 380 * more1} y2={hy - 140} stroke={GOLD} strokeWidth={2} strokeOpacity={0.5 * more1} />
        <line x1={CX - 300 * more2} y1={hy - 250} x2={CX + 300 * more2} y2={hy - 250} stroke={GOLD} strokeWidth={2} strokeOpacity={0.3 * more2} />
        {/* the veil: a dark band over the light, lifted at "the veil will be lifted" */}
        {hadith > 0 && <rect x={0} y={hy - 440 - veil * 700} width={1080} height={440} fill="#04070a" opacity={0.75 * hadith * (1 - veil * 0.4)} />}
        {/* floor grid: lines sweep from the horizon toward the viewer, so the ground is always moving */}
        {Array.from({ length: GRID_N }, (_, i) => { const k = ((i / GRID_N) + phase) % 1, y = hy + (940 - hy) * k * k; return <line key={i} x1={CX - 560 * Math.max(0.05, k)} y1={y} x2={CX + 560 * Math.max(0.05, k)} y2={y} stroke={GOLD} strokeWidth={1.2} strokeOpacity={gridIn * 0.22 * Math.sin(k * Math.PI) * (1 - trail * 0.3)} />; })}
        {[-1, -0.55, -0.22, 0.22, 0.55, 1].map((a, i) => <line key={i} x1={CX} y1={hy} x2={CX + a * 900} y2={960} stroke={GOLD} strokeWidth={1} strokeOpacity={gridIn * 0.12} />)}
        {/* path of dots flowing toward the horizon */}
        {Array.from({ length: PATH_N }, (_, i) => { const k = ((i / PATH_N) - phase * 1.6 + 100) % 1, y = mix(TY0 + 40, hy + 10, k), show = L(pathIn, k * 0.8, k * 0.8 + 0.2); return <circle key={i} cx={CX} cy={y} r={mix(5, 1.6, k)} fill={PAPER} opacity={show * mix(0.6, 0.05, k) * (1 - trail * 0.7)} />; })}
        {/* trail: the story behind the traveller */}
        <line x1={CX} y1={TY0 + 40} x2={CX} y2={ty + bob} stroke={GOLD} strokeWidth={3} strokeOpacity={0.7 * trail} style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.8))" }} />
        {/* sparks falling off the traveller as it moves */}
        {SPARKS.map((s, i) => { const k = (s.ph + t * s.sp) % 1, a = travIn * (0.35 + 0.65 * trail); return <circle key={i} cx={CX + s.dx * k} cy={ty + bob + k * 140} r={s.s * (1 - k)} fill={GOLD} opacity={a * 0.6 * (1 - k)} />; })}
        {/* rings: one for each approach */}
        {STEPS.map((s, k) => { const r = L(t, s, s + 1.6); if (r <= 0 || r >= 1) return null; const y = TY0 - 110 * (k + 1) + 20; return <ellipse key={k} cx={CX} cy={y} rx={30 + r * 260} ry={(30 + r * 260) * 0.36} fill="none" stroke={GOLD} strokeWidth={2} strokeOpacity={0.7 * (1 - r)} />; })}
        {/* heartbeat ripples */}
        {heart > 0 && [0, 1].map((i) => { const r = ((t * 0.55) + i * 0.5) % 1; return <circle key={i} cx={CX} cy={ty + bob} r={20 + r * 160} fill="none" stroke={GOLD} strokeWidth={1.5} strokeOpacity={heart * 0.5 * (1 - r)} />; })}
        {/* the traveller */}
        <circle cx={CX} cy={ty + bob} r={(70 + Math.sin(t * 1.3) * 8) * beat} fill="url(#tglow)" opacity={travIn * (0.55 + 0.25 * heart)} />
        <circle cx={CX} cy={ty + bob} r={9 * beat} fill={PAPER} opacity={travIn} style={{ filter: "drop-shadow(0 0 14px rgba(243,239,230,0.95))" }} />
      </g>
      {/* the first and last frame: one far point of light */}
      <circle cx={CX} cy={HY0} r={60 + Math.sin(t * 1.1) * 6} fill="url(#tglow)" opacity={Math.max(first, loop) * 0.8} />
      <circle cx={CX} cy={HY0} r={mix(5, 8, P(t, 0, 4.6))} fill={PAPER} opacity={Math.max(first, loop)} style={{ filter: "drop-shadow(0 0 16px rgba(243,239,230,0.95))" }} />
    </svg>
  </AbsoluteFill>;
};

export const Reel4: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 64.5, 65.3);
  const hadith = win(t, HADITH_A, HADITH_B, 0.8, 0.8);
  const hadithTimes = wordTimes(HADITH, 34.7, 54.8);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("reel4-mix-m4f.wav")} volume={(fr) => interpolate(fr, [1935, 2010], [1, 0], clamp)} />
    <Scene t={t} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.4);
      const times = wordTimes(b.text, b.a, b.b);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}><Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} /></div>;
    })}
    {!bare && hadith > 0 && <div style={{ position: "absolute", left: 80, right: 80, top: 560, opacity: hadith }}>
      <div style={{ padding: "54px 56px 46px", borderRadius: 8, background: "rgba(4,7,10,0.62)", border: "1px solid rgba(232,187,98,0.28)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <Words text={HADITH} t={t} at={34.7} size={41} times={hadithTimes} align="left" />
        <div style={{ marginTop: 34, fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: P(t, 50.4, 51.4) }}>Sahih Muslim 181a</div>
      </div>
    </div>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 64.5, 67.6)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 40, color: GOLD }}>Full essay: link in bio</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
