import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./chain5p-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const VERSE_SH = 5.0, STORM_AT = 47.22, STORM_D = 12.33, VERSE_AT = 59.9 + STORM_D;
export const CH5P_FRAMES = Math.round((81.0 + STORM_D + VERSE_SH) * 30);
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
    {tokens.map((k, i) => { const p = P(t, times[i] - 0.05, times[i] + 0.28);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 6}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>; })}
  </div>;
};
// captions: every spoken word, chunked from the word timestamps
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "showing", "is"]);
const NOEND = new Set(["a", "the", "of", "to", "and"]);
const EMPH = new Set(["pain", "why", "evil", "pixel", "panorama", "dot", "dark", "shadow", "light", "cruelty", "mercy", "same", "meaning", "resistance", "strength", "consciousness", "friction", "stakes", "significance", "suffering", "source"]);

type Chunk = { a: number; b: number; text: string; times: number[]; size: number };
const FUNC = new Set(["a", "an", "the", "of", "to", "and", "or", "is", "are", "that", "for", "with", "in", "on", "at", "by", "from", "who", "it", "its", "if", "but", "not", "than", "as", "be", "this", "where", "like", "might", "may", "also"]);
const CHUNKS: Chunk[] = (() => {
  const clean = (i: number) => NW[i][0].replace(/[“”]/g, "");
  const chars = (g: number[]) => g.map(clean).join(" ").length;
  const splitBig = (g: number[]): number[][] => {
    if (g.length <= 8 && chars(g) <= 46) return [g];
    let best = -1, bs = 1e9;
    for (let k = 3; k <= g.length - 3; k++) {
      const endsBad = FUNC.has(norm(NW[g[k - 1]][0]));
      const sc = Math.abs(k - g.length / 2) + (endsBad ? 4 : 0) - (BRK.has(norm(NW[g[k]][0])) ? 1.2 : 0);
      if (sc < bs) { bs = sc; best = k; }
    }
    return best < 0 ? [g] : [...splitBig(g.slice(0, best)), ...splitBig(g.slice(best))];
  };
  const groups: number[][] = [];
  let sent: number[] = [];
  const flush = () => {
    if (!sent.length) return;
    const clauses: number[][] = []; let cur: number[] = [];
    sent.forEach((i) => { cur.push(i); if (/,$/.test(NW[i][0])) { clauses.push(cur); cur = []; } });
    if (cur.length) clauses.push(cur);
    const pieces: number[][] = [];
    clauses.forEach((c) => splitBig(c).forEach((q) => pieces.push(q)));
    // never leave a one-word piece: join it to its neighbour in the same sentence
    for (let k = 0; k < pieces.length; k++) if (pieces[k].length < 2 && pieces.length > 1) {
      if (k > 0) { pieces[k - 1] = [...pieces[k - 1], ...pieces[k]]; pieces.splice(k, 1); k--; }
      else { pieces[1] = [...pieces[0], ...pieces[1]]; pieces.splice(0, 1); }
    }
    pieces.forEach((q) => groups.push(q)); sent = [];
  };
  NW.forEach((w, i) => { sent.push(i); if (/[.?!:]$/.test(w[0])) flush(); });
  flush();
  return groups.map((g, gi) => {
    const first = NW[g[0]], last = NW[g[g.length - 1]];
    const nextStart = gi + 1 < groups.length ? NW[groups[gi + 1][0]][1] : 1e9;
    const text = g.map((i) => (EMPH.has(norm(NW[i][0])) ? `*${NW[i][0]}*` : NW[i][0])).join(" ");
    const n = chars(g);
    const size = n <= 14 ? 92 : n <= 22 ? 82 : n <= 30 ? 72 : n <= 38 ? 64 : n <= 46 ? 58 : 54;
    return { a: first[1] - 0.08, b: Math.min(nextStart - 0.03, last[2] + 0.7), text, times: g.map((i) => NW[i][1]), size };
  });
})();

// ---------- drawing helpers ----------
const Tag: React.FC<{ x: number; y: number; text: string; op: number; col?: string; size?: number }> = ({ x, y, text, op, col = GOLD, size = 26 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={size} letterSpacing={size * 0.4} fill={col} opacity={op}>{text}</text>
);
const win = (t: number, a: number, b: number) => P(t, a, a + 0.5) * (1 - L(t, b, b + 0.3));
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const GRAIN = Array.from({ length: 160 }, (_, i) => ({ x: rnd(i + 21) * 1080, y: 120 + rnd(i + 221) * 900, r: 1 + rnd(i + 421) * 2.2, d: rnd(i + 621) }));
// the painting: a field of dots in world space (screen = 540 + wx*s, 560 + wy*s)
const PAINT = (() => {
  const out: { x: number; y: number; r: number; col: string; dark: boolean; o: number }[] = [];
  for (let j = -12; j <= 12; j++) for (let i = -18; i <= 18; i++) {
    if (i === 0 && j === 0) continue;
    const k = (i + 30) * 53 + (j + 30) * 17, x = i * 54 + (rnd(k) - 0.5) * 16, y = j * 54 + (rnd(k + 5) - 0.5) * 16;
    const b = 0.3 + 0.7 * Math.exp(-Math.pow(Math.hypot(x, y + 120) / 520, 2)), u = rnd(k + 9), dark = u < 0.13;
    const col = dark ? "#05080b" : b > 0.62 ? (u > 0.6 ? GOLD : "#fff3cf") : u > 0.55 ? "#5b86a8" : PAPER;
    out.push({ x, y, r: dark ? 11 : 6 + 6 * b, col, dark, o: dark ? 0.9 : 0.25 + 0.7 * b });
  }
  return out;
})();
const LINK = (cx: number, cy: number, o: number, col = GOLD, rot = 0) => (
  <rect x={cx - 24} y={cy - 38} width={48} height={76} rx={24} fill="none" stroke={col} strokeWidth={7} opacity={o} transform={`rotate(${rot} ${cx} ${cy})`} />
);

export const ChainReel5P: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30, SH = VERSE_SH;
  const tN = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;   // voice time (captions)
  const t = tN < STORM_AT ? tN : tN < STORM_AT + STORM_D ? STORM_AT : tN - STORM_D;      // scene time (the storm pauses it)
  const ts = tN - STORM_AT, stormO = L(tN, STORM_AT, STORM_AT + 0.4) * (1 - L(tN, STORM_AT + STORM_D - 0.4, STORM_AT + STORM_D));
  const inVerse = tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05));
  const a1 = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.4), a2 = P(tReal, VERSE_AT + 1.6, VERSE_AT + 2.5), aRef = P(tReal, VERSE_AT + 2.8, VERSE_AT + 3.5);
  const end = L(t, 78.0, 78.8);

  // S1-S4: the dot, the push-in, the shadow, the pull-back to the panorama (0 - 37.6)
  const sClose = interpolate(t, [24.6, 27.8], [2.6, 3.4], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sBack = P(t, 30.6, 32.6), sOut = P(t, 33.4, 36.4);
  const sA = mix(sClose, 2.4, sBack);
  const S = sOut > 0 ? 2.4 * Math.pow(0.5 / 2.4, sOut) : sA;
  const pulse = 1 + 0.03 * Math.sin(t * 2.2);
  const drift = Math.sin(t * 0.35) * 14, driftY = Math.cos(t * 0.27) * 10;
  const res = P(t, 29.4, 31.2), paintOp = P(t, 32.8, 34.4);
  const sc1 = L(t, 24.6, 25.2) * (1 - L(t, 36.9, 37.6));
  // S5: the same event, two views (37.2 - 52.2)
  const sc2 = L(t, 37.2, 37.9) * (1 - L(t, 51.6, 52.3)) * (1 - stormO);
  const spark = (t0: number) => P(t, t0, t0 + 0.3) * (1 - P(t, t0 + 0.3, t0 + 0.9));
  const cold = P(t, 40.0, 41.0), warm = P(t, 43.4, 44.6);
  // S6: shadow gives light shape; resistance gives strength a measure (52.3 - 60)
  const sc3 = L(t, 52.3, 52.9) * (1 - L(t, 55.8, 56.4));
  const sc3b = L(t, 56.1, 56.7) * (1 - L(t, 59.7, 60.1));
  const shade = P(t, 53.4, 55.0), bar = P(t, 57.0, 58.8);
  // S7: friction, stakes, choices (60.1 - 72.4)
  const sc4 = L(t, 60.1, 60.7) * (1 - L(t, 72.0, 72.6));
  const grow = P(t, 61.8, 64.9), rub = P(t, 66.2, 68.4), fork = P(t, 69.2, 71.0);
  // S8: no suffering, no significance, then the rise (72.4 - 79)
  const sc5 = L(t, 72.4, 73.0) * (1 - L(t, 78.4, 79.0));
  const flat = P(t, 72.6, 73.8), rise = P(t, 75.4, 77.6), bloom = P(t, 75.6, 78.0);

  const cx = 540;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("chain5p-mix.wav")} volume={(fr) => interpolate(fr, [CH5P_FRAMES - 60, CH5P_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="cc"><stop offset="0%" stopColor="#7fa6c8" stopOpacity={0.7} /><stop offset="100%" stopColor="#7fa6c8" stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.28} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <clipPath id="orb"><circle cx={540} cy={600} r={120} /></clipPath>
        <linearGradient id="beamg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="100%" stopColor="#e8bb62" stopOpacity={0.05} /></linearGradient>
        <clipPath id="orb2"><circle cx={770} cy={620} r={125} /></clipPath>
        <linearGradient id="abyss" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#04070a" stopOpacity={0} /><stop offset="100%" stopColor="#e0483c" stopOpacity={0.55} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {Array.from({ length: 34 }, (_, i) => { const sp = 0.012 + rnd(i + 3) * 0.02, y = 1500 - ((tN * sp * 1000 + rnd(i + 7) * 1700) % 1600), x = 80 + rnd(i + 11) * 920 + Math.sin(t * 0.8 + i) * 24;
        return <circle key={"e" + i} cx={x} cy={y} r={1.5 + rnd(i + 17) * 2.6} fill={i % 3 ? GOLD : PAPER} opacity={(0.1 + 0.28 * rnd(i + 23)) * (0.4 + 0.6 * L(t, 20, 40))} />; })}
      {/* B1: a small warm light, struck by cold pain (0 - 3.3) */}
      {(() => { const o = 1 - L(t, 3.0, 3.3), hit = (t0: number) => P(t, t0, t0 + 0.12) * (1 - P(t, t0 + 0.12, t0 + 0.5));
        const h = Math.max(hit(0.8), hit(1.5), hit(2.1)); const fl = 1 - 0.55 * h - 0.25 * P(t, 2.3, 3.0);
        return <g opacity={o} transform={`translate(540 640) scale(${0.97 + 0.03 * Math.min(1, t * 2)}) translate(-540 -640)`}>
          {Array.from({ length: 28 }, (_, i) => <circle key={i} cx={540 + Math.cos(i * 2.4) * (130 + rnd(i) * 360)} cy={640 + Math.sin(i * 2.4) * (130 + rnd(i) * 360)} r={2 + rnd(i + 4) * 3} fill={PAPER} opacity={0.12 + 0.18 * rnd(i + 8)} />)}
          <circle cx={540} cy={640} r={70 + 20 * Math.sin(t * 3)} fill="url(#cb)" opacity={0.75 * fl} />
          <circle cx={540} cy={640} r={17 - 6 * P(t, 2.3, 3.0)} fill="#fff3cf" opacity={fl + 0.2} />
          {[[0.8, 0], [1.5, 2], [2.1, 4]].map(([t0, k]) => Array.from({ length: 5 }, (_, j) => { const a = (j / 5) * Math.PI * 2 + k; const pts = [0, 1, 2, 3, 4].map((m) => { const r = 330 - m * 62; const jit = (rnd(j * 7 + m + k) - 0.5) * 38; return `${540 + Math.cos(a) * r - Math.sin(a) * jit},${640 + Math.sin(a) * r + Math.cos(a) * jit}`; });
            return <polyline key={t0 + "-" + j} points={pts.join(" ")} fill="none" stroke="#9fc4e4" strokeWidth={4} strokeLinecap="round" opacity={hit(t0) * 0.95} style={{ filter: "drop-shadow(0 0 8px rgba(127,166,200,0.9))" }} />; }))}
          <Tag x={cx} y={985} text="A CHILD IN PAIN" op={P(t, 0.3, 0.9)} col={PAPER} />
        </g>; })()}

      {/* B2: all-powerful, all-good, and the question (3.2 - 8.3) */}
      {(() => { const o = L(t, 3.2, 3.6) * (1 - L(t, 7.9, 8.3)), a = 0.22 + 0.78 * P(t, 4.0, 4.8), b = 0.22 + 0.78 * P(t, 5.2, 6.0), q = P(t, 6.5, 7.2), qd = P(t, 3.3, 4.0);
        return <g opacity={o} transform={`translate(540 640) scale(${0.93 + 0.07 * Math.min(1, o * 1.6)}) translate(-540 -640)`}>
          <circle cx={290} cy={470} r={120 + 30 * Math.sin(t * 2)} fill="url(#cb)" opacity={0.7 * a} />
          <circle cx={290} cy={470} r={mix(20, 62, a)} fill="none" stroke={GOLD} strokeWidth={5} opacity={a} />
          <circle cx={290} cy={470} r={mix(10, 28, a)} fill="#fff3cf" opacity={a} />
          {[0, 1, 2].map((k) => { const u = ((t - 4.2) * 0.6 + k / 3) % 1; return t > 4.2 ? <circle key={k} cx={290} cy={470} r={62 + 150 * u} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.5 * (1 - u) * a} /> : null; })}
          <circle cx={790} cy={470} r={120} fill="url(#warm)" opacity={0.9 * b} />
          <circle cx={790} cy={470} r={mix(10, 44, b)} fill="#ffe1a8" opacity={b} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={790 + Math.cos(i * 0.785 + t) * 58} y1={470 + Math.sin(i * 0.785 + t) * 58} x2={790 + Math.cos(i * 0.785 + t) * (58 + 34 * b)} y2={470 + Math.sin(i * 0.785 + t) * (58 + 34 * b)} stroke="#ffe1a8" strokeWidth={3} opacity={0.6 * b} />)}
          <Tag x={290} y={630} text="ALL-POWERFUL" op={a} size={22} />
          <Tag x={790} y={630} text="ALL-GOOD" op={b} size={22} />
          <line x1={290} y1={600} x2={mix(290, 540, q)} y2={mix(600, 840, q)} stroke={PAPER} strokeWidth={2} strokeDasharray="8 10" opacity={0.45 * Math.max(q, qd * 0.5)} />
          <line x1={790} y1={600} x2={mix(790, 540, q)} y2={mix(600, 840, q)} stroke={PAPER} strokeWidth={2} strokeDasharray="8 10" opacity={0.45 * q} />
          <circle cx={540} cy={860} r={12} fill={PAPER} opacity={0.4 + 0.4 * Math.abs(Math.sin(t * 9 + Math.sin(t * 3)))} />
          <Tag x={cx} y={330} text="THE SOURCE" op={win(t, 3.4, 4.1) * qd} col={PAPER} />
          <text x={540} y={760} textAnchor="middle" fontFamily={serifI} fontSize={160 * (0.6 + 0.4 * q) + 8 * Math.sin(t * 6) * q} fill={GOLD} opacity={q} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.6))" }}>?</text>
        </g>; })()}

      {/* B3: an old question, asked for thousands of years (8.1 - 13.1) */}
      {(() => { const o = L(t, 8.1, 8.5) * (1 - L(t, 12.7, 13.1)), u = Math.max(0, t - 8.1), off = u * (140 + 90 * u);
        return <g opacity={o} transform={`translate(540 640) scale(${0.93 + 0.07 * Math.min(1, o * 1.6)}) translate(-540 -640)`}>
          <line x1={0} y1={700} x2={1080} y2={700} stroke={PAPER} strokeWidth={3} opacity={0.5} />
          {Array.from({ length: 40 }, (_, i) => { const x = 1200 - ((off + i * 60) % 2400); const big = i % 5 === 0;
            return x > -20 && x < 1100 ? <line key={i} x1={x} y1={700 - (big ? 34 : 16)} x2={x} y2={700 + (big ? 34 : 16)} stroke={big ? GOLD : PAPER} strokeWidth={big ? 4 : 2} opacity={0.6} /> : null; })}
          {Array.from({ length: 7 }, (_, i) => { const x = 1300 - ((off * (0.5 + 0.12 * i) + i * 330) % 1700); const y = 420 + (i % 4) * 90;
            return <text key={i} x={x} y={y} fontFamily={serifI} fontSize={90 + (i % 3) * 30} fill={GOLD} opacity={0.18 + 0.2 * ((i * 3) % 4) / 3} textAnchor="middle">?</text>; })}
          <circle cx={540} cy={700} r={14} fill="#fff3cf" /><circle cx={540} cy={700} r={64} fill="url(#cb)" opacity={0.5} />
          <Tag x={cx} y={400} text="THE PROBLEM OF EVIL" op={win(t, 8.8, 11.2)} col={PAPER} />
          <Tag x={cx} y={400} text="FOR THOUSANDS OF YEARS" op={P(t, 11.4, 12.0)} />
        </g>; })()}

      {/* B4: a limited frame, a pixel, the panorama (13 - 19) */}
      {(() => { const o = L(t, 13.0, 13.4) * (1 - L(t, 18.6, 19.0)), shr = P(t, 14.6, 16.6), exp = P(t, 17.1, 18.4);
        const w = exp > 0 ? mix(70, 1700, exp) : mix(760, 70, shr), h = exp > 0 ? mix(70, 1500, exp) : mix(560, 70, shr);
        const x0 = 540 - w / 2, y0 = 640 - h / 2;
        return <g opacity={o}>
          {Array.from({ length: 63 }, (_, i) => <circle key={i} cx={100 + (i % 9) * 110} cy={190 + Math.floor(i / 9) * 110} r={9} fill={i % 3 ? PAPER : GOLD} opacity={0.2 + 0.45 * exp} />)}
          <path fillRule="evenodd" d={`M 0 0 H 1080 V 1920 H 0 Z M ${x0} ${y0} h ${w} v ${h} h ${-w} Z`} fill="#04070a" opacity={0.93 * (1 - 0.9 * exp)} />
          {[[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M ${x + sx * 46} ${y} H ${x} V ${y + sy * 46}`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={1 - exp} />)}
          {shr > 0.9 && exp < 0.2 && <rect x={x0} y={y0} width={w} height={h} fill={GOLD} opacity={0.9} style={{ filter: "drop-shadow(0 0 18px rgba(232,187,98,0.8))" }} />}
          <Tag x={cx} y={985} text="A LIMITED FRAME" op={win(t, 13.6, 15.4)} col={PAPER} />
          <Tag x={cx} y={985} text="A PIXEL" op={win(t, 16.0, 17.1)} />
          <Tag x={cx} y={985} text="THE PANORAMA" op={win(t, 17.4, 18.4)} col={PAPER} />
        </g>; })()}

      {/* B5: a canvas a thousand miles wide, a single dot one inch away (19 - 24.9) */}
      {(() => { const o = L(t, 19.0, 19.4) * (1 - L(t, 24.5, 24.9)), sc = 4200 * (1 - P(t, 19.2, 22.0)), dotIn = P(t, 22.0, 22.8), yo = P(t, 22.5, 23.3);
        return <g opacity={o}>
          <rect x={mix(-2460, -2460, 1) + sc * 0 + (-sc) * 0 + sc - 4200 + 4200 - sc * 0} y={380} width={6000} height={360} fill="rgba(11,18,24,0.55)" stroke={PAPER} strokeWidth={3} opacity={0.6 * (1 - dotIn)} />
          {Array.from({ length: 30 }, (_, i) => { const x = ((i * 90 + sc * 1.0) % 2700) - 300; return <g key={i} opacity={0.6 * (1 - dotIn)}><line x1={x} y1={800} x2={x} y2={i % 5 === 0 ? 770 : 785} stroke={PAPER} strokeWidth={2} /><circle cx={x} cy={560} r={7} fill={i % 4 ? PAPER : GOLD} opacity={0.5} /></g>; })}
          <text x={cx} y={470} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={64} fill={PAPER} opacity={P(t, 19.9, 20.6) * (1 - dotIn)}>1,000 miles</text>
          <circle cx={540} cy={560} r={260} fill="url(#cc)" opacity={0.28 * dotIn} />
          <ellipse cx={540} cy={560} rx={156} ry={156} fill="#020406" stroke={PAPER} strokeWidth={3} opacity={dotIn} />
          <circle cx={290} cy={560} r={60} fill="url(#cb)" opacity={0.8 * yo} /><circle cx={290} cy={560} r={14} fill="#fff3cf" opacity={yo} />
          <line x1={304} y1={560} x2={384} y2={560} stroke={GOLD} strokeWidth={3} opacity={yo} /><line x1={384} y1={540} x2={384} y2={580} stroke={GOLD} strokeWidth={3} opacity={yo} />
          <Tag x={cx} y={985} text="A THOUSAND MILES WIDE" op={win(t, 20.0, 21.8)} col={PAPER} />
          <Tag x={cx} y={985} text="YOU, ONE INCH AWAY" op={win(t, 22.4, 24.4)} />
        </g>; })()}

      {/* S1-S4 */}
      <g opacity={sc1}>
                <g transform={`translate(${540 + drift * (1 - sOut)} ${560 + driftY * (1 - sOut)}) scale(${S * pulse})`}>
          {PAINT.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.col} stroke={d.dark ? PAPER : "none"} strokeWidth={d.dark ? 1.4 : 0} opacity={d.o * paintOp * (d.dark ? 0.9 : 1)} />)}
          {t > 24.6 && t < 30 && [0, 1, 2].map((k) => { const u = ((t * 0.32 + k / 3) % 1); return <circle key={k} cx={0} cy={0} r={60 + 150 * u} fill="none" stroke={PAPER} strokeWidth={2.2 / Math.max(1, S * 0.6)} opacity={0.5 * (1 - u) * (1 - L(t, 26, 29))} />; })}
          <circle cx={0} cy={0} r={90} fill="url(#cc)" opacity={0.35 * (1 - res) * (0.6 + 0.4 * Math.sin(t * 2.2))} />
          <ellipse cx={0} cy={20 * res} rx={60} ry={60 * (1 - 0.45 * res)} fill="#020406" stroke={PAPER} strokeWidth={1.6} opacity={0.95} />
          {res > 0.01 && <g opacity={res}>
            <circle cx={0} cy={-135} r={150} fill="url(#cb)" opacity={0.8} />
            <circle cx={0} cy={-135} r={40} fill="#fff3cf" />
            {[-1, 0, 1].map((k) => <line key={k} x1={k * 20} y1={-90} x2={k * 46} y2={-8} stroke={GOLD} strokeWidth={2} opacity={0.4} />)}
          </g>}
        </g>
        <Tag x={cx} y={985} text="DARK" op={win(t, 26.0, 27.9)} col={PAPER} />
        <Tag x={cx} y={985} text="A SHADOW THAT SHAPES THE LIGHT" op={win(t, 29.6, 32.4)} size={22} />
        <Tag x={cx} y={985} text="A PIXEL" op={win(t, 33.2, 34.4)} col={PAPER} />
        <Tag x={cx} y={985} text="THE PANORAMA" op={P(t, 35.0, 35.8) * sc1} />
      </g>

      {/* S5: the same injection, seen two ways */}
      {(() => { const syr = (x: number, y: number, k: number, col: string) => <g transform={`translate(${x} ${y}) rotate(45) translate(${-230 + 170 * k} 0)`} opacity={0.95}>
          <rect x={-130} y={-15} width={130} height={30} rx={7} fill="rgba(11,18,24,0.8)" stroke={col} strokeWidth={3} />
          <line x1={-130} y1={0} x2={-185 + 40 * k} y2={0} stroke={col} strokeWidth={4} /><rect x={-205 + 40 * k} y={-24} width={20} height={48} rx={5} fill={col} />
          <line x1={0} y1={0} x2={78} y2={0} stroke={col} strokeWidth={4} strokeLinecap="round" />
          {[-100, -75, -50, -25].map((m) => <line key={m} x1={m} y1={-15} x2={m} y2={-6} stroke={col} strokeWidth={2} />)}
        </g>;
        const push = (t0: number) => P(t, t0, t0 + 0.5) * (1 - P(t, t0 + 0.7, t0 + 1.3));
        const k = Math.max(push(38.4), push(47.0)), hit = Math.max(spark(38.8), spark(47.4));
        return <g opacity={sc2} transform={`translate(540 960) scale(${0.93 + 0.07 * Math.min(1, sc2 * 1.6)}) translate(-540 -960)`}>
          <rect x={70} y={400} width={440} height={460} rx={20} fill="rgba(11,18,24,0.5)" stroke={cold > 0.3 ? "#7fa6c8" : PAPER} strokeWidth={3} opacity={0.5} />
          <rect x={570} y={400} width={440} height={460} rx={20} fill="rgba(11,18,24,0.5)" stroke={warm > 0.3 ? GOLD : PAPER} strokeWidth={3} opacity={0.5 + 0.3 * warm} style={{ filter: warm > 0.3 ? "drop-shadow(0 0 16px rgba(232,187,98,0.5))" : "none" }} />
          <Tag x={290} y={370} text="THE CHILD" op={P(t, 37.6, 38.3)} col="#7fa6c8" size={24} />
          <Tag x={790} y={370} text="THE PARENT" op={P(t, 37.9, 38.6)} size={24} />
          {/* child: the same needle is a sharp pain */}
          <circle cx={290} cy={660} r={mix(16, 11, cold)} fill="#c9d8e6" opacity={0.95 - 0.35 * hit} />
          <circle cx={290} cy={660} r={40 + 100 * cold} fill="url(#cc)" opacity={0.85 * cold} />
          {[0, 1, 2, 3, 4, 5].map((i) => <polyline key={i} points={[0, 1, 2, 3].map((m) => `${290 + Math.cos(i * 1.05 + 0.4) * (28 + m * 34) + (m % 2 ? 7 : -7)},${660 + Math.sin(i * 1.05 + 0.4) * (28 + m * 34)}`).join(" ")} fill="none" stroke="#9fc4e4" strokeWidth={3} strokeLinecap="round" opacity={0.8 * cold * (0.6 + 0.4 * Math.sin(t * 14 + i))} />)}
          {syr(290, 640, k, "#9fc4e4")}
          {/* parent: the same needle is a cure */}
          <circle cx={790} cy={660} r={mix(14, 18, warm)} fill="#ffe1a8" />
          <circle cx={790} cy={660} r={50 + 130 * warm} fill="url(#cb)" opacity={0.85 * warm} />
          {[0, 1, 2].map((i) => { const u = ((t - 43.8) * 0.55 + i / 3) % 1; return warm > 0.2 ? <g key={i} opacity={warm * (1 - u) * 0.9}><rect x={790 - 4} y={600 - u * 110 - 14} width={8} height={28} rx={2} fill={GOLD} /><rect x={790 - 14} y={600 - u * 110 - 4} width={28} height={8} rx={2} fill={GOLD} /></g> : null; })}
          {syr(790, 640, k, GOLD)}
          <Tag x={290} y={920} text="CRUELTY" op={P(t, 42.0, 42.7)} col="#7fa6c8" size={24} />
          <Tag x={790} y={920} text="MERCY" op={P(t, 46.0, 46.7)} size={24} />
          <Tag x={cx} y={290} text="THE SAME EVENT" op={win(t, 47.6, 50.4)} col={PAPER} />
          <Tag x={cx} y={290} text="DIFFERENT MEANINGS" op={P(t, 50.6, 51.2)} />
        </g>; })()}

      {/* S5b: the storm and the tree (a nest lost, a forest lit) */}
      {stormO > 0.01 && (() => { const TREEC = "#5f8f86", BARK = "#b39a72", RAIN = "#9fc4e4";
        const o1 = L(ts, 0, 0.3) * (1 - L(ts, 2.1, 2.5)), o2 = L(ts, 2.2, 2.6) * (1 - L(ts, 6.0, 6.4)), o3 = L(ts, 6.2, 6.8);
        const tilt = 40 * P(ts, 0.8, 2.0), lift = P(ts, 0.9, 2.1), flash = Math.max(0, 1 - Math.abs(ts - 0.85) * 5), scat = P(ts, 3.7, 5.2), beam = P(ts, 7.6, 8.8), gr = P(ts, 9.6, 11.6);
        const tree = (x: number, y: number, k: number, ang: number, op: number, col = TREEC) => <g opacity={op} transform={`rotate(${ang} ${x} ${y})`}>
          <line x1={x} y1={y} x2={x} y2={y - 170 * k} stroke={BARK} strokeWidth={9 * k} strokeLinecap="round" />
          {[[0, -215, 70], [-40, -185, 52], [42, -190, 54], [-18, -250, 46], [24, -248, 44]].map(([dx, dy, r], i) => <circle key={i} cx={x + dx * k} cy={y + (dy + 30) * k} r={r * k} fill={col} opacity={0.92} />)}
        </g>;
        const rain = (o: number, dir = 1) => Array.from({ length: 54 }, (_, i) => { const x = rnd(i + 2) * 1300 - 100, y = ((ts * 1100 + rnd(i + 9) * 2000) % 2000) - 120; return <line key={i} x1={x} y1={y} x2={x - 22 * dir} y2={y + 70} stroke={RAIN} strokeWidth={2} opacity={0.35 * o} />; });
        return <g opacity={stormO}>
          <rect x={0} y={0} width={1080} height={1920} fill="#04070a" opacity={0.7} />
          {/* 1: a storm uproots a tree */}
          <g opacity={o1}>
            {[[220, 250, 150], [420, 220, 190], [640, 250, 170], [830, 230, 160], [540, 300, 150]].map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(ts * 1.2 + i) * 18} cy={y} r={r} fill="#1b2733" opacity={0.85} />)}
            {rain(o1)}
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${60 + i * 60} ${480 + i * 70} Q ${400} ${440 + i * 90} ${1020} ${520 + i * 80}`} fill="none" stroke={PAPER} strokeWidth={2.5} opacity={0.18 + 0.12 * Math.sin(ts * 8 + i)} strokeDasharray="60 40" strokeDashoffset={-ts * 300} />)}
            <line x1={150} y1={860} x2={930} y2={860} stroke={PAPER} strokeWidth={4} opacity={0.4} />
            {[-1, 1].map((d, i) => [0, 1, 2].map((m) => <path key={i + "-" + m} d={`M 540 860 q ${d * (40 + m * 28)} ${-20 - lift * 50} ${d * (70 + m * 40)} ${10 - lift * (40 + m * 12)}`} fill="none" stroke={BARK} strokeWidth={5} strokeLinecap="round" opacity={0.2 + 0.7 * lift} />))}
            {tree(540, 860, 1, tilt, 1)}
            <polyline points="610,150 570,290 612,300 560,470 590,480 540,640" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" opacity={flash} style={{ filter: "drop-shadow(0 0 16px #bcd8ff)" }} />
            <Tag x={cx} y={985} text="A STORM UPROOTS A TREE" op={P(ts, 0.2, 0.8)} col={PAPER} size={22} />
          </g>
          {/* 2: the nest is destroyed */}
          <g opacity={o2}>
            {rain(o2)}
            <rect x={0} y={0} width={1080} height={1920} fill="#e0483c" opacity={0.1 * P(ts, 4.8, 5.4)} />
            <line x1={150} y1={880} x2={930} y2={880} stroke={PAPER} strokeWidth={4} opacity={0.35} />
            {Array.from({ length: 22 }, (_, i) => { const th = (i / 21) * Math.PI, bx = 540 + Math.cos(th) * 105, by = 700 + Math.sin(th) * 55, ang = (th * 180) / Math.PI + 90 + (rnd(i) - 0.5) * 40;
              const dx = (rnd(i + 3) - 0.5) * 520 * scat, dy = (120 + 130 * rnd(i + 8)) * scat * scat * 1.8;
              return <line key={i} x1={bx + dx - 34 * Math.cos((ang * Math.PI) / 180)} y1={by + dy - 34 * Math.sin((ang * Math.PI) / 180)} x2={bx + dx + 34 * Math.cos((ang * Math.PI) / 180)} y2={by + dy + 34 * Math.sin((ang * Math.PI) / 180)} stroke={BARK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${scat * (rnd(i + 5) - 0.5) * 220} ${bx + dx} ${by + dy})`} opacity={1 - 0.3 * scat} />; })}
            <ellipse cx={540} cy={700} rx={110} ry={26} fill="none" stroke={BARK} strokeWidth={6} opacity={1 - scat} />
            <Tag x={cx} y={985} text="THE NEST" op={win(ts, 2.7, 3.7)} col={PAPER} size={24} />
            <Tag x={cx} y={985} text="DISASTER" op={P(ts, 4.9, 5.5)} col={RAIN} size={26} />
          </g>
          {/* 3: the forest, light through the gap, new life */}
          <g opacity={o3}>
            <polygon points="480,0 600,0 800,900 280,900" fill="url(#beamg)" opacity={0.85 * beam} />
            {[100, 240, 390, 700, 850, 990].map((x, i) => tree(x, 900, 0.9 + (i % 3) * 0.12, 0, 0.5 * (1 - 0.2 * beam), "#3f6670"))}
            <line x1={430} y1={885} x2={660} y2={875} stroke={BARK} strokeWidth={14} strokeLinecap="round" opacity={0.7} />
            <line x1={120} y1={900} x2={960} y2={900} stroke={PAPER} strokeWidth={4} opacity={0.35} />
            {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={440 + rnd(i) * 200 + Math.sin(ts * 1.5 + i) * 20} cy={((300 + rnd(i + 4) * 600 - ts * 40) % 600) + 260} r={2 + rnd(i + 7) * 3} fill="#fff3cf" opacity={0.7 * beam} />)}
            {[470, 540, 620].map((x, i) => { const k = Math.max(0, Math.min(1, gr * 1.3 - i * 0.12)); return <g key={i} opacity={k}>
              <path d={`M ${x} 898 C ${x} ${850 - 30 * k} ${x - 6} ${820 - 50 * k} ${x} ${780 - 70 * k}`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
              <ellipse cx={x - 22 * k} cy={820 - 40 * k} rx={22 * k} ry={9 * k} fill={GOLD} transform={`rotate(-25 ${x - 22 * k} ${820 - 40 * k})`} /><ellipse cx={x + 22 * k} cy={800 - 50 * k} rx={22 * k} ry={9 * k} fill={GOLD} transform={`rotate(25 ${x + 22 * k} ${800 - 50 * k})`} />
              <circle cx={x} cy={780 - 70 * k} r={34 * k} fill="url(#cb)" opacity={0.7} /></g>; })}
            <Tag x={cx} y={985} text="THE FOREST" op={win(ts, 6.7, 7.7)} col={PAPER} size={24} />
            <Tag x={cx} y={985} text="SUNLIGHT" op={win(ts, 7.9, 9.4)} />
            <Tag x={cx} y={985} text="NEW LIFE" op={P(ts, 10.2, 10.9)} />
          </g>
          <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={0.22 * flash} />
        </g>; })()}

      {/* S6: a flat disc versus a shaded sphere */}
      <g opacity={sc3} transform={`translate(540 960) scale(${0.93 + 0.07 * Math.min(1, sc3 * 1.6)}) translate(-540 -960)`}>
        <circle cx={310} cy={620} r={125} fill="#d9d3c4" />
        <circle cx={770} cy={620} r={190} fill="url(#cb)" opacity={0.45} />
        <circle cx={770} cy={620} r={125} fill="#fff3cf" />
        <circle cx={770 + 200 - 150 * shade} cy={620 + 28} r={125} fill="#04070a" clipPath="url(#orb2)" opacity={0.92 * shade} />
        <circle cx={770} cy={620} r={125} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.5 * shade} />
        <Tag x={310} y={840} text="NO SHADOW" op={P(t, 52.8, 53.5)} col={PAPER} size={20} />
        <Tag x={770} y={840} text="SHADOW GIVES SHAPE" op={P(t, 54.2, 54.9)} size={18} />
        <Tag x={310} y={880} text="NO SHAPE" op={P(t, 53.2, 53.9)} col={PAPER} size={20} />
      </g>
      {/* S6b: a gauge that only reads when something pushes back */}
      {(() => { const m = 0.04 + 0.84 * P(t, 57.8, 59.3), ang = Math.PI * (1 - m), push = P(t, 57.6, 59.0), blk = P(t, 57.0, 57.6);
        return <g opacity={sc3b} transform={`translate(540 960) scale(${0.93 + 0.07 * Math.min(1, sc3b * 1.6)}) translate(-540 -960)`}>
          <path d="M 340 560 A 200 200 0 0 1 740 560" fill="none" stroke={PAPER} strokeWidth={6} opacity={0.55} />
          {Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - i / 10); return <line key={i} x1={540 + Math.cos(a) * 178} y1={560 - Math.sin(a) * 178} x2={540 + Math.cos(a) * 200} y2={560 - Math.sin(a) * 200} stroke={PAPER} strokeWidth={3} opacity={0.6} />; })}
          <line x1={540} y1={560} x2={540 + Math.cos(ang) * 168} y2={560 - Math.sin(ang) * 168} stroke={GOLD} strokeWidth={6} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.8))" }} />
          <circle cx={540} cy={560} r={14} fill={GOLD} />
          <Tag x={540} y={640} text="STRENGTH" op={0.9} col={PAPER} size={22} />
          <rect x={150 + 130 * push} y={770} width={420} height={70} rx={14} fill={GOLD} opacity={0.92} style={{ filter: "drop-shadow(0 0 14px rgba(232,187,98,0.6))" }} />
          <g opacity={blk} transform={`translate(${(1 - blk) * 80} 0)`}><rect x={700} y={730} width={170} height={150} rx={10} fill="rgba(11,18,24,0.85)" stroke={PAPER} strokeWidth={4} /><Tag x={785} y={815} text="WEIGHT" op={0.9} col={PAPER} size={18} /></g>
          <Tag x={cx} y={950} text="NOTHING TO MEASURE" op={win(t, 56.3, 57.0)} col={PAPER} size={20} />
          <Tag x={cx} y={950} text="RESISTANCE GIVES A MEASURE" op={P(t, 58.2, 58.9)} size={20} />
        </g>; })()}

      {/* S7: awareness, choose, grow, become, friction, stakes, choices */}
      {(() => { const seg = (a0: number, b0: number) => L(t, a0, a0 + 0.3) * (1 - L(t, b0 - 0.3, b0));
        const g = P(t, 63.6, 64.8), mv = P(t, 62.6, 63.2), fk = P(t, 62.3, 62.8), star = P(t, 64.6, 65.4), roll = P(t, 65.8, 68.6), br = P(t, 68.8, 70.4), ch = P(t, 70.6, 71.6);
        const bump = (x: number) => 800 - 22 * Math.abs(Math.sin(x * 0.045)) - 10 * Math.sin(x * 0.19);
        const ox = mix(180, 900, roll), oy = bump(ox) - 40;
        return <g opacity={sc4} transform={`translate(540 960) scale(${0.93 + 0.07 * Math.min(1, sc4 * 1.6)}) translate(-540 -960)`}>
          {/* awareness */}
          <g opacity={seg(60.1, 62.4)}>
            <circle cx={540} cy={640} r={80} fill="url(#cb)" opacity={0.8} /><circle cx={540} cy={640} r={16} fill="#fff3cf" />
            {[0, 1, 2].map((k) => { const u = ((t - 60.3) * 0.5 + k / 3) % 1; return <circle key={k} cx={540} cy={640} r={30 + 300 * u} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.6 * (1 - u)} />; })}
            <Tag x={cx} y={330} text="CONSCIOUSNESS" op={P(t, 60.4, 61.1)} />
          </g>
          {/* choose: a fork, the point takes one branch */}
          <g opacity={seg(62.3, 63.7)}>
            <path d="M 540 860 L 540 720" stroke={PAPER} strokeWidth={5} fill="none" opacity={0.6} />
            <path d="M 540 720 Q 540 600 350 540" stroke={PAPER} strokeWidth={5} fill="none" opacity={0.4} />
            <path d="M 540 720 Q 540 600 730 540" stroke={mv > 0.5 ? GOLD : PAPER} strokeWidth={5} fill="none" opacity={0.4 + 0.6 * mv} style={{ filter: mv > 0.5 ? "drop-shadow(0 0 10px rgba(232,187,98,0.8))" : "none" }} />
            <circle cx={mix(540, 730, mv)} cy={mix(860 - 140 * fk, 540, mv)} r={20} fill="#fff3cf" /><circle cx={mix(540, 730, mv)} cy={mix(860 - 140 * fk, 540, mv)} r={60} fill="url(#cb)" opacity={0.7} />
            <Tag x={cx} y={330} text="CHOOSE" op={0.95} col={PAPER} />
          </g>
          {/* grow: a sprout */}
          <g opacity={seg(63.5, 64.7)}>
            <line x1={300} y1={860} x2={780} y2={860} stroke={PAPER} strokeWidth={4} opacity={0.4} />
            <path d="M 540 860 C 540 760 520 680 540 560" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${g} 1`} style={{ filter: "drop-shadow(0 0 8px rgba(232,187,98,0.7))" }} />
            {[[760, -1], [700, 1], [640, -1], [590, 1]].map(([y, d], i) => <ellipse key={i} cx={540 + d * 46 * Math.min(1, g * 1.4)} cy={y as number} rx={44 * Math.max(0, g * 1.5 - i * 0.25)} ry={18 * Math.max(0, g * 1.5 - i * 0.25)} fill={GOLD} opacity={0.85} transform={`rotate(${(d as number) * -28} ${540 + (d as number) * 46} ${y})`} />)}
            <Tag x={cx} y={330} text="GROW" op={0.95} col={PAPER} />
          </g>
          {/* become: the small light turns into a star */}
          <g opacity={seg(64.5, 65.9)}>
            <circle cx={540} cy={620} r={60 + 160 * star} fill="url(#cb)" opacity={0.9 * star} />
            {Array.from({ length: 16 }, (_, i) => <line key={i} x1={540 + Math.cos(i * 0.3927) * 40} y1={620 + Math.sin(i * 0.3927) * 40} x2={540 + Math.cos(i * 0.3927) * (40 + (i % 2 ? 130 : 230) * star)} y2={620 + Math.sin(i * 0.3927) * (40 + (i % 2 ? 130 : 230) * star)} stroke={GOLD} strokeWidth={3} opacity={0.8 * star} />)}
            <circle cx={540} cy={620} r={mix(12, 36, star)} fill="#fff3cf" />
            <Tag x={cx} y={330} text="BECOME" op={0.95} />
          </g>
          {/* friction: rough ground throws sparks and makes light */}
          <g opacity={seg(65.7, 68.8)}>
            <polyline points={Array.from({ length: 49 }, (_, i) => `${90 + i * 18},${bump(90 + i * 18)}`).join(" ")} fill="none" stroke={PAPER} strokeWidth={5} strokeLinejoin="round" opacity={0.6} />
            <circle cx={ox} cy={oy} r={60 + 80 * roll} fill="url(#cb)" opacity={0.5 + 0.4 * roll} /><circle cx={ox} cy={oy} r={26} fill="#fff3cf" />
            {Array.from({ length: 16 }, (_, i) => { const u = (roll * 6 + i * 0.13) % 1; return <circle key={i} cx={ox - 20 - u * 70 + (rnd(i) - 0.5) * 20} cy={oy + 30 - u * 90 * (0.4 + rnd(i + 3))} r={3.5 * (1 - u)} fill={GOLD} opacity={0.95 * (1 - u)} />; })}
            <Tag x={cx} y={330} text="FRICTION MAKES LIGHT" op={P(t, 66.3, 67.0)} col={PAPER} size={24} />
          </g>
          {/* stakes: a narrow bridge over a real drop */}
          <g opacity={seg(68.7, 70.7)}>
            <rect x={0} y={760} width={1080} height={260} fill="url(#abyss)" opacity={0.9} />
            <line x1={80} y1={700} x2={1000} y2={700} stroke={PAPER} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
            <circle cx={mix(180, 700, br)} cy={676} r={18} fill="#fff3cf" /><circle cx={mix(180, 700, br)} cy={676} r={56} fill="url(#cb)" opacity={0.6} />
            <Tag x={cx} y={330} text="STAKES ARE REAL" op={P(t, 69.0, 69.7)} col={PAPER} />
          </g>
          {/* choices: one path to light, one to the dark */}
          <g opacity={seg(70.5, 72.5)}>
            <path d="M 160 760 L 520 760" stroke={PAPER} strokeWidth={6} opacity={0.6} />
            <path d="M 520 760 Q 640 760 760 560 L 920 470" stroke={ch > 0.5 ? GOLD : PAPER} strokeWidth={7} fill="none" opacity={0.5 + 0.5 * ch} style={{ filter: ch > 0.5 ? "drop-shadow(0 0 10px rgba(232,187,98,0.8))" : "none" }} />
            <path d="M 520 760 Q 700 760 800 900 L 920 1000" stroke={PAPER} strokeWidth={6} fill="none" opacity={0.3} strokeDasharray="10 12" />
            <circle cx={920} cy={470} r={90} fill="url(#cb)" opacity={0.8 * ch} />
            <circle cx={mix(160, 600, ch)} cy={mix(760, 740, ch) - 6} r={18} fill="#fff3cf" />
            <Tag x={cx} y={330} text="CHOICES MATTER" op={P(t, 70.8, 71.5)} />
          </g>
        </g>; })()}

      {/* S8: a flat world, then the rise */}
      <g opacity={sc5} transform={`translate(540 960) scale(${0.93 + 0.07 * Math.min(1, sc5 * 1.6)}) translate(-540 -960)`}>
        <circle cx={cx} cy={780} r={160 + 1500 * bloom} fill="url(#warm)" opacity={0.95 * bloom} />
        <path d={`M 90 760 Q 400 ${760 - 60 * rise} ${540} ${760 - 280 * rise} T 990 ${760 - 120 * rise}`} stroke={rise > 0.2 ? GOLD : PAPER} strokeWidth={5} fill="none" opacity={flat * (0.45 + 0.5 * rise)} />
        <g opacity={flat}>
          <circle cx={mix(250, 540, rise)} cy={mix(745, 480, rise)} r={mix(20, 60, rise)} fill="url(#cb)" opacity={0.3 + 0.6 * rise} />
          <circle cx={mix(250, 540, rise)} cy={mix(745, 480, rise)} r={mix(10, 17, rise)} fill={rise > 0.3 ? "#fff3cf" : PAPER} />
        </g>
        <Tag x={cx} y={400} text="NO SUFFERING" op={win(t, 73.4, 75.0)} col={PAPER} />
        <Tag x={cx} y={400} text="NO SIGNIFICANCE" op={win(t, 75.0, 76.6) * (1 - rise)} col={PAPER} />
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (tN < c.a - 0.02 || tN > c.b + 0.02) return null;
      const o = interpolate(tN, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={tN} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "#04070a" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${a1})` }} />
        <div dir="rtl" style={{ fontFamily: arabic, fontSize: 74, lineHeight: 1.85, color: GOLD, textShadow: "0 0 36px rgba(232,187,98,0.4)", opacity: a1, transform: `translateY(${(1 - a1) * 22}px)` }}>فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا<br />إِنَّ مَعَ ٱلْعُسْرِ يُسْرًۭا</div>
        <div style={{ marginTop: 36, fontFamily: serif, fontWeight: 400, fontSize: 54, lineHeight: 1.3, color: PAPER, opacity: a2, transform: `translateY(${(1 - a2) * 22}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>For indeed, with <span style={{ fontFamily: serifI, color: GOLD, fontSize: 64, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>hardship</span> [will be] <span style={{ fontFamily: serifI, color: GOLD, fontSize: 64 }}>ease.</span> Indeed, with hardship [will be] ease.</div>
        <div style={{ marginTop: 60, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: aRef }}>QUR&rsquo;AN &middot; 94:5&ndash;6</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 79.0, 82.0)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1260, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.12em", color: "rgba(243,239,230,0.55)" }}>The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
