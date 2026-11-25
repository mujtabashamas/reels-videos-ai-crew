import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./s3s-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const SAT = 79.65, SSH = 6.6;
export const S3S_FRAMES = Math.round((105.5 + SSH) * 30);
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
const EMPH = new Set(["allah", "first", "last", "evident", "innermost", "nothing", "surprised", "knowledge", "himself", "yourself", "only", "likes", "like", "true"]);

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


const ARAB = "هُوَ ٱلْأَوَّلُ وَٱلْءَاخِرُ وَٱلظَّٰهِرُ وَٱلْبَاطِنُ ۖ وَهُوَ بِكُلِّ شَىْءٍ عَلِيمٌ";
const Card: React.FC<{ op: number; k1: number; k2: number; kr: number; ar: string; arSize: number; children: React.ReactNode; refText: string; top?: number }> = ({ op, k1, k2, kr, ar, arSize, children, refText, top = 520 }) => (
  <AbsoluteFill style={{ opacity: op, background: "#04070a" }}>
    <div style={{ position: "absolute", left: 90, right: 90, top, textAlign: "center" }}>
      <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${k1})` }} />
      <div dir="rtl" style={{ fontFamily: arabic, fontSize: arSize, lineHeight: 2.15, color: GOLD, textShadow: "0 0 36px rgba(232,187,98,0.4)", opacity: k1, transform: `translateY(${(1 - k1) * 22}px)` }}>{ar}</div>
      <div style={{ marginTop: 36, fontFamily: serif, fontWeight: 400, fontSize: 50, lineHeight: 1.3, color: PAPER, opacity: k2, transform: `translateY(${(1 - k2) * 22}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>{children}</div>
      <div style={{ marginTop: 60, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: kr }}>{refText}</div>
    </div>
  </AbsoluteFill>
);
const gl = { fontFamily: serifI, color: GOLD, fontSize: 60, textShadow: "0 0 40px rgba(232,187,98,0.6)" } as const;


export const ChainS3S: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30;
  const t = tReal < SAT ? tReal : tReal < SAT + SSH ? SAT : tReal - SSH;
  const inC = tReal >= SAT && tReal < SAT + SSH;
  const cOp = L(tReal, SAT + 0.05, SAT + 0.7) * (1 - L(tReal, SAT + SSH - 0.7, SAT + SSH - 0.05));
  const end = L(t, 103.2, 104.0);
  const seg = (a0: number, b0: number, fade = 0.35) => L(t, a0, a0 + fade) * (1 - L(t, b0 - fade, b0));
  const enter = (k: number) => `translate(540 960) scale(${0.94 + 0.06 * Math.min(1, k * 1.6)}) translate(-540 -960)`;
  const cx = 540, PY = 640;
  const tw = (a: number, b: number) => L(t, a, a + 0.12) * (1 - L(t, b - 0.12, b));
  const ILL = (op: number) => <Tag x={cx} y={1010} text="AN ILLUSTRATION OF THE IDEA, NOT OF ALLAH" op={op * 0.55} col={PAPER} size={13} />;
  const loop = (k: number, glow = 1, col = GOLD) => <g opacity={k}>
    <circle cx={CX} cy={PY} r={150 * glow} fill="url(#warm)" opacity={0.7} />
    <circle cx={CX} cy={PY} r={110} fill="none" stroke={col} strokeWidth={4} opacity={0.9} pathLength={1} strokeDasharray={`${k} 1`} />
    <Orb x={CX} y={PY} k={1} r={14} t={t} />
  </g>;
  const arrowIn = (ang: number, k: number, label: string, col = PAPER) => { const r0 = 380 - 190 * k, x = CX + Math.cos(ang) * r0, y = PY + Math.sin(ang) * r0, x2 = CX + Math.cos(ang) * (r0 - 70), y2 = PY + Math.sin(ang) * (r0 - 70);
    return <g opacity={Math.min(1, k * 3)}><line x1={x} y1={y} x2={x2} y2={y2} stroke={GOLD} strokeWidth={4} /><circle cx={x2} cy={y2} r={6} fill={GOLD} /><Tag x={x} y={y - 18} text={label} op={0.9} col={col} size={16} /></g>; };
  const names: [string, number, string, number][] = [["THE FIRST", 64.6, "NOTHING BEFORE", 180], ["THE LAST", 67.4, "NOTHING AFTER", 0], ["THE EVIDENT", 70.6, "NOTHING ABOVE", 270], ["THE INNERMOST", 74.0, "NOTHING BEYOND", 90]];
  const s1 = seg(0, 8.4, 0.5), s2 = seg(8.3, 10.5), s3 = seg(10.4, 13.7), s4 = seg(13.6, 20.6), s5 = seg(20.5, 28.3), s6 = seg(28.2, 37.2), s7 = seg(37.1, 46.0), s8 = seg(45.9, 50.9), s9 = seg(50.8, 58.9), s10 = seg(58.8, 77.2), s11 = seg(77.1, SAT, 0.25), s12 = seg(SAT, 88.2), s13 = seg(88.1, 95.3), s14 = seg(95.2, 99.1), s15 = seg(99.0, 103.6, 0.4);

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("s3s-mix.wav")} volume={(fr) => interpolate(fr, [S3S_FRAMES - 60, S3S_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.5} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.25} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.04 + 0.1 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* 1 you are the only thing: the universe, others and sight are taken away, one point stays */}
      {(() => { const o = [P(t, 3.4, 4.2), P(t, 4.9, 5.7), P(t, 6.5, 7.3)], gone = [P(t, 4.2, 4.8), P(t, 5.7, 6.3), P(t, 7.3, 8.0)];
        return <g opacity={s1} transform={enter(s1)}>
          <Orb x={CX} y={PY} k={P(t, 0.2, 1.0)} r={14} t={t} />
          <g opacity={(1 - gone[0]) * (1 - 0.3 * 0)}>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={CX + Math.cos(i * 0.9) * (120 + 40 * rnd(i)) * (0.4 + o[0] * 0.8)} cy={PY - 320 + Math.sin(i * 0.9) * 70} r={3} fill={PAPER} opacity={0.8 * o[0]} />)}<Tag x={cx} y={PY - 200} text="NO UNIVERSE" op={o[0]} col={PAPER} size={20} /></g>
          <g opacity={1 - gone[1]}><circle cx={cx - 200} cy={PY + 220} r={20} fill="none" stroke={PAPER} strokeWidth={3} opacity={o[1]} /><rect x={cx - 222} y={PY + 244} width={44} height={60} rx={14} fill="none" stroke={PAPER} strokeWidth={3} opacity={o[1]} /><Tag x={cx - 200} y={PY + 340} text="NO ONE" op={o[1]} col={PAPER} size={20} /></g>
          <g opacity={1 - gone[2]}><path d={`M ${cx + 130} ${PY + 270} Q ${cx + 200} ${PY + 215} ${cx + 270} ${PY + 270} Q ${cx + 200} ${PY + 325} ${cx + 130} ${PY + 270} Z`} fill="none" stroke={PAPER} strokeWidth={3} opacity={o[2]} /><circle cx={cx + 200} cy={PY + 270} r={12} fill={PAPER} opacity={o[2]} /><Tag x={cx + 200} y={PY + 360} text="NOTHING TO SEE" op={o[2]} col={PAPER} size={20} /></g>
        </g>; })()}

      {/* 2 what could you know? an empty place where a second thing would be */}
      <g opacity={s2} transform={enter(s2)}>
        <Orb x={CX} y={PY} k={1} r={14} t={t} />
        <text x={CX + 250} y={PY + 60} textAnchor="middle" fontFamily={serifI} fontSize={170} fill={GOLD} opacity={0.35 + 0.2 * Math.sin(t * 4)}>?</text>
        <circle cx={CX + 250} cy={PY} r={70} fill="none" stroke={PAPER} strokeWidth={2} strokeDasharray="6 10" opacity={0.4} />
      </g>

      {/* 3 only yourself: a ring grows out of the point and curves back into it */}
      <g opacity={s3} transform={enter(s3)}>
        {loop(P(t, 10.6, 12.6))}
        <Tag x={cx} y={400} text="ONLY YOURSELF" op={P(t, 11.6, 12.4)} col={PAPER} size={24} />
        {ILL(P(t, 11.8, 12.6))}
      </g>

      {/* 4 only a thought for us; before everything it was not a thought: there was only Allah */}
      {(() => { const th = 1 - P(t, 16.4, 17.6), al = P(t, 18.4, 19.8);
        return <g opacity={s4} transform={enter(s4)}>
          <g opacity={th}>{loop(1, 1, PAPER)}<Tag x={cx} y={400} text="ONLY A THOUGHT FOR US" op={P(t, 14.0, 14.8)} col={PAPER} size={24} />{ILL(1)}</g>
          <circle cx={CX} cy={PY} r={260 * al} fill="url(#warm)" opacity={0.8 * al} />
          <text x={CX} y={PY + 28} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={96} letterSpacing={8} fill={GOLD} opacity={al} style={{ filter: "drop-shadow(0 0 26px rgba(232,187,98,0.7))" }}>ALLAH</text>
          <Tag x={cx} y={400} text="BEFORE EVERYTHING" op={P(t, 16.6, 17.6)} col={PAPER} size={24} />
          <Tag x={cx} y={450} text="THERE WAS ONLY ALLAH" op={P(t, 18.6, 19.6)} size={26} />
        </g>; })()}

      {/* 5 the first knowledge: nothing outside to look at, learn from or need */}
      {(() => { const bl = [P(t, 22.6, 23.4), P(t, 24.4, 25.2), P(t, 26.3, 27.1)];
        return <g opacity={s5} transform={enter(s5)}>
          {loop(1)}
          {[0, 1, 2].map((i) => { const ang = [-2.7, -0.5, 2.0][i], k = P(t, 22.6 + i * 1.85, 23.6 + i * 1.85), bk = bl[i];
            const x = CX + Math.cos(ang) * (380 - 130 * k), y = PY + Math.sin(ang) * (380 - 130 * k);
            return <g key={i} opacity={k * (1 - 0.0)}><line x1={x} y1={y} x2={CX + Math.cos(ang) * 250} y2={PY + Math.sin(ang) * 250} stroke={PAPER} strokeWidth={3} opacity={0.5} /><circle cx={x} cy={y} r={8} fill={PAPER} />
              <g opacity={bk}><line x1={CX + Math.cos(ang) * 235 - 18} y1={PY + Math.sin(ang) * 235 - 18} x2={CX + Math.cos(ang) * 235 + 18} y2={PY + Math.sin(ang) * 235 + 18} stroke="#e0483c" strokeWidth={6} strokeLinecap="round" /><line x1={CX + Math.cos(ang) * 235 + 18} y1={PY + Math.sin(ang) * 235 - 18} x2={CX + Math.cos(ang) * 235 - 18} y2={PY + Math.sin(ang) * 235 + 18} stroke="#e0483c" strokeWidth={6} strokeLinecap="round" /></g></g>; })}
          <Tag x={cx} y={400} text="THE FIRST KNOWLEDGE" op={P(t, 20.9, 21.7)} size={26} />
          <Tag x={cx} y={930} text="TO LOOK AT" op={tw(22.7, 24.3)} col={PAPER} size={18} /><Tag x={cx} y={930} text="TO LEARN FROM" op={tw(24.4, 26.2)} col={PAPER} size={18} /><Tag x={cx} y={930} text="TO NEED" op={P(t, 26.3, 27.1)} col={PAPER} size={18} />
          {ILL(1)}
        </g>; })()}

      {/* 6 how you know yourself: slowly, over years, and you still get surprised */}
      {(() => { const yr = P(t, 30.6, 32.6), s1k = P(t, 33.0, 33.5) * (1 - P(t, 33.9, 34.4)), s2k = P(t, 35.6, 36.1) * (1 - P(t, 36.4, 36.9));
        return <g opacity={s6} transform={enter(s6)}>
          <circle cx={CX} cy={PY - 40} r={30} fill="#fff3cf" /><circle cx={CX} cy={PY - 40} r={120} fill="url(#cb)" opacity={0.5} /><rect x={CX - 36} y={PY} width={72} height={110} rx={26} fill="rgba(11,18,24,0.8)" stroke={PAPER} strokeWidth={4} />
          <line x1={120} y1={PY + 260} x2={120 + 840 * yr} y2={PY + 260} stroke={PAPER} strokeWidth={3} opacity={0.6} />
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={120 + i * 105} cy={PY + 260} r={7} fill={GOLD} opacity={i * 105 <= 840 * yr ? 0.9 : 0} />)}
          <Tag x={cx} y={PY + 330} text="OVER YEARS" op={P(t, 31.6, 32.4)} col={PAPER} size={20} />
          {[s1k, s2k].map((k, i) => <g key={i} opacity={k} transform={`translate(${i ? 90 : -90} ${i ? -60 : -20})`}><path d={`M ${CX} ${PY - 130} L ${CX + 18} ${PY - 90} L ${CX + 60} ${PY - 80} L ${CX + 24} ${PY - 56} L ${CX + 34} ${PY - 14} L ${CX} ${PY - 40} L ${CX - 34} ${PY - 14} L ${CX - 24} ${PY - 56} L ${CX - 60} ${PY - 80} L ${CX - 18} ${PY - 90} Z`} fill="#e0483c" opacity={0.85} /></g>)}
          <Tag x={cx} y={400} text="HOW YOU KNOW YOURSELF" op={win(t, 28.6, 32.4)} col={PAPER} size={22} />
          <Tag x={cx} y={400} text="STILL SURPRISED" op={P(t, 32.9, 33.7)} col="#e0483c" size={28} />
        </g>; })()}

      {/* 7 Allah's knowledge is not like that: no surprise, no beginning, nothing to add; nothing like Him */}
      <g opacity={s7} transform={enter(s7)}>
        {loop(1, 1 + 0.1 * Math.sin(t * 2))}
        <Tag x={cx} y={400} text="NOT LIKE THAT" op={tw(37.3, 39.7)} col={PAPER} size={26} />
        <Tag x={cx} y={400} text="NO SURPRISE" op={tw(39.8, 40.9)} size={26} />
        <Tag x={cx} y={400} text="NO BEGINNING" op={tw(40.9, 41.9)} size={26} />
        <Tag x={cx} y={400} text="NOTHING TO ADD" op={tw(41.9, 43.8)} size={26} />
        <Tag x={cx} y={400} text="THERE IS NOTHING LIKE HIM" op={P(t, 43.9, 44.7)} col={PAPER} size={22} />
        <Tag x={cx} y={450} text="QUR'AN 42:11" op={P(t, 44.4, 45.2)} size={18} />
        {ILL(1)}
      </g>

      {/* 8 our knowing comes from outside: look, learn, be told; then none */}
      {(() => { const lk = P(t, 48.0, 48.6), ln = P(t, 48.8, 49.4), tl = P(t, 49.6, 50.2);
        return <g opacity={s8} transform={enter(s8)}>
          <circle cx={CX} cy={PY} r={34} fill="#fff3cf" /><circle cx={CX} cy={PY} r={130} fill="url(#cb)" opacity={0.4} />
          {[{ a: -2.3, k: lk, n: "LOOK" }, { a: -0.8, k: ln, n: "LEARN" }, { a: 0.9, k: tl, n: "BE TOLD" }].map((r, i) => arrowIn(r.a, r.k, r.n))}
          <Tag x={cx} y={400} text="OUR KNOWING COMES FROM OUTSIDE" op={P(t, 46.2, 47.0)} col={PAPER} size={20} />
        </g>; })()}

      {/* 9 the Qur'an: how Allah describes Himself */}
      <g opacity={s9} transform={enter(s9)}>
        <rect x={290} y={440} width={240} height={340} rx={12} fill="rgba(11,18,24,0.85)" stroke={GOLD} strokeWidth={3} /><rect x={550} y={440} width={240} height={340} rx={12} fill="rgba(11,18,24,0.85)" stroke={GOLD} strokeWidth={3} />
        {Array.from({ length: 7 }, (_, i) => <g key={i}><line x1={320} y1={480 + i * 38} x2={500 - (i % 3) * 30} y2={480 + i * 38} stroke={PAPER} strokeWidth={3} opacity={0.4 * P(t, 51.0 + i * 0.12, 51.4 + i * 0.12)} /><line x1={580} y1={480 + i * 38} x2={760 - (i % 2) * 40} y2={480 + i * 38} stroke={PAPER} strokeWidth={3} opacity={0.4 * P(t, 51.1 + i * 0.12, 51.5 + i * 0.12)} /></g>)}
        <circle cx={540} cy={610} r={220} fill="url(#warm)" opacity={0.5 * P(t, 54.4, 55.6)} />
        <Tag x={cx} y={380} text="HOW ALLAH DESCRIBES HIMSELF" op={win(t, 51.0, 54.4)} col={PAPER} size={20} />
        <Tag x={cx} y={380} text="KNOWING, OF ALL THINGS" op={win(t, 54.5, 56.6)} size={24} />
        <Tag x={cx} y={380} text="THE FIRST" op={win(t, 56.6, 57.6)} size={30} /><Tag x={cx} y={380} text="THE LAST" op={P(t, 57.6, 58.4)} size={30} />
      </g>

      {/* 10 the hadith: the four names, each with its direction empty */}
      {(() => { return <g opacity={s10} transform={enter(s10)}>
          <Tag x={cx} y={340} text="SAHIH MUSLIM 2713" op={P(t, 62.7, 63.5)} size={22} />
          <Orb x={CX} y={PY} k={1} r={14} t={t} />
          {names.map(([nm, at, nt, ang], i) => { const k = P(t, at - 0.4, at + 0.4), rad = ang === 180 || ang === 0 ? 330 : 170;
            const dx = Math.cos(ang * Math.PI / 180), dy = Math.sin(ang * Math.PI / 180), ex = CX + dx * rad, ey = PY + dy * rad;
            return <g key={i} opacity={k}>
              <line x1={CX + dx * 30} y1={PY + dy * 30} x2={CX + dx * 30 + dx * (rad - 30) * k} y2={PY + dy * 30 + dy * (rad - 30) * k} stroke={GOLD} strokeWidth={3} strokeDasharray="10 8" opacity={0.8} />
              <circle cx={ex} cy={ey} r={9} fill="none" stroke={PAPER} strokeWidth={2.5} />
              <Tag x={ex + (ang === 0 ? -0 : 0)} y={ey + (dy >= 0 ? (ang === 90 ? 46 : 40) : -26) + (ang === 180 || ang === 0 ? -10 : 0)} text={nt} op={0.9} col={PAPER} size={14} />
              <Tag x={cx} y={390} text={nm} op={tw(at - 0.3, at + 2.7)} size={30} />
            </g>; })}
          {ILL(1)}
        </g>; })()}

      {/* 11 and the Qur'an says it in one verse: the four directions become one line */}
      <g opacity={s11} transform={enter(s11)}>
        <Orb x={CX} y={PY} k={1} r={14} t={t} />
        <circle cx={CX} cy={PY} r={200 * P(t, 77.3, 78.6)} fill="url(#warm)" opacity={0.7} />
        <Tag x={cx} y={400} text="IN ONE VERSE" op={P(t, 78.0, 78.8)} size={26} />
      </g>

      {/* 12 the four names, already true */}
      {(() => { const nm = ["THE FIRST", "THE LAST", "THE EVIDENT", "THE INNERMOST"], at = [79.8, 80.7, 81.7, 82.6];
        return <g opacity={s12} transform={enter(s12)}>
          <circle cx={CX} cy={PY} r={330} fill="url(#warm)" opacity={0.35} />
          {nm.map((n, i) => <g key={i} opacity={P(t, at[i], at[i] + 0.5)}><text x={CX} y={450 + i * 110} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={64} letterSpacing={5} fill={GOLD} style={{ filter: "drop-shadow(0 0 16px rgba(232,187,98,0.5))" }}>{n}</text></g>)}
          <Tag x={cx} y={950} text="NOT ADDED LATER" op={win(t, 83.7, 84.9)} col={PAPER} size={22} /><Tag x={cx} y={950} text="NOT FOUND ALONG THE WAY" op={win(t, 84.9, 86.7)} col={PAPER} size={22} /><Tag x={cx} y={950} text="ALREADY TRUE" op={P(t, 86.8, 87.6)} size={28} />
        </g>; })()}

      {/* 13 ninety-nine names settle into the ring */}
      {(() => { const n = 99; return <g opacity={s13} transform={enter(s13)}>
          {Array.from({ length: n }, (_, i) => { const k = P(t, 91.0 + (i / n) * 3.0, 92.0 + (i / n) * 3.0), ang = (i / n) * Math.PI * 2 - Math.PI / 2, rr = 230;
            return <circle key={i} cx={mix(CX + Math.cos(ang) * 520, CX + Math.cos(ang) * rr, k)} cy={mix(PY + Math.sin(ang) * 520, PY + Math.sin(ang) * rr, k)} r={5} fill={GOLD} opacity={k * 0.9} />; })}
          <Tag x={cx} y={PY + 8} text="99" op={P(t, 91.2, 92.4)} size={56} />
          <Tag x={cx} y={400} text="SAHIH AL-BUKHARI 2736" op={P(t, 88.4, 89.2)} size={22} />
        </g>; })()}

      {/* 14 to Him belong the best names */}
      <g opacity={s14} transform={enter(s14)}>
        <circle cx={CX} cy={PY} r={300 + 20 * Math.sin(t * 3)} fill="url(#warm)" opacity={0.6} />
        {Array.from({ length: 99 }, (_, i) => { const ang = (i / 99) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={CX + Math.cos(ang) * 230} cy={PY + Math.sin(ang) * 230} r={5 + 2 * Math.sin(t * 4 + i)} fill={GOLD} opacity={0.9} />; })}
        <Tag x={cx} y={400} text="TO HIM BELONG THE BEST NAMES" op={P(t, 96.4, 97.4)} size={22} />
        <Tag x={cx} y={450} text="QUR'AN 59:24" op={P(t, 97.4, 98.2)} col={PAPER} size={18} />
      </g>

      {/* 15 before everything: Allah and nothing else */}
      <g opacity={s15} transform={enter(s15)}>
        <circle cx={CX} cy={PY} r={260} fill="url(#warm)" opacity={0.6} />
        <text x={CX} y={PY + 28} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={92} letterSpacing={8} fill={GOLD} opacity={P(t, 100.8, 102.0)} style={{ filter: "drop-shadow(0 0 26px rgba(232,187,98,0.7))" }}>ALLAH</text>
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inC && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1140, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {inC && <Card op={cOp} k1={P(tReal, SAT + 0.5, SAT + 1.4)} k2={P(tReal, SAT + 1.6, SAT + 2.6)} kr={P(tReal, SAT + 3.6, SAT + 4.3)} ar={ARAB} arSize={50} refText="QUR&rsquo;AN &middot; 57:3" top={470}>
      He is <span style={gl}>the First</span> and <span style={gl}>the Last</span>, the <span style={gl}>Ascendant</span> and the <span style={gl}>Intimate</span>, and He is, of all things, <span style={gl}>Knowing</span>.</Card>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 103.2, 105.5)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1128, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 46, lineHeight: 1.2, color: GOLD }}>The Hidden Treasure</div>
      <div style={{ position: "absolute", top: 1196, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: "0.1em", color: "rgba(243,239,230,0.7)" }}>The Three Knowledges That Architect Reality</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
