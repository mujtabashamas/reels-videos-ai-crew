import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./s3intro-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const VERSE_SH = 5.4, VERSE_AT = 47.6;
export const S3I_FRAMES = Math.round((60.5 + VERSE_SH) * 30);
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
  const n = tokens.length, CW = 0.55, MAXW = 900;
  const len = (x: number, y: number) => tokens.slice(x, y).map((k) => k.w).join(" ").length;
  let lines: [number, number][] = [[0, n]];
  const oneLine = Math.floor(MAXW / (CW * len(0, n)));
  if (len(0, n) * CW * size > MAXW && (oneLine < 56 || n < 2) && n >= 4) {
    let best = Math.floor(n / 2), bs = 1e9;
    for (let k = 2; k <= n - 2; k++) { const sc = Math.abs(len(0, k) - len(k, n)) + (FUNC_END.has(norm(tokens[k - 1].w)) ? 6 : 0); if (sc < bs) { bs = sc; best = k; } }
    lines = [[0, best], [best, n]];
  }
  const sz = Math.min(size, Math.floor(MAXW / (CW * Math.max(...lines.map(([x, y]) => len(x, y))))));
  return <div style={{ fontSize: sz, lineHeight: 1.2 }}>
    {lines.map(([x, y], li) => <div key={li} style={{ display: "flex", justifyContent: "center", columnGap: sz * 0.27 }}>
      {tokens.slice(x, y).map((k, j) => { const i = x + j; const p = P(t, times[i] - 0.05, times[i] + 0.28);
        return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 6}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>; })}
    </div>)}
  </div>;
};
const FUNC_END = new Set(["a", "an", "the", "of", "to", "and", "or", "is", "are", "that", "for", "with", "in", "on", "at", "by", "from", "who", "it", "its", "if", "but", "not", "than", "as", "be", "this", "where", "like", "might", "may", "also", "you", "so"]);
// captions: every spoken word, chunked from the word timestamps
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "showing", "is"]);
const NOEND = new Set(["a", "the", "of", "to", "and"]);
const EMPH = new Set(["knowledges", "third", "you", "borrowed", "forget", "trust", "signal", "test", "end", "verse", "question", "made", "allah", "names", "nothing", "universe", "film"]);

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
    const size = n <= 14 ? 92 : n <= 22 ? 80 : n <= 30 ? 70 : n <= 38 ? 64 : 58;
    return { a: first[1] - 0.08, b: Math.min(nextStart - 0.03, last[2] + 0.7), text, times: g.map((i) => NW[i][1]), size };
  });
})();

// ---------- drawing helpers ----------
const Tag: React.FC<{ x: number; y: number; text: string; op: number; col?: string; size?: number }> = ({ x, y, text, op, col = GOLD, size = 26 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={size} letterSpacing={size * 0.4} fill={col} opacity={op}>{text}</text>
);
const win = (t: number, a: number, b: number) => P(t, a, a + 0.5) * (1 - L(t, b, b + 0.3));
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: 60 + rnd(i + 5) * 960, y: 120 + rnd(i + 55) * 860, r: 1.6 + rnd(i + 95) * 3.2, off: rnd(i + 135) }));
const DUSTP = Array.from({ length: 110 }, (_, i) => ({ a: rnd(i + 2) * Math.PI * 2, r: 90 + rnd(i + 41) * 300, s: 0.4 + rnd(i + 83) * 0.9 }));
const CX = 540, CY = 700, R1 = 100, R2 = 200, R3 = 290;
const NODEX = [110, 285, 460, 635, 810, 985];
const nodeY = (i: number) => 330 + 26 * Math.sin(i * 1.3);

const Orb: React.FC<{ x: number; y: number; k: number; r?: number; col?: string; t: number }> = ({ x, y, k, r = 16, col = "#fff3cf", t }) => (
  <g opacity={k}>
    <circle cx={x} cy={y} r={(r * 5.2) + 8 * Math.sin(t * 3)} fill="url(#cb)" opacity={0.75} />
    <circle cx={x} cy={y} r={r} fill={col} />
  </g>
);

export const ChainS3Intro: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30, SH = VERSE_SH;
  const t = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;
  const inVerse = tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05));
  const a1 = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.4), a2 = P(tReal, VERSE_AT + 1.6, VERSE_AT + 2.5), aRef = P(tReal, VERSE_AT + 3.0, VERSE_AT + 3.7);
  const end = L(t, 58.0, 58.8);
  const seg = (a0: number, b0: number, fade = 0.35) => L(t, a0, a0 + fade) * (1 - L(t, b0 - fade, b0));
  const enter = (k: number) => `translate(540 960) scale(${0.94 + 0.06 * Math.min(1, k * 1.6)}) translate(-540 -960)`;
  const cx = 540;
  const ring = (r: number, k: number, col = GOLD, w = 3) => <circle cx={CX} cy={CY} r={r * k} fill="none" stroke={col} strokeWidth={w} opacity={0.85 * k} />;

  const b1 = seg(0, 4.8, 0.5), b2 = seg(4.6, 9.0), b3 = seg(8.8, 21.2), b4 = seg(20.9, 26.3), b6 = seg(26.2, 43.3), b7 = seg(43.2, 47.6, 0.3), b8 = seg(47.6, 52.1, 0.35), b9 = seg(52.0, 58.6, 0.4);
  // rings (the three knowledges): inner = first, middle = second, outer = third
  const r1 = P(t, 0.8, 1.6), r2 = P(t, 1.5, 2.3), r3 = P(t, 2.2, 3.0), youK = P(t, 2.9, 3.9);
  const QT = [26.4, 28.7, 31.1, 33.1, 37.8, 41.2], QE = [28.6, 31.0, 33.0, 37.7, 41.1, 43.2];

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("s3intro-mix.wav")} volume={(fr) => interpolate(fr, [S3I_FRAMES - 60, S3I_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.5} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.25} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.7} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}
      {Array.from({ length: 30 }, (_, i) => { const y = 1500 - ((t * (14 + rnd(i + 3) * 22) + rnd(i + 7) * 1700) % 1600), x = 80 + rnd(i + 11) * 920 + Math.sin(t * 0.8 + i) * 24;
        return <circle key={"e" + i} cx={x} cy={y} r={1.4 + rnd(i + 17) * 2.4} fill={i % 3 ? GOLD : PAPER} opacity={0.1 + 0.25 * rnd(i + 23)} />; })}

      {/* B1: the stars go out; three rings are left; the third reaches out to you */}
      <g opacity={b1} transform={enter(b1)}>
        {STARS.map((s, i) => { const gone = P(t, 0.15 + s.off * 2.0, 0.5 + s.off * 2.0); return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 5 ? PAPER : GOLD} opacity={(0.9 - 0.9 * gone) * (0.7 + 0.3 * Math.sin(t * 4 + i))} />; })}
        {ring(R1, r1)}{ring(R2, r2)}{ring(R3 + 26 * youK, r3 / Math.max(r3, 0.001) * r3, "#ffe1a8", 3 + 3 * youK)}
        <circle cx={CX} cy={CY} r={R3 * 1.6 * youK} fill="url(#warm)" opacity={0.7 * youK} />
        <Orb x={CX} y={CY} k={r1} r={15} t={t} />
        <Tag x={CX} y={CY - R1 - 18} text="FIRST" op={r1} size={18} /><Tag x={CX} y={CY - R2 - 18} text="SECOND" op={r2} size={18} /><Tag x={CX} y={CY - R3 - 44} text="THIRD" op={r3} size={18} col="#ffe1a8" />
        <text x={cx} y={226} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={72} letterSpacing={6} fill={PAPER} opacity={P(t, 0.4, 1.3)} style={{ filter: "drop-shadow(0 0 24px rgba(0,0,0,0.9))" }}>THE HIDDEN TREASURE</text>
        <text x={cx} y={276} textAnchor="middle" fontFamily={serifI} fontSize={34} fill={GOLD} opacity={P(t, 0.9, 1.7)}>The Three Knowledges That Architect Reality</text>
        <Tag x={CX} y={CY + R3 - 36} text="YOU" op={P(t, 3.0, 3.6)} size={26} col="#ffe1a8" />
      </g>

      {/* B2: before the universe, before time: space folds away, the clock runs backward, one is left */}
      {(() => { const g = 1 - P(t, 5.6, 7.3), spin = -((t - 5.0) * 420) * (1 - P(t, 7.0, 7.6)), clk = 1 - P(t, 7.0, 7.7);
        return <g opacity={b2} transform={enter(b2)}>
          {Array.from({ length: 11 }, (_, i) => <g key={i}>
            <line x1={CX - 330 * g} y1={CY - 330 * g + i * 66 * g} x2={CX + 330 * g} y2={CY - 330 * g + i * 66 * g} stroke={PAPER} strokeWidth={2} opacity={0.35 * g * P(t, 4.8, 5.6)} />
            <line x1={CX - 330 * g + i * 66 * g} y1={CY - 330 * g} x2={CX - 330 * g + i * 66 * g} y2={CY + 330 * g} stroke={PAPER} strokeWidth={2} opacity={0.35 * g * P(t, 4.8, 5.6)} /></g>)}
          <g opacity={clk * P(t, 6.0, 6.6)}>
            <circle cx={CX} cy={CY} r={130} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={CX + Math.cos(i * 0.5236) * 112} y1={CY + Math.sin(i * 0.5236) * 112} x2={CX + Math.cos(i * 0.5236) * 124} y2={CY + Math.sin(i * 0.5236) * 124} stroke={PAPER} strokeWidth={3} />)}
            <line x1={CX} y1={CY} x2={CX + Math.cos(spin * 0.0175 - 1.57) * 96} y2={CY + Math.sin(spin * 0.0175 - 1.57) * 96} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
            <line x1={CX} y1={CY} x2={CX + Math.cos(spin * 0.0042 - 1.57) * 62} y2={CY + Math.sin(spin * 0.0042 - 1.57) * 62} stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
          </g>
          <Orb x={CX} y={CY} k={P(t, 6.8, 7.6)} r={16} t={t} />
          {[0, 1, 2, 3].map((k) => { const u = ((t - 7.8) * 0.45 + k / 4) % 1; return t > 7.8 ? <circle key={k} cx={CX} cy={CY} r={40 + 330 * u} fill="none" stroke={GOLD} strokeWidth={2.4} opacity={0.5 * (1 - u)} /> : null; })}
          <Tag x={cx} y={300} text="BEFORE THE UNIVERSE" op={win(t, 4.9, 5.9)} col={PAPER} />
          <Tag x={cx} y={300} text="BEFORE TIME" op={win(t, 6.2, 7.3)} col={PAPER} />
          <Tag x={cx} y={300} text="ONE" op={P(t, 7.5, 8.1)} size={34} />
        </g>; })()}

      {/* B3: the three knowledges as three rings: that, the names, you */}
      {(() => { const k1 = P(t, 9.4, 10.6), k2 = P(t, 12.4, 13.4), k3 = P(t, 17.0, 18.0), you = P(t, 19.2, 20.2);
        const names = ["THE EVER-LIVING", "THE ALL-KNOWING", "THE CREATOR"];
        return <g opacity={b3} transform={enter(b3)}>
          <circle cx={CX} cy={CY} r={R1 * 1.9} fill="url(#warm)" opacity={0.8 * k1} />
          {ring(R1, 1, GOLD, 3)}{ring(R2, k2)}{ring(R3, k3, "#ffe1a8", 3)}
          <Orb x={CX} y={CY} k={1} r={14 + 8 * k1} t={t} />
          {[0, 1, 2].map((k) => { const ang = (t - 12.4) * 0.55 + k * 2.094; return <g key={k} opacity={k2 * (1 - 0.8 * P(t, 16.8, 17.4))}>
            <circle cx={CX + Math.cos(ang) * R2} cy={CY + Math.sin(ang) * R2} r={9} fill={GOLD} />
            <rect x={CX + Math.cos(ang) * R2 - 112} y={CY + Math.sin(ang) * R2 - (Math.sin(ang) > 0 ? -16 : 46)} width={224} height={30} rx={8} fill="rgba(4,7,10,0.8)" />
            <Tag x={CX + Math.cos(ang) * R2} y={CY + Math.sin(ang) * R2 + (Math.sin(ang) > 0 ? 38 : -22)} text={names[k]} op={1} col={PAPER} size={16} /></g>; })}
          {/* the third: you, the point on the outer ring that lights it */}
          <g opacity={you}>
            <line x1={CX} y1={CY + R3} x2={CX} y2={CY + R3 - (R3 - 20) * you} stroke="#ffe1a8" strokeWidth={3} opacity={0.6} />
            <Orb x={CX} y={CY + R3} k={1} r={13 + 6 * Math.sin(t * 5)} t={t} col="#ffe1a8" />
            {[0, 1, 2].map((k) => { const u = ((t - 19.4) * 0.6 + k / 3) % 1; return <circle key={k} cx={CX} cy={CY + R3} r={20 + 120 * u} fill="none" stroke="#ffe1a8" strokeWidth={2.5} opacity={0.7 * (1 - u)} />; })}
          </g>
          <Tag x={cx} y={250} text="THAT ALLAH IS" op={win(t, 10.2, 12.3)} col={PAPER} size={24} />
          <Tag x={cx} y={250} text="THE NAMES, AS GIVEN" op={win(t, 13.4, 16.6)} col={PAPER} size={24} />
          <Tag x={cx} y={250} text="ONLY BECAUSE YOU DO" op={P(t, 18.4, 19.3)} size={24} />
          <Tag x={CX} y={CY + R3 - 36} text="YOU" op={you} size={22} col="#ffe1a8" />
        </g>; })()}

      {/* B4: everything you held was borrowed; one thing never was */}
      {(() => { const names = ["A HOME", "A BODY", "A DAY", "A STAR", "A UNIVERSE"], blocks = names.map((n, i) => ({ y: 880 - i * 118, n }));
        return <g opacity={b4} transform={enter(b4)}>
          {blocks.map((bk, i) => { const inn = P(t, 21.2 + i * 0.22, 21.8 + i * 0.22), out = P(t, 23.8 + i * 0.12, 24.5 + i * 0.12);
            return <g key={i} opacity={inn * (1 - out)} transform={`translate(0 ${out * 60})`}>
              <rect x={290} y={bk.y} width={500} height={92} rx={14} fill="rgba(11,18,24,0.7)" stroke={PAPER} strokeWidth={2.5} opacity={0.8} />
              <Tag x={cx} y={bk.y + 56} text={bk.n} op={0.9} col={PAPER} size={20} />
              <path d={`M 200 ${bk.y + 20} L 200 ${bk.y + 118}`} stroke={GOLD} strokeWidth={2.5} opacity={0.7} /><path d={`M 192 ${bk.y + 108} L 200 ${bk.y + 120} L 208 ${bk.y + 108}`} stroke={GOLD} strokeWidth={2.5} fill="none" opacity={0.7} />
            </g>; })}
          <Orb x={cx} y={980} k={P(t, 24.0, 25.0)} r={16} t={t} />
          <Tag x={cx} y={300} text="BORROWED" op={win(t, 21.8, 23.6)} col={PAPER} size={34} />
          <Tag x={cx} y={300} text="NEVER BORROWED" op={P(t, 24.2, 25.0)} size={30} />
        </g>; })()}

      {/* the six questions: a path of nodes along the top */}
      {(() => { const alpha = Math.max(b6, b7);
        return <g opacity={alpha}>
          <path d={NODEX.map((x, i) => `${i ? "L" : "M"} ${x} ${nodeY(i)}`).join(" ")} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.35 * P(t, 26.3, 27.0)} />
          {NODEX.map((x, i) => { const on = t >= QT[i] ? 1 : 0, cur = t >= QT[i] && t < QE[i] ? 1 : 0, inn = P(t, 26.3 + i * 0.12, 26.8 + i * 0.12);
            return <g key={i} opacity={inn}>
              <circle cx={x} cy={nodeY(i)} r={on ? 20 : 11} fill={on ? GOLD : "none"} stroke={on ? GOLD : PAPER} strokeWidth={2.5} opacity={on ? 1 : 0.7} />
              {cur > 0 && <circle cx={x} cy={nodeY(i)} r={30 + 6 * Math.sin(t * 6)} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.7} />}
              <text x={x} y={nodeY(i) + 7} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={18} fill={on ? "#04070a" : PAPER}>{i + 1}</text>
            </g>; })}
        </g>; })()}

      {/* B6: one picture per question */}
      <g opacity={b6} transform={enter(b6)}>
        {/* 1 what existed before the universe: the universe rewinds to a point */}
        {(() => { const u = QT[0]; const k = P(t, u + 0.3, u + 1.8);
          return <g opacity={seg(u, QE[0] + 0.1, 0.25)}>
            {STARS.slice(0, 44).map((s, i) => <circle key={i} cx={mix(s.x, CX, k)} cy={mix(420 + (s.y - 120) * 0.55, 640, k)} r={s.r * (1 - 0.5 * k)} fill={PAPER} opacity={0.9 * (1 - 0.7 * k)} />)}
            {[0, 1, 2].map((m) => <circle key={m} cx={CX} cy={700} r={(250 - 70 * m) * (1 - k)} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.4 * (1 - k)} />)}
            <Orb x={CX} y={640} k={P(t, u + 1.2, u + 1.9)} r={13} t={t} /><Tag x={CX} y={985} text="BEFORE THE UNIVERSE" op={0.9} col={PAPER} size={22} />
          </g>; })()}
        {/* 2 describe what needed nothing: the names come down from above onto a tablet */}
        {(() => { const u = QT[1];
          return <g opacity={seg(u, QE[1] + 0.1, 0.25)}>
            {[-70, 0, 70].map((dx, i) => <rect key={i} x={CX + dx - 6} y={420} width={12} height={(260 + 30 * i) * P(t, u + 0.2 + i * 0.2, u + 0.9 + i * 0.2)} fill="url(#ray)" opacity={0.9} />)}
            <rect x={380} y={640} width={320} height={300} rx={26} fill="rgba(11,18,24,0.75)" stroke={GOLD} strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={430} y1={700 + i * 50} x2={650 - (i % 3) * 40} y2={700 + i * 50} stroke={PAPER} strokeWidth={4} strokeLinecap="round" opacity={0.6 * P(t, u + 0.7 + i * 0.15, u + 1.1 + i * 0.15)} />)}
            <circle cx={CX} cy={640} r={34 + 6 * Math.sin(t * 5)} fill="url(#cb)" opacity={0.8} /><circle cx={CX} cy={640} r={14} fill={GOLD} />
            <Tag x={CX} y={985} text="THE NAMES, AS GIVEN" op={0.9} col={PAPER} size={22} />
          </g>; })()}
        {/* 3 why anything made: a mirror gives only an echo; a genuine other arrives */}
        {(() => { const u = QT[2], arr = P(t, u + 0.5, u + 1.7);
          return <g opacity={seg(u, QE[2] + 0.1, 0.25)}>
            <ellipse cx={CX} cy={620} rx={100} ry={230} fill="rgba(11,18,24,0.5)" stroke={PAPER} strokeWidth={4} opacity={0.8} />
            <Orb x={CX - 230} y={620} k={1} r={13} t={t} />
            <circle cx={CX + 230} cy={620} r={13} fill={PAPER} opacity={0.35 * (1 - arr)} />
            <line x1={CX - 220} y1={620} x2={CX - 100} y2={620} stroke={GOLD} strokeWidth={3} opacity={0.5} strokeDasharray="8 10" />
            <path d={`M ${CX + 420} 500 Q ${CX + 330} 580 ${mix(CX + 420, CX + 230, arr)} ${mix(500, 620, arr)}`} stroke="#ffe1a8" strokeWidth={3} fill="none" opacity={0.5 * arr} />
            <Orb x={mix(CX + 420, CX + 230, arr)} y={mix(500, 620, arr)} k={arr} r={14} t={t} col="#ffe1a8" />
            <Tag x={cx} y={985} text="NOT AN ECHO. A GENUINE OTHER" op={P(t, u + 1.0, u + 1.7)} size={18} />
          </g>; })()}
        {/* 4 forget, and the Trust: a word dissolves; three decline; one accepts */}
        {(() => { const u = QT[3], dis = P(t, u + 0.4, u + 1.9), back = P(t, u + 1.8, u + 2.8), take = P(t, u + 2.9, u + 4.0);
          return <g opacity={seg(u, QE[3] + 0.1, 0.25)}>
            <text x={CX} y={560} textAnchor="middle" fontFamily={serifI} fontSize={110} fill={PAPER} opacity={0.9 * (1 - dis)} style={{ filter: `blur(${5 * dis}px)` }}>remember</text>
            {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={CX - 250 + rnd(i) * 500 + dis * (rnd(i + 5) - 0.5) * 160} cy={540 - dis * (30 + 160 * rnd(i + 9))} r={2.5} fill={PAPER} opacity={0.8 * dis * (1 - dis)} />)}
            {[300, 540, 780].map((x, i) => <path key={i} d={`M ${x - 110} 860 L ${x} ${700 + 30 * (i % 2)} L ${x + 110} 860 Z`} fill="rgba(11,18,24,0.8)" stroke={PAPER} strokeWidth={3} opacity={0.75} transform={`translate(0 ${-back * 14}) scale(${1 - 0.2 * back})`} style={{ transformOrigin: `${x}px 860px` }} />)}
            <rect x={mix(CX - 20, CX - 20, 1)} y={mix(650, 905, take)} width={40} height={40} rx={6} fill={GOLD} opacity={back * 0.95 * (1 - 0.0)} style={{ filter: "drop-shadow(0 0 12px rgba(232,187,98,0.8))" }} transform={`translate(0 ${-back * 0})`} />
            <Orb x={CX} y={mix(960, 925, take)} k={P(t, u + 1.9, u + 2.6)} r={11} t={t} />
            <Tag x={cx} y={1005} text="THREE DECLINED. ONE ACCEPTED" op={P(t, u + 1.8, u + 2.5)} col={PAPER} size={18} />
          </g>; })()}
        {/* 5 the signal and the test: a gold line holds against a gust */}
        {(() => { const u = QT[4], hold = P(t, u + 0.3, u + 1.6), gust = P(t, u + 1.8, u + 2.5) * (1 - P(t, u + 3.0, u + 3.3));
          return <g opacity={seg(u, QE[4] + 0.1, 0.25)}>
            {Array.from({ length: 150 }, (_, i) => <circle key={i} cx={100 + rnd(i + 3) * 880} cy={420 + rnd(i + 9) * 520} r={2 + rnd(i + 17) * 2} fill={PAPER} opacity={0.12 + 0.25 * Math.abs(Math.sin(t * 9 + i))} />)}
            <path d={`M 80 680 Q 300 ${620 + 40 * Math.sin(t * 2)} 540 680 T 1000 680`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${hold} 1`} style={{ filter: "drop-shadow(0 0 14px rgba(232,187,98,0.9))" }} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${60 + i * 40 + gust * 40} ${480 + i * 110} Q ${400} ${420 + i * 110 + 30 * Math.sin(t * 6 + i)} ${1020} ${520 + i * 110}`} fill="none" stroke="#e0483c" strokeWidth={4} opacity={0.4 * gust} strokeDasharray="40 30" strokeDashoffset={-t * 220} />)}
            <Tag x={cx} y={985} text="A SIGNAL" op={win(t, u + 0.2, u + 1.8)} col={PAPER} size={22} />
            <Tag x={cx} y={985} text="AND A TEST" op={P(t, u + 2.0, u + 2.7)} size={22} />
          </g>; })()}
        {/* 6 where does it end: a point walks the road toward a distant light */}
        {(() => { const u = QT[5], walk = P(t, u + 0.2, u + 1.7);
          return <g opacity={seg(u, QE[5] + 0.1, 0.25)}>
            <circle cx={CX} cy={560} r={150 * P(t, u, u + 1.0)} fill="url(#warm)" opacity={0.9} /><circle cx={CX} cy={560} r={14} fill="#fff3cf" opacity={P(t, u, u + 0.8)} />
            {[-1, 1].map((d) => <line key={d} x1={CX + d * 22} y1={580} x2={CX + d * 440} y2={960} stroke={PAPER} strokeWidth={4} opacity={0.5} />)}
            {Array.from({ length: 7 }, (_, i) => { const k = (i / 7 + t * 0.25) % 1; return <line key={i} x1={CX - 6 - 60 * k * k} y1={640 + 300 * k} x2={CX + 6 + 60 * k * k} y2={640 + 300 * k} stroke={GOLD} strokeWidth={2 + 6 * k} opacity={0.5 * k} />; })}
            <circle cx={CX} cy={mix(930, 600, walk)} r={mix(14, 6, walk)} fill="#ffe1a8" style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.9))" }} />
            <Tag x={cx} y={985} text="WHERE DOES IT END" op={0.9} col={PAPER} size={22} />
          </g>; })()}
      </g>

      {/* B7: each starts with a question, ends with a verse: six question marks turn into six verse marks */}
      <g opacity={b7} transform={enter(b7)}>
        {NODEX.map((x, i) => { const sw = P(t, 44.1 + i * 0.32, 44.7 + i * 0.32);
          return <g key={i}>
            <text x={x} y={700} textAnchor="middle" fontFamily={serifI} fontSize={120} fill={GOLD} opacity={(1 - sw) * P(t, 43.4 + i * 0.08, 43.9 + i * 0.08)}>?</text>
            <g opacity={sw}><circle cx={x} cy={650} r={34} fill="none" stroke={GOLD} strokeWidth={3.5} />{Array.from({ length: 12 }, (_, j) => <line key={j} x1={x + Math.cos(j * 0.5236) * 40} y1={650 + Math.sin(j * 0.5236) * 40} x2={x + Math.cos(j * 0.5236) * 52} y2={650 + Math.sin(j * 0.5236) * 52} stroke={GOLD} strokeWidth={3} strokeLinecap="round" />)}<circle cx={x} cy={650} r={8} fill={GOLD} /></g>
          </g>; })}
        <line x1={60} y1={800} x2={60 + 960 * P(t, 44.0, 46.4)} y2={800} stroke={GOLD} strokeWidth={4} opacity={0.8} style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.8))" }} />
        <Tag x={110} y={870} text="QUESTION" op={P(t, 43.8, 44.4)} col={PAPER} size={18} /><Tag x={985} y={870} text="VERSE" op={P(t, 46.2, 46.8)} col={PAPER} size={18} />
      </g>

      {/* B8: not what it is made of. What it was made for. */}
      {(() => { const swirl = 1 - P(t, 50.1, 51.2), flow = P(t, 50.2, 51.5);
        return <g opacity={b8} transform={enter(b8)}>
          {DUSTP.map((d, i) => { const ang = d.a + t * d.s * 0.9 * swirl, rr = d.r * (1 - 0.92 * flow);
            return <circle key={i} cx={CX + Math.cos(ang) * rr} cy={CY + Math.sin(ang) * rr * 0.9} r={3 + 2 * rnd(i + 4)} fill={i % 4 ? PAPER : GOLD} opacity={0.75 * (1 - 0.6 * flow)} />; })}
          <circle cx={CX} cy={CY} r={40 + 190 * flow} fill="url(#cb)" opacity={0.9 * flow} /><circle cx={CX} cy={CY} r={8 + 12 * flow} fill="#fff3cf" opacity={0.4 + 0.6 * flow} />
          <Tag x={cx} y={330} text="MADE OF" op={win(t, 48.3, 49.9) * 0.9} col={PAPER} size={32} />
          <line x1={400} y1={318} x2={400 + 280 * P(t, 49.6, 50.0)} y2={318} stroke={GOLD} strokeWidth={5} opacity={win(t, 48.3, 50.2)} />
          <Tag x={cx} y={330} text="MADE FOR" op={P(t, 50.4, 51.2)} size={40} />
        </g>; })()}

      {/* B9: start with the first: the inner ring pulses, follow */}
      <g opacity={b9} transform={enter(b9)}>
        {ring(R3, 1, PAPER, 2)}{ring(R2, 1, PAPER, 2)}
        <circle cx={CX} cy={CY} r={R1} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.9} />
        <Orb x={CX} y={CY} k={1} r={18 + 6 * Math.sin(t * 5)} t={t} />
        {[0, 1, 2].map((k) => { const u = ((t - 52.5) * 0.7 + k / 3) % 1; return <circle key={k} cx={CX} cy={CY} r={30 + 200 * u} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.65 * (1 - u)} />; })}
        <Tag x={CX} y={CY - R3 - 36} text="THE FIRST" op={P(t, 52.8, 53.6)} size={26} />
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "#04070a" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 470, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${a1})` }} />
        <div dir="rtl" style={{ fontFamily: arabic, fontSize: 60, lineHeight: 2.15, color: GOLD, textShadow: "0 0 36px rgba(232,187,98,0.4)", opacity: a1, transform: `translateY(${(1 - a1) * 22}px)` }}>سَنُرِيهِمْ ءَايَٰتِنَا فِى ٱلْءَافَاقِ وَفِىٓ أَنفُسِهِمْ حَتَّىٰ يَتَبَيَّنَ لَهُمْ أَنَّهُ ٱلْحَقُّ</div>
        <div style={{ marginTop: 36, fontFamily: serif, fontWeight: 400, fontSize: 50, lineHeight: 1.3, color: PAPER, opacity: a2, transform: `translateY(${(1 - a2) * 22}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>We will show them Our signs in <span style={{ fontFamily: serifI, color: GOLD, fontSize: 60, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>the horizons</span> and <span style={{ fontFamily: serifI, color: GOLD, fontSize: 60, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>within themselves</span> until it becomes clear to them that it is the truth.</div>
        <div style={{ marginTop: 60, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: aRef }}>QUR&rsquo;AN &middot; 41:53</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 58.0, 60.4)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1128, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 46, lineHeight: 1.2, color: GOLD }}>The Hidden Treasure</div>
      <div style={{ position: "absolute", top: 1196, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: "0.1em", color: "rgba(243,239,230,0.7)" }}>The Three Knowledges That Architect Reality</div>
      <div style={{ position: "absolute", top: 1270, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Next: before everything.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
