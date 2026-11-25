import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./chain2-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const CH2_FRAMES = 69 * 30;
export const VERSE_SH = 3.6, VERSE_AT = 51.75;
export const CH2Q_FRAMES = Math.round((69 + VERSE_SH) * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6", DIM = "#6b665c";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- word-timed captions (same look as Reel 1) ----------
type W = [string, number, number];
const NW = WORDS as unknown as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordTimes = (text: string, from: number, to: number): number[] => {
  const toks = text.replace(/\*/g, "").split(" ").filter(Boolean);
  let idx = NW.findIndex((w) => w[1] >= from - 0.3); const out: number[] = []; let last = from;
  for (const tk of toks) {
    let j = idx; while (j < NW.length && NW[j][1] <= to && norm(NW[j][0]) !== norm(tk)) j++;
    if (j < NW.length && NW[j][1] <= to) { out.push(NW[j][1]); last = NW[j][1]; idx = j + 1; } else { out.push(last + 0.15); last += 0.15; }
  }
  return out;
};
const Words: React.FC<{ text: string; t: number; times: number[]; size: number }> = ({ text, t, times, size }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.27, fontSize: size, lineHeight: 1.18 }}>
    {tokens.map((k, i) => { const p = P(t, times[i], times[i] + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>; })}
  </div>;
};
// captions: every spoken word, chunked from the word timestamps
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "showing"]);
const NOEND = new Set(["a", "the", "of", "to", "and"]);
const EMPH = new Set(["screamed", "begin", "beginning", "forensic", "precision", "red-shift", "expansion", "afterglow", "creation", "singular", "origin", "13.8", "billion", "eternal", "began", "cause", "time", "space", "powerful", "void", "willing", "will", "eternity", "temporality", "story", "part", "decide"]);
type Chunk = { a: number; b: number; text: string; times: number[]; size: number };
const CHUNKS: Chunk[] = (() => {
  const groups: number[][] = []; let cur: number[] = [];
  NW.forEach((w, i) => {
    cur.push(i);
    const nxt = i + 1 < NW.length ? norm(NW[i + 1][0]) : "";
    const endsSentence = /[.?!]$/.test(w[0]);
    const nextIsLastOfSentence = i + 2 < NW.length && /[.?!]$/.test(NW[i + 2][0]) && !/[.?!,:]$/.test(NW[i + 1][0]);
    const hard = /[.,:?!]$/.test(w[0]);
    const brk = hard || (cur.length >= 6 && !nextIsLastOfSentence && !NOEND.has(norm(w[0]))) || (cur.length >= 3 && BRK.has(nxt) && !NOEND.has(norm(w[0])));
    if (brk || i === NW.length - 1) { groups.push(cur); cur = []; }
    void endsSentence;
  });
  return groups.map((g, gi) => {
    const first = NW[g[0]], last = NW[g[g.length - 1]];
    const nextStart = gi + 1 < groups.length ? NW[groups[gi + 1][0]][1] : 1e9;
    const text = g.map((i) => (EMPH.has(norm(NW[i][0])) ? `*${NW[i][0]}*` : NW[i][0])).join(" ");
    const plain = g.map((i) => NW[i][0]).join(" ");
    const size = plain.length <= 14 ? 92 : plain.length <= 22 ? 82 : plain.length <= 30 ? 72 : plain.length <= 38 ? 64 : 58;
    return { a: first[1] - 0.08, b: Math.min(nextStart - 0.03, last[2] + 0.75), text, times: g.map((i) => NW[i][1]), size };
  });
})();

// ---------- drawing helpers ----------
const Link: React.FC<{ x: number; y: number; i: number; lit: number; op: number; z?: number; gold?: number }> = ({ x, y, i, lit, op, z = 1, gold = 0 }) => {
  const col = gold > 0.5 ? GOLD : lit > 0.5 ? PAPER : DIM;
  const even = ((i % 2) + 2) % 2 === 0;
  const glow = lit > 0.05 || gold > 0.05 ? `drop-shadow(0 0 ${6 + Math.max(lit, gold) * 12}px rgba(${gold > 0.5 ? "232,187,98" : "243,239,230"},${0.15 + Math.max(lit, gold) * 0.45}))` : "none";
  return <g opacity={op} style={{ filter: glow }} transform={`translate(${x} ${y}) scale(${z})`}>
    {even ? <rect x={-17} y={-30} width={34} height={60} rx={17} fill="none" stroke={col} strokeWidth={5} /> : <rect x={-6} y={-24} width={12} height={48} rx={6} fill={col} opacity={0.9} />}
  </g>;
};
const Draw: React.FC<{ d: string; k: number; col: string; w: number }> = ({ d, k, col, w }) => <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - k} />;
const Clock: React.FC<{ x: number; y: number; s: number; k: number; op: number; t: number; col: string }> = ({ x, y, s, k, op, t, col }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={{ filter: col === GOLD ? "drop-shadow(0 0 12px rgba(232,187,98,0.7))" : "none" }}>
    <circle r={110} fill="none" stroke={col} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} transform="rotate(-90)" />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 94} y1={-Math.cos(a) * 94} x2={Math.sin(a) * 106} y2={-Math.cos(a) * 106} stroke={col} strokeWidth={4} opacity={L(k, 0.5 + i * 0.03, 0.7 + i * 0.03)} />; })}
    <line x1={0} y1={0} x2={Math.sin(t * 2.4) * 80} y2={-Math.cos(t * 2.4) * 80} stroke={col} strokeWidth={5} strokeLinecap="round" opacity={L(k, 0.7, 0.95)} />
    <line x1={0} y1={0} x2={Math.sin(t * 0.2) * 52} y2={-Math.cos(t * 0.2) * 52} stroke={col} strokeWidth={7} strokeLinecap="round" opacity={L(k, 0.7, 0.95)} />
    <circle r={7} fill={col} opacity={L(k, 0.8, 1)} />
  </g>
);
const Cube: React.FC<{ x: number; y: number; s: number; k: number; op: number; col: string }> = ({ x, y, s, k, op, col }) => {
  const a = 100, h = a * 0.87;
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={{ filter: col === GOLD ? "drop-shadow(0 0 12px rgba(232,187,98,0.7))" : "none" }}>
    <Draw d={`M 0 ${-a} L ${h} ${-a / 2} L ${h} ${a / 2} L 0 ${a} L ${-h} ${a / 2} L ${-h} ${-a / 2} Z`} k={L(k, 0, 0.7)} col={col} w={5} />
    <Draw d={`M ${-h} ${-a / 2} L 0 0 L ${h} ${-a / 2}`} k={L(k, 0.5, 0.85)} col={col} w={5} />
    <Draw d={`M 0 0 L 0 ${a}`} k={L(k, 0.7, 1)} col={col} w={5} />
  </g>;
};
const Flare: React.FC<{ x: number; y: number; s: number; op: number; t: number; col: string }> = ({ x, y, s, op, t, col }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={{ filter: "drop-shadow(0 0 16px rgba(232,187,98,0.85))" }}>
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={Math.cos(a) * 38} y1={Math.sin(a) * 38} x2={Math.cos(a) * (84 + 22 * Math.sin(t * 7 + k * 1.3))} y2={Math.sin(a) * (84 + 22 * Math.sin(t * 7 + k * 1.3))} stroke={col} strokeWidth={4} strokeLinecap="round" opacity={0.85} />; })}
    <polygon points={Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 16 : 44; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(" ")} fill={col} />
  </g>
);
const Tag: React.FC<{ x: number; y: number; text: string; op: number; col?: string; size?: number }> = ({ x, y, text, op, col = GOLD, size = 26 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={size} letterSpacing={size * 0.4} fill={col} opacity={op}>{text}</text>
);

const GAL = Array.from({ length: 72 }, (_, i) => { const a = rnd(i + 3) * Math.PI * 2, r = 120 + Math.pow(rnd(i + 40), 0.7) * 420; return { a, r, s: 0.6 + rnd(i + 80) * 1.0, rot: rnd(i + 120) * 180 }; });
const CMB = Array.from({ length: 360 }, (_, i) => { const a = rnd(i + 7) * Math.PI * 2, r = Math.sqrt(rnd(i + 47)); return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: 9 + rnd(i + 97) * 34, g: rnd(i + 17), d: rnd(i + 207) }; });
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const BURST = Array.from({ length: 110 }, (_, i) => ({ a: rnd(i + 9) * Math.PI * 2, v: 160 + rnd(i + 59) * 900, len: 30 + rnd(i + 109) * 140 }));

export const ChainReel2: React.FC<{ bare?: boolean; verse?: boolean }> = ({ bare, verse }) => {
  // with the verse card, the base scenes run on "script time": it pauses at VERSE_AT while the card shows
  const f = useCurrentFrame(), tReal = f / 30, SH = verse ? VERSE_SH : 0;
  const t = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;
  const inVerse = verse && tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = verse ? L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05)) : 0;
  const vWords = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.6);
  const CX = 540, CY = 640;

  // ---- A: the point and the scream (0 - 4) ----
  const aOp = 1 - L(t, 3.2, 4.0);
  const hum = 6 + 2.4 * Math.sin(t * 9) + 10 * L(t, 0.5, 2.1);
  const bt = Math.max(0, t - 2.2);
  const flash = t >= 2.2 ? Math.max(0, 1 - bt / 0.5) : 0;

  // ---- B: the chain has a beginning (3.8 - 11.5) ----
  const bOp = L(t, 3.8, 4.4) * (1 - L(t, 10.9, 11.5));
  const CHAIN_N = 6, chainY = (i: number) => 290 + i * 118;
  const firstGold = P(t, 6.2, 6.7);
  const scan = P(t, 7.5, 10.2);
  const lock = P(t, 10.2, 10.6);

  // ---- C: galaxies (11.4 - 16.5) ----
  const cOp = L(t, 11.3, 11.8) * (1 - L(t, 16.0, 16.6));
  const E = P(t, 11.5, 14.6) * (1 - 0.9 * P(t, 15.0, 16.0));
  const cenGlow = P(t, 14.9, 16.0);

  // ---- D: afterglow (16 - 21) ----
  const dOp = L(t, 16.0, 16.5) * (1 - L(t, 20.3, 21.0));
  const afterglow = P(t, 18.9, 19.8) * (1 - 0.55 * P(t, 20.0, 20.8));

  // ---- E/F: the four things converge, erupt; the timeline ----
  const icons = [
    { x: 300, y: 470, a: 21.0, label: "MATTER" }, { x: 780, y: 470, a: 21.9, label: "ENERGY" },
    { x: 300, y: 820, a: 22.6, label: "SPACE" }, { x: 780, y: 820, a: 23.2, label: "TIME" },
  ];
  const conv = P(t, 23.9, 24.5);
  const erupt = t >= 24.5 ? t - 24.5 : -1;
  const eOp = L(t, 20.7, 21.0) * (1 - L(t, 24.45, 24.6));
  const TLX0 = 260, TLX1 = 960, TLY = 700;
  const tlOp = L(t, 25.0, 25.4) * (1 - L(t, 37.2, 37.9));
  const tlP = P(t, 25.2, 29.4);
  const pastOp = L(t, 25.4, 26.2) * (1 - L(t, 30.4, 31.6));
  const edgeFlare = P(t, 32.3, 33.0) * (1 - 0.6 * P(t, 33.4, 34.4));
  const slot = P(t, 36.2, 37.0);
  const count = 13.8 * L(t, 26.95, 29.2);

  // ---- G: the frame and the three outlines (37.5 - 50.6) ----
  const FX0 = 140, FX1 = 940, FY0 = 480, FY1 = 900, FCX = 540, FCY = 690;
  const gOp = L(t, 37.6, 38.0);
  const frameK = P(t, 37.7, 38.7);
  const clockK = P(t, 38.5, 39.4), clockUp = P(t, 39.6, 40.5);
  const cubeK = P(t, 41.5, 42.5), cubeUp = P(t, 43.3, 44.3);
  const flareIn = P(t, 47.3, 48.2), flareUp = P(t, 49.3, 50.2);
  const OUT_Y = 360;
  const conv2 = P(t, 50.2, 51.0);
  const outlineFade = 1 - conv2;
  const outX = (x0: number) => mix(x0, CX, conv2), outY = (y0: number) => mix(y0, 200, conv2);

  // ---- H: volitional (50.6 - 60.6) ----
  const gp = P(t, 50.4, 51.1);
  const gPulse = P(t, 50.9, 51.6) + P(t, 56.4, 57.1);
  const flat = L(t, 51.8, 52.5) * (1 - L(t, 60.4, 60.8));
  const beam = P(t, 56.5, 57.5);
  const lit = P(t, 57.0, 58.3);
  const ticks = L(t, 58.3, 60.5);

  // ---- I: pull back (60.7 - 64.4) ----
  const pb = P(t, 60.7, 63.2);
  const wS = mix(1, 0.3, pb), wCY = mix(FCY, 940, pb);
  const chainI = P(t, 61.6, 63.4);
  const end = L(t, 64.5, 65.3);
  const frameOpacity = gOp * (1 - L(t, 60.0, 60.1)) + 0;

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile(verse ? "chain2q-mix.wav" : "chain2-mix.wav")} volume={(fr) => interpolate(fr, [(verse ? CH2Q_FRAMES : CH2_FRAMES) - 60, verse ? CH2Q_FRAMES : CH2_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="cw"><stop offset="0%" stopColor={PAPER} stopOpacity={0.95} /><stop offset="100%" stopColor={PAPER} stopOpacity={0} /></radialGradient>
        <radialGradient id="room" cx="50%" cy="50%" r="60%"><stop offset="0%" stopColor={GOLD} stopOpacity={0.45} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* A: the point */}
      <g opacity={aOp}>
        <circle cx={CX} cy={CY} r={hum * 9} fill="url(#cw)" opacity={0.5 + 0.3 * L(t, 0, 2.1)} />
        {t < 2.2 && [0, 1, 2].map((k) => { const ph = ((t * 0.9 + k / 3) % 1); return <circle key={k} cx={CX} cy={CY} r={20 + ph * 130} fill="none" stroke={PAPER} strokeWidth={1.5} opacity={0.35 * (1 - ph) * L(t, 0.2, 1)} />; })}
        <circle cx={CX} cy={CY} r={hum} fill="#fff" />
        {t >= 2.2 && [0, 0.18, 0.4].map((d, k) => <circle key={k} cx={CX} cy={CY} r={Math.max(0, bt - d) * (900 + k * 200)} fill="none" stroke={k === 1 ? GOLD : PAPER} strokeWidth={5 - k} opacity={Math.max(0, 1 - Math.max(0, bt - d) / 1.3) * 0.8} />)}
        {t >= 2.2 && BURST.map((b, i) => { const r0 = b.v * bt * (1 - 0.25 * Math.min(1, bt / 1.5)); const o = Math.max(0, 1 - bt / 1.6); return <line key={i} x1={CX + Math.cos(b.a) * r0} y1={CY + Math.sin(b.a) * r0} x2={CX + Math.cos(b.a) * (r0 + b.len * o)} y2={CY + Math.sin(b.a) * (r0 + b.len * o)} stroke={i % 3 === 0 ? GOLD : PAPER} strokeWidth={2.4} strokeLinecap="round" opacity={o} />; })}
        <rect x={0} y={0} width={1080} height={1920} fill={PAPER} opacity={flash * 0.8} />
      </g>

      {/* B: the chain has a beginning */}
      <g opacity={bOp}>
        {Array.from({ length: CHAIN_N }, (_, i) => {
          const last = i === CHAIN_N - 1, op = P(t, 3.9 + i * 0.12, 4.5 + i * 0.12) * (0.55 + 0.45 * i / (CHAIN_N - 1));
          return <Link key={i} x={CX} y={chainY(i)} i={i} lit={0.6} op={op} z={1.6} gold={last ? firstGold : 0} />;
        })}
        <g opacity={firstGold}>
          <line x1={CX - 160 * firstGold} y1={chainY(CHAIN_N - 1) + 86} x2={CX + 160 * firstGold} y2={chainY(CHAIN_N - 1) + 86} stroke={GOLD} strokeWidth={3} />
          <circle cx={CX} cy={chainY(CHAIN_N - 1)} r={60 + 90 * P(t, 6.2, 7.0)} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.6 * (1 - P(t, 6.2, 7.0))} />
        </g>
        {scan > 0.01 && <g transform={`translate(${CX} ${chainY(CHAIN_N - 1)}) rotate(${t * 40})`} opacity={scan}>
          <circle r={mix(300, 140, scan)} fill="none" stroke={PAPER} strokeWidth={2} strokeDasharray="14 12" opacity={0.7} />
          {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-mix(300, 140, scan) - 16} x2={0} y2={-mix(300, 140, scan) + 18} stroke={GOLD} strokeWidth={4} transform={`rotate(${a})`} />)}
        </g>}
        {lock > 0.01 && <circle cx={CX} cy={chainY(CHAIN_N - 1)} r={140 + 60 * lock} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.8 * (1 - lock)} />}
        <Tag x={CX} y={chainY(CHAIN_N - 1) + 150} text="FIRST LINK" op={firstGold * 0.9} />
      </g>

      {/* C: galaxies flying apart */}
      <g opacity={cOp}>
        <circle cx={CX} cy={620} r={40 + 90 * cenGlow} fill="url(#cb)" opacity={0.15 + 0.7 * cenGlow} />
        {GAL.map((g, i) => {
          const rr = g.r * E, x = CX + Math.cos(g.a) * rr, y = 620 + Math.sin(g.a) * rr * 0.92;
          const col = E > 0.55 ? GOLD : PAPER, w = 5 + 7 * g.s * Math.min(1, E * 3);
          return <g key={i} transform={`translate(${x} ${y}) rotate(${g.rot})`} opacity={Math.min(1, 0.25 + E * 2)}>
            <circle r={w * 2.6} fill={E > 0.55 ? "url(#cb)" : "url(#cw)"} opacity={0.55} />
            <ellipse rx={w * 1.3} ry={w * 0.5} fill="none" stroke={col} strokeWidth={1.4} opacity={0.75} />
            <circle r={2.4} fill="#fff" />
          </g>;
        })}
        <Tag x={CX} y={200} text={E > 0.5 && t < 15 ? "MOVING APART" : "RUN IT BACK"} op={L(t, 12.0, 12.5) * (1 - L(t, 15.9, 16.3))} col={PAPER} size={24} />
      </g>

      {/* D: the afterglow */}
      <g opacity={dOp}>
        <ellipse cx={CX} cy={620} rx={470 + 40 * afterglow} ry={290 + 30 * afterglow} fill="url(#room)" opacity={0.25 + 0.6 * afterglow} />
        {CMB.map((c, i) => {
          const appear = L(t, 16.0 + c.d * 1.2, 16.0 + c.d * 1.2 + 0.9);
          const heat = 0.5 + 0.5 * Math.sin(t * 0.9 + c.g * 9);
          return <circle key={i} cx={CX + c.x * 420} cy={620 + c.y * 260} r={c.s * (0.8 + 0.3 * heat)} fill={c.g > 0.55 ? GOLD : PAPER} opacity={appear * (0.05 + 0.13 * c.g + 0.05 * heat + 0.08 * afterglow)} />;
        })}
        <ellipse cx={CX} cy={620} rx={420} ry={260} fill="none" stroke={PAPER} strokeWidth={1.5} opacity={0.4 * L(t, 16.2, 17)} />
        <Tag x={CX} y={300} text="THE FIRST LIGHT, STILL HERE" op={L(t, 16.6, 17.4)} size={22} />
      </g>

      {/* E: matter, energy, space, time -> one point -> eruption */}
      <g opacity={eOp}>
        {icons.map((ic, i) => {
          const p = P(t, ic.a, ic.a + 0.5), x = mix(ic.x, CX, conv), y = mix(ic.y, 650, conv);
          return <g key={i} transform={`translate(${x} ${y}) scale(${(0.6 + 0.4 * p) * (1 - 0.7 * conv)})`} opacity={p * (1 - 0.4 * conv)}>
            <circle r={72} fill="rgba(4,7,10,0.88)" stroke={PAPER} strokeWidth={2} opacity={0.85} />
            {i === 0 && [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <circle key={k} cx={Math.cos(k * 0.95) * (8 + k * 4.4)} cy={Math.sin(k * 0.95) * (8 + k * 4.4)} r={4.4} fill={PAPER} />)}
            {i === 1 && <polyline points="-40,12 -18,-20 0,14 20,-24 40,8" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
            {i === 2 && <g stroke={PAPER} strokeWidth={2.5} opacity={0.9}>{[-36, -12, 12, 36].map((v) => <g key={v}><line x1={v} y1={-40} x2={v} y2={40} /><line x1={-40} y1={v} x2={40} y2={v} /></g>)}</g>}
            {i === 3 && <g fill="none" stroke={PAPER} strokeWidth={4} strokeLinecap="round"><circle r={40} /><line x1={0} y1={0} x2={0} y2={-26} /><line x1={0} y1={0} x2={19} y2={9} /></g>}
            <Tag x={0} y={112} text={ic.label} op={1 - conv} col={PAPER} size={22} />
          </g>;
        })}
        <circle cx={CX} cy={650} r={20 + 60 * conv} fill="url(#cb)" opacity={conv} />
      </g>
      {erupt >= 0 && erupt < 1.6 && <g>
        {[0, 0.15].map((d, k) => <circle key={k} cx={TLX0} cy={TLY} r={Math.max(0, erupt - d) * 700} fill="none" stroke={k ? GOLD : PAPER} strokeWidth={4} opacity={Math.max(0, 1 - Math.max(0, erupt - d) / 1.2) * 0.8} />)}
        <rect x={0} y={0} width={1080} height={1920} fill={PAPER} opacity={Math.max(0, 1 - erupt / 0.4) * 0.7} />
      </g>}

      {/* timeline: origin, 13.8 billion years, the edge of time */}
      <g opacity={tlOp}>
        <g opacity={pastOp}>
          <line x1={0} y1={TLY} x2={TLX0 - 14} y2={TLY} stroke={DIM} strokeWidth={4} strokeDasharray="10 14" />
          <Tag x={100} y={TLY + 56} text="FOREVER?" op={1} col={DIM} size={20} />
        </g>
        <line x1={TLX0} y1={TLY} x2={mix(TLX0, TLX1, tlP)} y2={TLY} stroke={PAPER} strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 12 }, (_, i) => { const x = TLX0 + 58 * (i + 1); return x < mix(TLX0, TLX1, tlP) ? <line key={i} x1={x} y1={TLY - 12} x2={x} y2={TLY + 12} stroke={PAPER} strokeWidth={3} opacity={0.6} /> : null; })}
        <circle cx={TLX0} cy={TLY} r={26 + 60 * edgeFlare} fill="url(#cb)" opacity={0.6 + 0.4 * edgeFlare} />
        <circle cx={TLX0} cy={TLY} r={10} fill={GOLD} />
        {edgeFlare > 0.02 && edgeFlare < 0.98 && <circle cx={TLX0} cy={TLY} r={30 + 150 * edgeFlare} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.8 * (1 - edgeFlare)} />}
        <g opacity={slot}>
          <circle cx={130} cy={TLY} r={50} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="9 8" />
          <text x={130} y={TLY + 17} textAnchor="middle" fontFamily={serifI} fontSize={54} fill={GOLD}>?</text>
        </g>
        <g opacity={L(t, 26.9, 27.5)}>
          <text x={CX + 60} y={TLY - 150} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={150} fill={PAPER} style={{ filter: "drop-shadow(0 0 22px rgba(243,239,230,0.35))" }}>{count.toFixed(1)}</text>
          <Tag x={CX + 60} y={TLY - 86} text="BILLION YEARS" op={1} col={GOLD} size={26} />
        </g>
        <Tag x={TLX0} y={TLY + 56} text="ORIGIN" op={L(t, 26.0, 26.8) * (1 - L(t, 36.2, 36.8))} col={GOLD} size={20} />
      </g>

      {/* G + H + I: the frame, the three outlines, the gold point */}
      <g opacity={gOp}>
        <g transform={`translate(${CX} ${wCY}) scale(${wS}) translate(${-FCX} ${-FCY})`}>
          <rect x={FX0} y={FY0} width={FX1 - FX0} height={FY1 - FY0} rx={18} fill="rgba(11,18,24,0.55)" />
          <rect x={FX0} y={FY0} width={FX1 - FX0} height={FY1 - FY0} rx={18} fill="none" stroke={PAPER} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - frameK} opacity={0.8} />
          <rect x={FX0} y={FY0} width={FX1 - FX0} height={FY1 - FY0} rx={18} fill="url(#room)" opacity={lit * (1 - 0.35 * pb)} />
          <Tag x={FCX} y={FY1 - 24} text="THE UNIVERSE" op={frameK * 0.7} col={PAPER} size={22} />
          {/* inside: clock, cube, flare, each lifts out */}
          <Clock x={FCX} y={mix(FCY, OUT_Y, clockUp)} s={mix(1, 0.62, clockUp)} k={clockK} op={outlineFade} t={t} col={clockUp > 0.6 ? GOLD : PAPER} />
          <Cube x={mix(FCX, 540, cubeUp)} y={mix(FCY, OUT_Y, cubeUp)} s={mix(1, 0.62, cubeUp)} k={cubeK} op={outlineFade} col={cubeUp > 0.6 ? GOLD : PAPER} />
          <Flare x={FCX} y={mix(FCY, OUT_Y, flareUp)} s={flareIn * mix(1, 0.62, flareUp)} op={outlineFade} t={t} col={GOLD} />
        </g>
      </g>
      {/* outlines move to their resting places in world space: separate row above the frame */}
      <g opacity={gOp * outlineFade}>
        <Tag x={230} y={OUT_Y + 110} text="TIME" op={clockUp} col={PAPER} size={20} />
        <Tag x={540} y={OUT_Y + 110} text="SPACE" op={cubeUp} col={PAPER} size={20} />
        <Tag x={850} y={OUT_Y + 110} text="ENERGY" op={flareUp} col={PAPER} size={20} />
      </g>

      {/* the gold point, outside, looking in */}
      {gp > 0 && <g opacity={gp}>
        <circle cx={CX} cy={200} r={50 + 20 * gPulse} fill="url(#cb)" opacity={0.6 + 0.4 * Math.sin(Math.min(1, gPulse) * Math.PI)} />
        <circle cx={CX} cy={200} r={14} fill={GOLD} />
        {[P(t, 50.9, 51.9), P(t, 56.4, 57.4)].map((p, k) => p > 0 && p < 1 ? <circle key={k} cx={CX} cy={200} r={20 + p * 130} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.8 * (1 - p)} /> : null)}
        {beam > 0 && <g>
          <line x1={CX} y1={216} x2={CX} y2={mix(216, 480, beam)} stroke={GOLD} strokeWidth={4} style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.9))" }} opacity={1 - 0.7 * pb} />
        </g>}
      </g>}
      {/* a timeless state: one flat line, still, then time starts to tick */}
      <g opacity={flat}>
        <line x1={300} y1={290} x2={780} y2={290} stroke={PAPER} strokeWidth={3} opacity={0.7} />
        {Array.from({ length: 21 }, (_, i) => { const p = L(ticks, i / 21, i / 21 + 0.12); return p > 0 ? <line key={i} x1={300 + i * 24} y1={290 - 14 * p} x2={300 + i * 24} y2={290 + 14 * p} stroke={GOLD} strokeWidth={3} /> : null; })}
        <Tag x={CX + 210} y={332} text={ticks > 0.02 ? "TIME BEGINS" : "ETERNITY"} op={L(t, 52.2, 52.8)} col={ticks > 0.02 ? GOLD : PAPER} size={24} />
      </g>
      {/* I: the chain from the gold point down to the universe */}
      {chainI > 0 && <g>
        {[0, 1, 2, 3, 4].map((i) => <Link key={i} x={CX} y={290 + i * 138} i={i} lit={0.8} op={P(t, 61.6 + i * 0.15, 62.2 + i * 0.15) * (1 - L(t, 64.0, 64.4))} z={1.5} gold={0} />)}
      </g>}
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, c.b - 0.16, c.b], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "rgba(4,7,10,0.97)" }}>
      <div style={{ position: "absolute", left: 100, right: 100, top: 520, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${vWords})` }} />
        <div style={{ fontFamily: serif, fontWeight: 400, fontSize: 56, lineHeight: 1.32, color: PAPER, opacity: vWords, transform: `translateY(${(1 - vWords) * 24}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>
          His command is only when He intends a thing that He says to it, <span style={{ fontFamily: serifI, color: GOLD, fontSize: 84, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>&ldquo;Be,&rdquo;</span> and it is.
        </div>
        <div style={{ marginTop: 56, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: vWords }}>QUR&rsquo;AN &middot; 36:82</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 65.0, 69.0)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Next: the design in it.</div>
      <div style={{ position: "absolute", top: 1305, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.12em", color: "rgba(243,239,230,0.55)" }}>The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
