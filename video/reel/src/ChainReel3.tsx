import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./chain3-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const VERSE_SH = 3.6, VERSE_AT = 69.05;
export const CH3_FRAMES = Math.round((77 + VERSE_SH) * 30);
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
const EMPH = new Set(["cause", "intelligence", "specificity", "chance", "stars", "collapses", "carbon", "impossible", "order", "specification", "explanation", "coded", "information", "hieroglyphics", "program", "symphony", "principle", "supreme", "another", "120", "twenty"]);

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
const Tag: React.FC<{ x: number; y: number; text: string; op: number; col?: string; size?: number }> = ({ x, y, text, op, col = GOLD, size = 26 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={size} letterSpacing={size * 0.4} fill={col} opacity={op}>{text}</text>
);
const Dial: React.FC<{ y: number; k: number; label: string; op: number; hot?: number }> = ({ y, k, label, op, hot = 0 }) => (
  <g opacity={op}>
    <Tag x={540} y={y - 46} text={label} op={1} col={GOLD} size={26} />
    <line x1={200} y1={y} x2={880} y2={y} stroke={PAPER} strokeWidth={3} opacity={0.55} />
    {Array.from({ length: 21 }, (_, i) => <line key={i} x1={200 + i * 34} y1={y - (i % 5 === 0 ? 14 : 8)} x2={200 + i * 34} y2={y + (i % 5 === 0 ? 14 : 8)} stroke={PAPER} strokeWidth={2} opacity={0.4} />)}
    <circle cx={540 + k * 340} cy={y} r={22 + 10 * hot} fill="url(#cb)" opacity={0.5 + 0.4 * hot} />
    <circle cx={540 + k * 340} cy={y} r={13} fill={GOLD} />
  </g>
);
const Helix: React.FC<{ cx: number; cy: number; h: number; amp: number; t: number; gold: number; op: number }> = ({ cx, cy, h, amp, t, gold, op }) => {
  const N = 64, pts = Array.from({ length: N + 1 }, (_, i) => { const y = cy - h / 2 + (i / N) * h; const ph = y * 0.021 + t * 1.1; return { y, a: Math.sin(ph) * amp, d: Math.cos(ph) }; });
  const col = gold > 0.5 ? GOLD : PAPER;
  return <g opacity={op} style={{ filter: gold > 0.05 ? `drop-shadow(0 0 ${6 + 16 * gold}px rgba(232,187,98,${0.3 + 0.5 * gold}))` : "none" }}>
    {pts.map((p, i) => i % 3 === 0 ? <line key={"r" + i} x1={cx - p.a} y1={p.y} x2={cx + p.a} y2={p.y} stroke={col} strokeWidth={2.4} opacity={0.2 + 0.4 * Math.abs(p.d)} /> : null)}
    <polyline points={pts.map((p) => `${cx + p.a},${p.y}`).join(" ")} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" />
    <polyline points={pts.map((p) => `${cx - p.a},${p.y}`).join(" ")} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
  </g>;
};
const LETTERS = "ATGC";
const COLS = Array.from({ length: 8 }, (_, c) => Array.from({ length: 14 }, (_, r) => LETTERS[Math.floor(rnd(c * 31 + r * 7 + 3) * 4)]));
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const FIELD = Array.from({ length: 40 }, (_, i) => ({ x: 190 + rnd(i + 5) * 700, y: 500 + rnd(i + 55) * 370, r: 3 + rnd(i + 95) * 5, d: rnd(i + 135) }));
const DUST = Array.from({ length: 70 }, (_, i) => ({ x: 120 + rnd(i + 7) * 840, y: 330 + rnd(i + 77) * 620, tx: 0, ty: 0 }));
const RING = Array.from({ length: 24 }, (_, i) => ({ a: (i / 24) * Math.PI * 2 }));
const GLYPHS = [
  "M -18 0 Q 0 -16 18 0 Q 0 16 -18 0 M 0 -5 L 0 5",             // eye
  "M -16 10 L -6 -10 L 4 10 L 14 -10",                           // zigzag water
  "M -14 12 L 0 -14 L 14 12 M -8 2 L 8 2",                        // arrowhead
  "M -14 -12 L 14 -12 M 0 -12 L 0 14 M -10 14 L 10 14",          // pillar
  "M -12 12 Q -12 -12 8 -12 Q 14 -12 14 -4 M 14 -4 L 4 4 L 14 12", // bird-ish curve
];

export const ChainReel3: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30, SH = VERSE_SH;
  // base scenes run on "script time": it pauses at VERSE_AT while the verse card shows
  const t = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;
  const inVerse = tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05));
  const vWords = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.6);
  const end = L(t, 72.9, 73.7);

  // S1: a cause is one thing, intelligence is another (0.1 - 4.8)
  const s1 = L(t, 0.1, 0.6) * (1 - L(t, 4.3, 4.9));
  const link1 = P(t, 3.0, 3.8);
  // S2: specificity annihilates chance (4.8 - 11.5)
  const s2 = L(t, 4.8, 5.3) * (1 - L(t, 10.9, 11.6));
  const snap = P(t, 8.6, 10.2), boom = P(t, 9.7, 10.4);
  // S3: gravity (11.5 - 21)
  const s3 = L(t, 11.5, 12.0) * (1 - L(t, 20.7, 21.2));
  const weak = P(t, 13.7, 15.8) * (1 - P(t, 16.2, 16.6));
  const strong = P(t, 17.0, 20.0);
  const gk = -0.16 * weak + 0.16 * P(t, 16.8, 17.6);
  // S4: carbon (21 - 29)
  const s4 = L(t, 21.0, 21.5) * (1 - L(t, 28.5, 29.0));
  const nudge = P(t, 23.4, 24.4), dis = P(t, 25.0, 27.7);
  // S5: expansion rate, 1 in 10^120 (29 - 35)
  const s5 = L(t, 28.9, 29.4) * (1 - L(t, 34.7, 35.2));
  const zeros = L(t, 32.4, 34.4);
  // S6: order vs specification (34.8 - 41.9)
  const s6 = L(t, 34.8, 35.3) * (1 - L(t, 41.4, 41.9));
  const specLit = P(t, 37.0, 37.8), qm = P(t, 39.7, 40.5);
  // S7: the cell and its code (41.7 - 49.5)
  const s7 = L(t, 41.7, 42.2) * (1 - L(t, 49.0, 49.5));
  const cellOpen = P(t, 42.0, 43.6);
  // S8: three strikes (49.2 - 62)
  const s8 = L(t, 49.2, 49.7) * (1 - L(t, 61.8, 62.4));
  const cardIn = [P(t, 49.4, 50.2), P(t, 54.1, 54.9), P(t, 58.0, 58.8)];
  const strike = [P(t, 53.0, 53.5), P(t, 57.0, 57.5), P(t, 60.6, 61.1)];
  // S9/S10: the helix, the question, the answer (62 - 73.5)
  const s9 = L(t, 62.0, 62.6) * (1 - L(t, 73.0, 73.5));
  const ring = P(t, 66.9, 68.2), solid = P(t, 70.6, 71.4), gp = P(t, 69.3, 70.1), line = P(t, 70.6, 71.6);

  const cx = 540;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("chain3-mix.wav")} volume={(fr) => interpolate(fr, [CH3_FRAMES - 60, CH3_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="cw"><stop offset="0%" stopColor={PAPER} stopOpacity={0.95} /><stop offset="100%" stopColor={PAPER} stopOpacity={0} /></radialGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* S1: cause, and the question mark beside it */}
      <g opacity={s1}>
        <circle cx={300} cy={650} r={64} fill="url(#cb)" opacity={0.55 + 0.25 * Math.sin(t * 3)} />
        <circle cx={300} cy={650} r={15} fill={GOLD} />
        <Tag x={300} y={780} text="CAUSE" op={P(t, 0.4, 1.0)} />
        <g opacity={P(t, 2.2, 3.0)}>
          <circle cx={780} cy={650} r={74} fill="none" stroke={PAPER} strokeWidth={3} strokeDasharray="10 9" opacity={0.8} />
          <text x={780} y={672} textAnchor="middle" fontFamily={serifI} fontSize={70} fill={GOLD}>?</text>
          <Tag x={780} y={780} text="INTELLIGENCE" op={1} col={PAPER} size={22} />
        </g>
        <line x1={380} y1={650} x2={mix(380, 690, link1)} y2={650} stroke={GOLD} strokeWidth={3} strokeDasharray="8 10" opacity={0.8} />
      </g>

      {/* S2: chance dust snaps into a precise pattern */}
      <g opacity={s2}>
        {DUST.map((d, i) => { const k = (i % 24), ang = RING[k].a, rr = 150 + 150 * Math.floor(i / 24) / 3 * 1.6;
          const tx = cx + Math.cos(ang) * rr, ty = 640 + Math.sin(ang) * rr * 0.9, s = P(t, 8.6 + (i % 7) * 0.2, 9.6 + (i % 7) * 0.2);
          return <circle key={i} cx={mix(d.x, tx, s)} cy={mix(d.y, ty, s)} r={3.5 + 2 * s} fill={s > 0.9 ? GOLD : PAPER} opacity={0.35 + 0.55 * s} />; })}
        {boom > 0.01 && boom < 0.99 && <circle cx={cx} cy={640} r={80 + 600 * boom} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.8 * (1 - boom)} />}
        <Tag x={cx} y={290} text={snap > 0.5 ? "SPECIFICITY" : "CHANCE"} op={L(t, 5.6, 6.2)} col={snap > 0.5 ? GOLD : PAPER} size={26} />
      </g>

      {/* S3: gravity, a fraction either way */}
      <g opacity={s3}>
        <Dial y={400} k={gk} label="GRAVITY" op={1} hot={Math.max(weak, strong)} />
        <rect x={160} y={480} width={760} height={420} rx={18} fill="rgba(11,18,24,0.5)" stroke={PAPER} strokeWidth={2} opacity={0.6} />
        {FIELD.map((s, i) => { const px = mix(s.x, cx, strong * strong), py = mix(s.y, 690, strong * strong);
          return <circle key={i} cx={px} cy={py} r={s.r * (1 + 0.5 * strong)} fill={i % 4 === 0 ? GOLD : PAPER} opacity={(0.9 * (1 - weak) + 0.1) * (0.7 + 0.3 * Math.sin(t * 3 + i)) * (1 - 0.4 * strong)} style={{ filter: "drop-shadow(0 0 6px rgba(243,239,230,0.7))" }} />; })}
        {strong > 0.8 && <circle cx={cx} cy={690} r={30 + 40 * Math.sin(P(t, 19.4, 20.6) * Math.PI)} fill="url(#cb)" opacity={0.8} />}
        <Tag x={cx} y={700} text="NO STARS" op={weak > 0.7 ? 0.9 : 0} col={PAPER} size={30} />
        <Tag x={cx} y={940} text={strong > 0.6 ? "COLLAPSE" : ""} op={strong} col={GOLD} size={24} />
      </g>

      {/* S4: carbon */}
      <g opacity={s4}>
        <Dial y={400} k={0.07 * nudge} label="STRONG NUCLEAR FORCE" op={1} hot={nudge * (1 - dis)} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2, b = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2, R = 150;
          const ox = Math.cos(a) * R, oy = Math.sin(a) * R, ex = Math.cos(b) * R, ey = Math.sin(b) * R;
          const dx = Math.cos(a + 0.6 * (rnd(i + 9) - 0.5)) * 260 * dis, dy = Math.sin(a + 0.6 * (rnd(i + 9) - 0.5)) * 260 * dis;
          return <g key={i} opacity={1 - 0.9 * dis}>
            <line x1={cx + ox + dx} y1={720 + oy + dy} x2={cx + ex + dx * 0.4} y2={720 + ey + dy * 0.4} stroke={PAPER} strokeWidth={5} strokeLinecap="round" opacity={1 - dis} />
            <circle cx={cx + ox + dx} cy={720 + oy + dy} r={15} fill={i % 2 ? PAPER : GOLD} />
          </g>; })}
        <Tag x={cx} y={940} text="CARBON" op={P(t, 22.4, 23.2) * (1 - P(t, 27.4, 27.9))} col={PAPER} size={28} />
        <Tag x={cx} y={940} text="IMPOSSIBLE" op={P(t, 27.7, 28.3)} col={GOLD} size={28} />
      </g>

      {/* S5: one part in 10^120 */}
      <g opacity={s5}>
        <Dial y={400} k={0} label="EXPANSION RATE" op={1} hot={P(t, 31.3, 32.0)} />
        <circle cx={540} cy={400} r={50 + 20 * P(t, 31.4, 32.2)} fill="none" stroke={GOLD} strokeWidth={3} opacity={P(t, 31.4, 32.0) * 0.8} />
        <text x={150} y={640} fontFamily={serif} fontWeight={600} fontSize={96} fill={PAPER} opacity={P(t, 32.0, 32.6)}>1</text>
        {Array.from({ length: 120 }, (_, i) => { const c = i % 12, r = Math.floor(i / 12), on = zeros > i / 120;
          return on ? <text key={i} x={230 + c * 62} y={610 + r * 34} fontFamily={sans} fontWeight={500} fontSize={30} fill={i > 112 ? GOLD : PAPER} opacity={0.55 + 0.35 * (i / 120)}>0</text> : null; })}
        <text x={cx} y={1000} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={26} letterSpacing={9} fill={GOLD} opacity={L(t, 33.9, 34.5)}>ONE PART IN 10<tspan dy={-14} fontSize={18}>120</tspan></text>
      </g>

      {/* S6: order versus specification */}
      <g opacity={s6}>
        <rect x={70} y={440} width={440} height={420} rx={18} fill="rgba(11,18,24,0.5)" stroke={PAPER} strokeWidth={2} opacity={0.5 - 0.3 * specLit} />
        <rect x={570} y={440} width={440} height={420} rx={18} fill="rgba(11,18,24,0.5)" stroke={specLit > 0.5 ? GOLD : PAPER} strokeWidth={3} opacity={0.5 + 0.5 * specLit} style={{ filter: specLit > 0.3 ? "drop-shadow(0 0 18px rgba(232,187,98,0.6))" : "none" }} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={110 + (i % 6) * 66} cy={500 + Math.floor(i / 6) * 72} r={11} fill={PAPER} opacity={0.65 - 0.3 * specLit} />)}
        {Array.from({ length: 30 }, (_, i) => <text key={i} x={610 + (i % 6) * 66} y={512 + Math.floor(i / 6) * 72} fontFamily={sans} fontWeight={600} fontSize={32} fill={specLit > 0.5 ? GOLD : PAPER} opacity={0.5 + 0.5 * specLit}>{LETTERS[Math.floor(rnd(i * 5 + 2) * 4)]}</text>)}
        <Tag x={290} y={420} text="ORDER" op={P(t, 35.0, 35.8)} col={PAPER} size={26} />
        <Tag x={790} y={420} text="SPECIFICATION" op={P(t, 36.7, 37.5)} col={GOLD} size={26} />
        <text x={cx} y={1000} textAnchor="middle" fontFamily={serifI} fontSize={110} fill={GOLD} opacity={qm} style={{ filter: "drop-shadow(0 0 20px rgba(232,187,98,0.6))" }}>?</text>
      </g>

      {/* S7: the code in the cell */}
      <g opacity={s7}>
        <circle cx={cx} cy={660} r={mix(520, 320, cellOpen)} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.5 * (1 - L(t, 43.4, 44.2))} />
        <Helix cx={cx} cy={660} h={620} amp={110} t={t} gold={P(t, 47.6, 48.6)} op={cellOpen} />
        {[0, 1, 2].map((k) => COLS[k].map((ch, r) => { const y = 340 + ((r * 48 - t * 40 + k * 17) % 672 + 672) % 672; return <text key={k + "-" + r} x={200 - k * 60} y={y} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={26} fill={PAPER} opacity={0.18 + 0.2 * (k === 0 ? 1 : 0.5)}>{ch}</text>; }))}
        {[3, 4, 5].map((k) => COLS[k].map((ch, r) => { const y = 340 + ((r * 48 - t * 40 + k * 23) % 672 + 672) % 672; return <text key={k + "-" + r} x={880 + (k - 3) * 60} y={y} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={26} fill={PAPER} opacity={0.18 + 0.2 * (k === 3 ? 1 : 0.5)}>{ch}</text>; }))}
        <Tag x={cx} y={300} text="CODED INFORMATION" op={P(t, 43.7, 44.4)} />
        <g opacity={P(t, 47.2, 48.0)}>
          <rect x={90} y={880} width={260} height={110} rx={10} fill="rgba(11,18,24,0.7)" stroke={PAPER} strokeWidth={2} opacity={0.7} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={112} y1={906 + i * 22} x2={112 + 150 - (i % 2) * 50 + i * 10} y2={906 + i * 22} stroke={PAPER} strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
          <Tag x={220} y={1030} text="OPERATING SYSTEM" op={1} col={PAPER} size={18} />
        </g>
      </g>

      {/* S8: three things we never explain away */}
      <g opacity={s8}>
        {[0, 1, 2].map((i) => {
          const y = 290 + i * 250, o = cardIn[i] * (i < 2 && cardIn[i + 1] > 0.1 ? 1 - 0.55 * cardIn[i + 1] : 1);
          return <g key={i} opacity={o} transform={`translate(0 ${(1 - cardIn[i]) * 40})`}>
            <rect x={90} y={y} width={900} height={200} rx={16} fill="rgba(11,18,24,0.65)" stroke={PAPER} strokeWidth={2} opacity={0.6} />
            {i === 0 && GLYPHS.map((g, k) => <path key={k} d={g} transform={`translate(${150 + k * 74} ${y + 100}) scale(1.25)`} fill="none" stroke={PAPER} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />)}
            {i === 1 && [0, 1, 2].map((r) => <text key={r} x={130} y={y + 70 + r * 44} fontFamily={sans} fontWeight={500} fontSize={34} letterSpacing={5} fill={PAPER} opacity={0.85}>{["01101001 00101", "10010110 11010", "01011010 00110"][r]}</text>)}
            {i === 2 && <g>{[0, 1, 2, 3, 4].map((r) => <line key={r} x1={130} y1={y + 56 + r * 22} x2={470} y2={y + 56 + r * 22} stroke={PAPER} strokeWidth={2} opacity={0.6} />)}
              {[0, 1, 2, 3, 4].map((n) => <g key={n}><ellipse cx={170 + n * 66} cy={y + 150 - ((n * 7) % 5) * 22 + 8} rx={14} ry={10} fill={PAPER} transform={`rotate(-18 ${170 + n * 66} ${y + 150 - ((n * 7) % 5) * 22 + 8})`} /><line x1={182 + n * 66} y1={y + 148 - ((n * 7) % 5) * 22} x2={182 + n * 66} y2={y + 96 - ((n * 7) % 5) * 22} stroke={PAPER} strokeWidth={3} /></g>)}</g>}
            <Tag x={770} y={y + 118} text={["WIND EROSION", "RANDOM BIT FLIPS", "COINCIDENCE"][i]} op={1} col={GOLD} size={i === 1 ? 24 : 28} />
            <line x1={610} y1={y + 108} x2={610 + 320 * strike[i]} y2={y + 108} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
          </g>; })}
      </g>

      {/* S9 + S10: the code, the question, the answer */}
      <g opacity={s9}>
        <Helix cx={cx} cy={720} h={560} amp={105} t={t} gold={P(t, 69.6, 71.6)} op={1} />
        <circle cx={cx} cy={720} r={345} fill="none" stroke={solid > 0.5 ? GOLD : PAPER} strokeWidth={solid > 0.5 ? 4 : 3} strokeDasharray={solid > 0.5 ? "none" : "12 12"} pathLength={1} opacity={ring * (1 - 0.1 * solid) * 0.85} />
        <text x={cx} y={690} textAnchor="middle" fontFamily={serifI} fontSize={0} fill={GOLD}>?</text>
        <text x={cx} y={330} textAnchor="middle" fontFamily={serifI} fontSize={96} fill={GOLD} opacity={ring * (1 - L(t, 69.0, 69.6))}>?</text>
        {gp > 0.01 && <g opacity={gp}>
          <circle cx={cx} cy={250} r={60 + 12 * Math.sin(t * 4)} fill="url(#cb)" opacity={0.7} />
          <circle cx={cx} cy={250} r={14} fill={GOLD} />
          <line x1={cx} y1={266} x2={cx} y2={mix(266, 440, line)} stroke={GOLD} strokeWidth={4} style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.9))" }} opacity={line} />
          <Tag x={cx} y={180} text="SUPREME INTELLIGENCE" op={P(t, 70.6, 71.6)} size={24} />
        </g>}
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "rgba(4,7,10,0.97)" }}>
      <div style={{ position: "absolute", left: 100, right: 100, top: 520, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${vWords})` }} />
        <div style={{ fontFamily: serif, fontWeight: 400, fontSize: 56, lineHeight: 1.32, color: PAPER, opacity: vWords, transform: `translateY(${(1 - vWords) * 24}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>
          &hellip;and has created each thing and <span style={{ fontFamily: serifI, color: GOLD, fontSize: 70, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>determined it</span> with [precise] determination.
        </div>
        <div style={{ marginTop: 56, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: vWords }}>QUR&rsquo;AN &middot; 25:2</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 73.0, 77.0)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Next: the thinker in the equation.</div>
      <div style={{ position: "absolute", top: 1305, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.12em", color: "rgba(243,239,230,0.55)" }}>The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
