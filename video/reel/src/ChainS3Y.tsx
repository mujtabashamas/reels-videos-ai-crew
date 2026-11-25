import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./s3y-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const ATS = [103.05, 105.9, 115.05], SHS = [6.0, 6.0, 7.5];
export const S3Y_FRAMES = Math.round((ATS[2] + SHS.reduce((x, y) => x + y, 0) + 0.3) * 30);
// new story time -> time of the original (longer) scene timeline, piece by piece
export const SEGS: [number, number, number, number][] = [[0, 8.4, 0, 7.9], [8.4, 12.9, 13.6, 17.0], [12.9, 16.8, 21.3, 24.9], [16.8, 19.4, 25.2, 29.6], [19.4, 24.9, 30.0, 35.6], [24.9, 27.6, 35.6, 40.4], [27.6, 33.1, 40.4, 47.6], [33.1, 35.8, 53.8, 55.9], [35.8, 38.6, 55.9, 58.9], [38.6, 42.5, 59.0, 64.0], [42.5, 50.5, 64.1, 72.4], [50.5, 52.9, 75.2, 77.6], [52.9, 56.1, 77.5, 80.9], [56.1, 59.1, 82.6, 85.8], [59.1, 62.9, 85.8, 89.6], [62.9, 68.9, 92.0, 98.2], [68.9, 74.1, 98.1, 103.8], [74.1, 76.5, 117.0, 121.0], [76.5, 87.6, 121.0, 132.0], [87.6, 92.3, 132.0, 137.0], [92.3, 97.8, 147.0, 152.9], [97.8, 102.0, 152.9, 157.0], [102.0, 103.06, 157.0, 157.95], [103.06, 105.91, 161.4, 162.5], [105.91, 111.0, 171.6, 177.7], [111.0, 115.06, 177.6, 181.85]];
const warp = (tn: number) => { for (const [na, nb, oa, ob] of SEGS) if (tn >= na && tn <= nb) return oa + (tn - na) * (ob - oa) / (nb - na); return SEGS[SEGS.length - 1][3]; };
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
const EMPH = new Set(["allah", "names", "name", "creator", "doorway", "taught", "made", "nothing", "first", "second", "knowing", "that", "what", "revelation", "created", "ending", "known"]);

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

const ARAB1 = "وَلِلَّهِ ٱلْأَسْمَآءُ ٱلْحُسْنَىٰ";
const ARAB36 = "وَكُلَّ شَىْءٍ أَحْصَيْنَٰهُ فِىٓ إِمَامٍۢ مُّبِينٍۢ";
const ARAB41 = "سَنُرِيهِمْ ءَايَٰتِنَا فِى ٱلْءَافَاقِ وَفِىٓ أَنفُسِهِمْ حَتَّىٰ يَتَبَيَّنَ لَهُمْ أَنَّهُ ٱلْحَقُّ";
const ARAB68 = "نٓ ۚ وَٱلْقَلَمِ وَمَا يَسْطُرُونَ";
const ARAB2 = "ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ عَلَّمَ ٱلْإِنسَٰنَ مَا لَمْ يَعْلَمْ";
const Icon: React.FC<{ kind: string; x: number; y: number; k: number; t: number }> = ({ kind, x, y, k, t }) => {
  const sw = { fill: "none", stroke: GOLD, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return <g opacity={k} transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * k})`}>
    {kind === "eye" && <g><path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" {...sw} /><circle cx={0} cy={0} r={38} {...sw} /><circle cx={0} cy={0} r={12} fill={GOLD} /><path d="M 20 -92 Q 90 -60 150 0" stroke={PAPER} strokeWidth={3} fill="none" strokeDasharray="8 10" opacity={0.7} /></g>}
    {kind === "mercy" && <g><path d="M 0 -120 Q 55 -35 0 20 Q -55 -35 0 -120 Z" {...sw} /><ellipse cx={0} cy={90} rx={90 + 14 * Math.sin(t * 3)} ry={22} {...sw} opacity={0.8} /><ellipse cx={0} cy={90} rx={150 + 18 * Math.sin(t * 3 + 1)} ry={38} {...sw} opacity={0.4} /></g>}
    {kind === "crown" && <g><path d="M -120 60 L -120 -40 L -60 10 L 0 -80 L 60 10 L 120 -40 L 120 60 Z" {...sw} /><line x1={-120} y1={90} x2={120} y2={90} stroke={GOLD} strokeWidth={5} /></g>}
    {kind === "bloom" && <g><circle cx={0} cy={0} r={12} fill={GOLD} />{[50, 100, 150].map((r, i) => <circle key={i} cx={0} cy={0} r={r * (0.7 + 0.3 * k)} {...sw} opacity={0.9 - i * 0.25} />)}</g>}
    {kind === "compass" && <g><circle cx={0} cy={-80} r={14} fill={GOLD} /><line x1={0} y1={-70} x2={-70} y2={90} stroke={GOLD} strokeWidth={5} strokeLinecap="round" /><line x1={0} y1={-70} x2={70} y2={90} stroke={GOLD} strokeWidth={5} strokeLinecap="round" /><path d="M -150 100 A 160 160 0 0 0 150 100" {...sw} opacity={0.7} strokeDasharray="10 10" /></g>}
    {kind === "infinity" && <g><path d="M 0 0 C 40 -90 140 -90 140 0 C 140 90 40 90 0 0 C -40 -90 -140 -90 -140 0 C -140 90 -40 90 0 0 Z" {...sw} /></g>}
    {kind === "nodes" && <g>{Array.from({ length: 19 }, (_, i) => { const a = i * 2.4, r = 18 + (i % 6) * 24; return <circle key={i} cx={Math.cos(a) * r * 1.3} cy={Math.sin(a) * r} r={7} fill={GOLD} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />; })}<circle r={150} {...sw} opacity={0.4} /></g>}
    {kind === "clay" && <g><rect x={-90} y={-100} width={180} height={200} rx={10} {...sw} opacity={1 - k * 0.8} /><rect x={-90} y={-100} width={180} height={200} rx={90} {...sw} opacity={k} /></g>}
  </g>;
};


const Dial: React.FC<{ x: number; y: number; r: number; label: string; k: number; nudge?: number; t: number; big?: boolean }> = ({ x, y, r, label, k, nudge = 0, t, big }) => {
  const ang = -60 + 120 * 0.5 + nudge * 38;
  return <g opacity={k} transform={`translate(${x} ${y}) scale(${0.92 + 0.08 * k})`}>
    <circle r={r} fill="rgba(11,18,24,0.9)" stroke={GOLD} strokeWidth={big ? 5 : 3.5} />
    {Array.from({ length: 21 }, (_, i) => { const a = (-60 + i * 6) * Math.PI / 180 - Math.PI / 2; return <line key={i} x1={Math.cos(a) * (r - 8)} y1={Math.sin(a) * (r - 8)} x2={Math.cos(a) * (r - (i % 5 === 0 ? 24 : 15))} y2={Math.sin(a) * (r - (i % 5 === 0 ? 24 : 15))} stroke={PAPER} strokeWidth={i % 5 === 0 ? 2.5 : 1.5} opacity={0.6} />; })}
    <line x1={0} y1={0} x2={Math.cos((ang - 90) * Math.PI / 180) * (r - 18)} y2={Math.sin((ang - 90) * Math.PI / 180) * (r - 18)} stroke={nudge > 0.3 ? "#d4675b" : GOLD} strokeWidth={big ? 4 : 3} strokeLinecap="round" />
    <circle r={big ? 9 : 7} fill={GOLD} />
    <Tag x={0} y={r + 34} text={label} op={0.95} col={PAPER} size={big ? 17 : 14} />
  </g>;
};


const CardsData = [
  { ar: "وَلِلَّهِ ٱلْأَسْمَآءُ ٱلْحُسْنَىٰ", arSize: 74, top: 560, ref: "QUR’AN · 7:180", en: <>And to <span style={gl}>Allah</span> belong <span style={gl}>the best names</span>.</> },
  { ar: ARAB68, arSize: 92, top: 560, ref: "QUR’AN · 68:1", en: <>Nun. By <span style={gl}>the Pen</span> and what they inscribe.</> },
  { ar: ARAB41, arSize: 46, top: 500, ref: "QUR’AN · 41:53", en: <>We will show them <span style={gl}>Our signs</span> in the horizons and within themselves until it becomes clear to them that it is the truth.</> },
];
const Cloud: React.FC<{ k: number; t: number; cx: number; cy: number; spread: number; n?: number; op?: number }> = ({ k, t, cx, cy, spread, n = 90, op = 1 }) => (
  <g opacity={op}>{Array.from({ length: n }, (_, i) => { const a = rnd(i + 3) * Math.PI * 2, r = Math.sqrt(rnd(i + 9)) * spread * k; return <circle key={i} cx={cx + Math.cos(a) * r * 1.5 + 5 * Math.sin(t * 2 + i)} cy={cy + Math.sin(a) * r * 0.8 + 5 * Math.cos(t * 2 + i)} r={3 + rnd(i + 21) * 4} fill={i % 7 === 0 ? GOLD : PAPER} opacity={0.35 + 0.5 * rnd(i + 31)} />; })}</g>
);
const Grid: React.FC<{ lit: number; k: number; one?: boolean; t: number }> = ({ lit, k, one, t }) => (
  <g opacity={k}>{Array.from({ length: 40 }, (_, i) => { const x = 200 + (i % 8) * 97, y = 480 + Math.floor(i / 8) * 90; const on = one ? i === 19 : rnd(i + 5) < lit; return <circle key={i} cx={x} cy={y} r={on ? 14 : 8} fill={on ? GOLD : PAPER} opacity={on ? 1 : 0.3} style={on ? { filter: "drop-shadow(0 0 14px rgba(232,187,98,0.8))" } : undefined} />; })}</g>
);

export const ChainS3Y: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30;
  let acc = 0, tn = -1, cardIdx = -1, cardStart = 0;
  for (let i = 0; i < ATS.length; i++) {
    if (tReal < ATS[i] + acc) { tn = tReal - acc; break; }
    if (tReal < ATS[i] + acc + SHS[i]) { tn = ATS[i]; cardIdx = i; cardStart = ATS[i] + acc; break; }
    acc += SHS[i];
  }
  if (tn < 0) { tn = ATS[ATS.length - 1]; }
  const t = warp(tn);
  const total = ATS[ATS.length - 1] + SHS.reduce((x, y) => x + y, 0) + 0.3;
  const cardLocal = cardIdx >= 0 ? tReal - cardStart : 0;
  const lastCard = cardIdx === ATS.length - 1;
  const cOp = cardIdx >= 0 ? L(cardLocal, 0.05, 0.7) * (lastCard ? 1 : 1 - L(cardLocal, SHS[cardIdx] - 0.7, SHS[cardIdx] - 0.05)) : 0;
  const end = L(tReal, total - 0.3 - 0.9, total - 0.3 - 0.2);
  const seg = (a0: number, b0: number, fade = 0.35) => L(t, a0, a0 + fade) * (1 - L(t, b0 - fade, b0));
  const enter = (k: number) => `translate(540 960) scale(${0.94 + 0.06 * Math.min(1, k * 1.6)}) translate(-540 -960)`;
  const cx = 540, PY = 640;
  const tw = (a: number, b: number) => L(t, a, a + 0.12) * (1 - L(t, b - 0.12, b));
  const ILL = (op: number) => <Tag x={cx} y={1010} text="AN ILLUSTRATION OF THE IDEA" op={op * 0.55} col={PAPER} size={13} />;
  const W = [seg(0, 10.5, 0.4), seg(10.4, 25.0), seg(24.9, 35.7), seg(35.6, 40.5), seg(40.4, 53.9), seg(53.8, 59.1), seg(59.0, 77.6), seg(77.5, 92.1), seg(92.0, 98.2), seg(98.1, 103.8), seg(103.7, 115.8), seg(115.7, 138.8), seg(138.7, 153.0), seg(152.9, 157.99, 0.25), seg(158.0, 161.5, 0.2), seg(161.4, 162.5, 0.15), seg(162.45, 171.65, 0.25), seg(171.55, 177.7), seg(177.6, 181.85, 0.25)];
  const nud = i0x(t);
  const lost = [134.4, 136.0, 137.4];
  const Wd = (x: number, y: number, label: string, a: number, nudge = 0) => <g opacity={P(t, a, a + 0.7) * (1 - L(t, 138.0, 138.7))}><Dial x={x} y={y} r={100} label={label} k={1} t={t} nudge={nudge} /></g>;

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("s3y-mix.wav")} volume={(fr) => interpolate(fr, [S3Y_FRAMES - 60, S3Y_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.5} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.25} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.04 + 0.1 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* 1 at the smallest level: not things, possibilities */}
      <g opacity={W[0]} transform={enter(W[0])}>
        <Tag x={cx} y={400} text="THE SMALLEST LEVEL" op={P(t, 1.8, 2.6)} col={PAPER} size={22} />
        <Orb x={CX} y={PY} k={P(t, 0.3, 1.1) * (1 - P(t, 5.6, 6.8) * 0.6)} r={14} t={t} />
        <Cloud k={P(t, 5.8, 7.8)} t={t} cx={CX} cy={PY} spread={300} op={P(t, 5.8, 6.6)} />
        <Tag x={cx} y={950} text="NOT THINGS" op={tw(4.5, 6.0)} size={24} />
        <Tag x={cx} y={950} text="POSSIBILITIES" op={P(t, 6.4, 7.2)} size={26} />
        <text x={cx} y={900} textAnchor="middle" fontFamily={serifI} fontSize={100} fill={GOLD} opacity={P(t, 9.0, 9.7) * 0.6}>why?</text>
        {ILL(P(t, 1.8, 2.6))}
      </g>

      {/* 2 not here or there until measured: a cloud; the wave function; they still argue */}
      <g opacity={W[1]} transform={enter(W[1])}>
        <g opacity={tw(10.6, 13.7)}><circle cx={290} cy={PY} r={26} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.5} /><circle cx={790} cy={PY} r={26} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.5} /><Tag x={290} y={PY + 80} text="HERE?" op={0.9} col={PAPER} size={20} /><Tag x={790} y={PY + 80} text="THERE?" op={0.9} col={PAPER} size={20} />
          <circle cx={540 + 250 * Math.sin(t * 7)} cy={PY} r={12} fill={GOLD} opacity={0.9} /></g>
        <g opacity={tw(13.7, 19.0)}><Cloud k={P(t, 14.0, 16.4)} t={t} cx={CX} cy={PY} spread={340} /><Tag x={cx} y={420} text="UNTIL IT IS MEASURED" op={P(t, 14.2, 14.9)} col={PAPER} size={22} /><Tag x={cx} y={1000} text="A CLOUD OF POSSIBILITIES" op={P(t, 17.0, 17.8)} size={24} /></g>
        <g opacity={tw(19.0, 21.4)}><path d={`M 80 ${PY} ` + Array.from({ length: 60 }, (_, i) => `L ${80 + i * 16.7} ${PY + 90 * Math.sin(i * 0.5 + t * 3) * Math.exp(-Math.pow((i - 30) / 18, 2))}`).join(" ")} fill="none" stroke={GOLD} strokeWidth={4} /><Tag x={cx} y={420} text="THE WAVE FUNCTION" op={P(t, 19.4, 20.2)} size={26} /></g>
        <g opacity={P(t, 21.5, 22.3)}><text x={cx} y={PY + 20} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={80} fill={PAPER}>MEASURED</text><text x={cx + 360} y={PY - 30} textAnchor="middle" fontFamily={serifI} fontSize={120} fill={GOLD} opacity={0.5 + 0.3 * Math.sin(t * 4)}>?</text><Tag x={cx} y={420} text="THEY STILL ARGUE" op={P(t, 21.6, 22.4)} col={PAPER} size={24} /></g>
      </g>

      {/* 3 not proof, a direction: before it becomes one, a complete map */}
      <g opacity={W[2]} transform={enter(W[2])}>
        <Tag x={cx} y={400} text="NOT PROOF. A DIRECTION." op={tw(25.2, 29.8)} col={PAPER} size={24} />
        <g opacity={P(t, 27.8, 28.8) * (1 - L(t, 29.6, 30.2))}><line x1={250} y1={PY} x2={800 * P(t, 28.0, 29.4) + 250} y2={PY} stroke={GOLD} strokeWidth={5} /><path d={`M ${250 + 800 * P(t, 28.0, 29.4)} ${PY} l -26 -18 l 0 36 z`} fill={GOLD} /></g>
        <Grid lit={0.9} k={P(t, 30.2, 31.2)} t={t} one={t > 31.4} />
        <Tag x={cx} y={400} text="A COMPLETE MAP OF EVERYTHING IT COULD BE" op={P(t, 32.6, 33.6)} size={19} />
        {ILL(P(t, 30.4, 31.2))}
      </g>

      {/* 4 where does a complete map come from? follow it */}
      <g opacity={W[3]} transform={enter(W[3])}>
        <Grid lit={0.5} k={0.5} t={t} />
        <text x={cx} y={760} textAnchor="middle" fontFamily={serifI} fontSize={190} fill={GOLD} opacity={P(t, 36.0, 37.2) * 0.5}>?</text>
        <Tag x={cx} y={400} text="WHERE DOES IT COME FROM?" op={P(t, 35.8, 36.6)} col={PAPER} size={24} />
        <g opacity={P(t, 39.0, 39.8)}><line x1={cx} y1={900} x2={cx} y2={900 + 120 * P(t, 39.0, 40.2)} stroke={GOLD} strokeWidth={4} /><Tag x={cx} y={1060} text="FOLLOW IT" op={1} size={26} /></g>
      </g>

      {/* 5 something that needs nothing: nothing outside, nothing to learn from, nothing hidden */}
      <g opacity={W[4]} transform={enter(W[4])}>
        <circle cx={CX} cy={PY} r={230} fill="none" stroke={PAPER} strokeWidth={2} strokeDasharray="8 12" opacity={0.4 * P(t, 40.8, 41.8)} />
        <Orb x={CX} y={PY} k={P(t, 40.8, 41.6)} r={14} t={t} />
        <Tag x={cx} y={370} text="NOTHING OUTSIDE IT" op={tw(42.6, 44.0)} col={PAPER} size={24} />
        <Tag x={cx} y={370} text="NOTHING TO LEARN FROM" op={tw(43.9, 45.4)} col={PAPER} size={24} />
        <Tag x={cx} y={370} text="NOTHING TO HIDE FROM IT" op={tw(45.3, 47.5)} col={PAPER} size={24} />
        <circle cx={CX} cy={PY} r={230 * P(t, 47.8, 49.4)} fill="url(#warm)" opacity={0.65 * P(t, 47.8, 48.8)} />
        <Tag x={cx} y={370} text="IT KNOWS ITSELF FULLY" op={P(t, 48.0, 48.8)} size={26} />
        <Tag x={cx} y={1000} text="THERE IS NOTHING ELSE" op={P(t, 52.0, 52.8)} col={PAPER} size={20} />
        {ILL(P(t, 41.0, 41.8))}
      </g>

      {/* 6 no gaps; what does a complete knowing hold? */}
      <g opacity={W[5]} transform={enter(W[5])}>
        <circle cx={CX} cy={PY} r={230} fill="url(#warm)" opacity={0.6} /><circle cx={CX} cy={PY} r={230} fill="none" stroke={GOLD} strokeWidth={4} opacity={P(t, 54.2, 55.6)} pathLength={1} strokeDasharray="1 1" />
        <Orb x={CX} y={PY} k={1} r={14} t={t} />
        <Tag x={cx} y={370} text="NO GAPS" op={P(t, 54.4, 55.2)} size={30} />
        <text x={cx} y={940} textAnchor="middle" fontFamily={serifI} fontSize={64} fill={PAPER} opacity={P(t, 56.4, 57.4)}>what does it hold?</text>
      </g>

      {/* 7 everything it is: the names, received */}
      <g opacity={W[6]} transform={enter(W[6])}>
        <Tag x={cx} y={400} text="EVERYTHING IT IS" op={P(t, 59.2, 60.2) * (1 - L(t, 63.6, 64.2))} size={26} />
        <Tag x={cx} y={450} text="WORDS WE DID NOT INVENT" op={P(t, 61.2, 62.2) * (1 - L(t, 63.6, 64.2))} col={PAPER} size={20} />
        {([["The Ever-Living", "infinity", 64.2, 65.4, "ٱلْحَىُّ"], ["The All-Knowing", "nodes", 65.5, 66.55, "ٱلْعَلِيمُ"], ["The Knower of the unseen and the witnessed", "eye", 66.6, 69.35, "عَٰلِمُ ٱلْغَيْبِ وَٱلشَّهَٰدَةِ"], ["The Entirely Merciful", "mercy", 69.4, 71.05, "ٱلرَّحْمَٰنُ"], ["The Sovereign", "crown", 71.1, 72.35, "ٱلْمَلِكُ"]] as [string, string, number, number, string][]).map(([nm, kind, a, b, ar], i) => <g key={i} opacity={tw(a - 0.1, b + 0.1)}><Icon kind={kind} x={cx} y={530} k={P(t, a, a + 0.5)} t={t} /><text x={cx} y={880} textAnchor="middle" fontFamily={arabic} fontSize={ar.length > 14 ? 78 : 104} fill={GOLD} direction="rtl" style={{ filter: "drop-shadow(0 0 22px rgba(232,187,98,0.5))" }}>{ar}</text><text x={cx} y={985} textAnchor="middle" fontFamily={serifI} fontSize={nm.length > 24 ? 36 : 50} fill={PAPER} opacity={0.9}>{nm}</text></g>)}
        <g opacity={P(t, 72.5, 73.1) * (1 - L(t, 75.0, 75.6))}><text x={cx} y={540} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={70} fill={PAPER} opacity={0.5}>DEFINE</text><line x1={360} y1={520} x2={720} y2={520} stroke={GOLD} strokeWidth={4} opacity={P(t, 73.0, 73.5)} /><text x={cx} y={680} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={70} fill={PAPER} opacity={0.5 * P(t, 73.9, 74.4)}>DECODE</text><line x1={360} y1={660} x2={720} y2={660} stroke={GOLD} strokeWidth={4} opacity={P(t, 74.5, 75.0)} /></g>
        <g opacity={P(t, 75.3, 76.1) * (1 - L(t, 77.0, 77.6))}><text x={cx} y={820} textAnchor="middle" fontFamily={serifI} fontSize={96} fill={GOLD} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.5))" }}>receive</text><path d="M 400 900 Q 540 1010 680 900" fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />{Array.from({ length: 5 }, (_, i) => <circle key={i} cx={470 + i * 35} cy={860 + ((t * 40 + i * 26) % 90)} r={6} fill="#fff3cf" opacity={0.7} />)}</g>
      </g>

      {/* 8 everything it could bring about: Creator, Inventor, Fashioner; every possibility already there */}
      <g opacity={W[7]} transform={enter(W[7])}>
        <Tag x={cx} y={400} text="EVERYTHING IT COULD BRING ABOUT" op={P(t, 77.8, 78.6) * (1 - L(t, 82.2, 82.8))} size={22} />
        {([["The Creator", "bloom", 82.6, 83.5, "ٱلْخَٰلِقُ"], ["The Inventor", "compass", 83.5, 84.6, "ٱلْبَارِئُ"], ["The Fashioner", "clay", 84.6, 85.75, "ٱلْمُصَوِّرُ"]] as [string, string, number, number, string][]).map(([nm, kind, a, b, ar], i) => <g key={i} opacity={tw(a - 0.1, b + 0.1)}><Icon kind={kind} x={cx} y={530} k={P(t, a, a + 0.5)} t={t} /><text x={cx} y={880} textAnchor="middle" fontFamily={arabic} fontSize={104} fill={GOLD} direction="rtl" style={{ filter: "drop-shadow(0 0 22px rgba(232,187,98,0.5))" }}>{ar}</text><text x={cx} y={985} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={PAPER} opacity={0.9}>{nm}</text></g>)}
        <g opacity={P(t, 85.8, 86.6) * (1 - L(t, 89.4, 89.9))}><Icon kind="bloom" x={cx} y={640} k={1} t={t} /><path d="M 500 650 L 540 590 L 580 650 Z" fill="none" stroke={PAPER} strokeWidth={3} opacity={0.7} /><circle cx={540} cy={690} r={20} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.7} /><Tag x={cx} y={1000} text="ALREADY HOLDS WHAT WILL BE MADE" op={1} size={20} /></g>
        <Grid lit={P(t, 89.7, 91.3)} k={P(t, 89.6, 90.4)} t={t} />
        <Tag x={cx} y={400} text="EVERY POSSIBILITY. ALREADY THERE." op={P(t, 90.0, 90.8)} size={22} />
      </g>

      {/* 9 not before in time; before in order: first the plan, then the thing */}
      <g opacity={W[8]} transform={enter(W[8])}>
        <g opacity={P(t, 92.4, 93.0)}><text x={cx} y={560} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={64} fill={PAPER} opacity={0.5}>BEFORE IN TIME</text><line x1={220} y1={542} x2={860} y2={542} stroke={GOLD} strokeWidth={4} opacity={P(t, 93.0, 93.6)} /></g>
        <text x={cx} y={700} textAnchor="middle" fontFamily={serifI} fontSize={86} fill={GOLD} opacity={P(t, 94.2, 95.0)} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.5))" }}>before in order</text>
        <g opacity={P(t, 95.6, 96.2)}><rect x={190} y={800} width={290} height={130} rx={16} fill="none" stroke={GOLD} strokeWidth={4} /><text x={335} y={885} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={54} fill={GOLD}>PLAN</text></g>
        <g opacity={P(t, 96.5, 97.2)}><line x1={490} y1={865} x2={590} y2={865} stroke={GOLD} strokeWidth={4} /><path d="M 600 865 l -24 -16 l 0 32 z" fill={GOLD} /><rect x={610} y={800} width={290} height={130} rx={16} fill="none" stroke={PAPER} strokeWidth={4} /><text x={755} y={885} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={54} fill={PAPER}>THING</text></g>
      </g>

      {/* 10 that is the second knowledge: what has been made known, the names and the plan */}
      <g opacity={W[9]} transform={enter(W[9])}>
        <circle cx={CX} cy={PY} r={240 * P(t, 98.4, 100.4)} fill="url(#warm)" opacity={0.5} />
        <text x={cx} y={600} textAnchor="middle" fontFamily={serifI} fontSize={104} fill={GOLD} opacity={P(t, 98.5, 99.3)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.55))" }}>the second</text>
        <text x={cx} y={720} textAnchor="middle" fontFamily={serifI} fontSize={104} fill={GOLD} opacity={P(t, 98.9, 99.7)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.55))" }}>knowledge</text>
        <Tag x={cx} y={860} text="WHAT HAS BEEN MADE KNOWN" op={P(t, 99.9, 100.7)} col={PAPER} size={24} />
        <Tag x={cx} y={930} text="THE NAMES  ·  THE PLAN" op={P(t, 101.5, 102.3)} size={26} />
      </g>

      {/* 11 nothing improvised; the quantum level is the plan of every possibility before it becomes one */}
      <g opacity={W[10]} transform={enter(W[10])}>
        <Tag x={cx} y={380} text="NOTHING IMPROVISED" op={tw(104.0, 107.0)} col={PAPER} size={24} />
        <Tag x={cx} y={380} text="KNOWN BEFORE IT WAS BUILT" op={tw(106.9, 109.3)} size={24} />
        <Tag x={cx} y={380} text="THE QUANTUM LEVEL" op={tw(109.2, 111.7)} col={PAPER} size={24} />
        <g opacity={P(t, 109.4, 110.4)}><Cloud k={1 - P(t, 113.8, 114.8)} t={t} cx={CX} cy={PY} spread={300} /><circle cx={CX} cy={PY} r={16} fill={GOLD} opacity={P(t, 114.0, 114.8)} style={{ filter: "drop-shadow(0 0 16px rgba(232,187,98,0.9))" }} /></g>
        <Tag x={cx} y={1000} text="THE PLAN OF EVERY POSSIBILITY" op={tw(111.6, 113.9)} size={22} />
        <Tag x={cx} y={1000} text="BEFORE IT BECOMES ONE" op={P(t, 113.9, 114.7)} size={22} />
        <Grid lit={0.9} k={0.6 * P(t, 103.9, 104.8) * (1 - L(t, 109.0, 109.6))} t={t} />
      </g>

      {/* 12 the settings of the whole universe: four dials; change one and the stars go out */}
      <g opacity={W[11]} transform={enter(W[11])}>
        <Tag x={cx} y={400} text="THE SETTINGS OF THE UNIVERSE" op={P(t, 117.9, 118.7) * (1 - L(t, 138.0, 138.7))} col={PAPER} size={22} />
        {Wd(300, 520, "GRAVITY", 121.1, nud)}{Wd(780, 520, "STRONG FORCE", 122.7)}{Wd(300, 900, "ELECTROMAGNETIC", 124.3)}{Wd(780, 900, "COSMOLOGICAL CONSTANT", 126.1)}
        <text x={780} y={1092} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={GOLD} opacity={P(t, 128.3, 129.1) * (1 - L(t, 137.8, 138.5))}>1 in 10<tspan dy={-20} fontSize={32}>120</tspan></text>
        <Tag x={780} y={1124} text="SOURCE · POLCHINSKI, ARXIV 0708.4231" op={P(t, 129.0, 129.8) * (1 - L(t, 131.6, 132.2)) * 0.6} col={PAPER} size={11} />
        {["NO STARS FORM", "NO CARBON EXISTS", "NO COMPLEXITY EMERGES"].map((tx, i) => <g key={i} opacity={L(t, lost[i] - 0.1, lost[i] + 0.5) * (1 - L(t, 138.0, 138.7))}><text x={cx} y={705 + i * 46} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={32} fill={PAPER}>{tx}</text><line x1={310} y1={697 + i * 46} x2={770} y2={697 + i * 46} stroke="#d4675b" strokeWidth={4} opacity={L(t, lost[i] + 0.3, lost[i] + 0.8)} /></g>)}
      </g>

      {/* 13 fine-tuning problem; a setting that exact looks like a decision; not randomness, architecture */}
      <g opacity={W[12]} transform={enter(W[12])}>
        <text x={250} y={600} textAnchor="middle" fontFamily={serifI} fontSize={52} fill={PAPER} opacity={P(t, 143.2, 143.8) * (1 - L(t, 147.0, 147.5))}>coincidence?</text>
        <text x={640} y={720} textAnchor="middle" fontFamily={serifI} fontSize={52} fill={PAPER} opacity={P(t, 144.1, 144.7) * (1 - L(t, 147.0, 147.5))}>calibration?</text>
        <text x={540} y={840} textAnchor="middle" fontFamily={serifI} fontSize={52} fill={GOLD} opacity={P(t, 145.3, 146.0) * (1 - L(t, 147.0, 147.5))}>not yet understood</text>
        <Tag x={cx} y={400} text="THE FINE-TUNING PROBLEM" op={tw(138.9, 147.0)} col={PAPER} size={22} />
        <g opacity={tw(147.3, 150.2)}><Dial x={cx} y={660} r={150} label="A SETTING THAT EXACT" k={1} t={t} big /><text x={cx} y={940} textAnchor="middle" fontFamily={serifI} fontSize={84} fill={GOLD} opacity={P(t, 148.9, 149.6)}>a decision</text></g>
        <g opacity={P(t, 150.3, 151.0) * (1 - L(t, 152.6, 153.0))}><text x={cx} y={660} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={72} fill={PAPER} opacity={0.5}>NOT RANDOMNESS</text><line x1={190} y1={640} x2={890} y2={640} stroke={GOLD} strokeWidth={4} opacity={P(t, 150.8, 151.4)} /><text x={cx} y={820} textAnchor="middle" fontFamily={serifI} fontSize={112} fill={GOLD} opacity={P(t, 151.5, 152.2)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.5))" }}>architecture.</text></g>
      </g>

      {/* 14 revealed fourteen centuries ago: the names */}
      <g opacity={W[13]} transform={enter(W[13])}>
        <rect x={340} y={440} width={400} height={540} rx={22} fill="#0b1218" stroke={GOLD} strokeWidth={4} opacity={P(t, 153.2, 154.2)} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={390} y1={510 + i * 56} x2={390 + (i % 3 === 2 ? 190 : 300) * P(t, 154.4 + i * 0.25, 154.9 + i * 0.25)} y2={510 + i * 56} stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.7} />)}
        <Tag x={cx} y={390} text="REVEALED FOURTEEN CENTURIES AGO" op={P(t, 153.3, 154.1)} col={PAPER} size={20} />
        <text x={cx} y={1100} textAnchor="middle" fontFamily={serifI} fontSize={90} fill={GOLD} opacity={P(t, 157.3, 157.8)}>the names</text>
      </g>

      {/* 15 a register where all things are counted */}
      <g opacity={W[14]} transform={enter(W[14])}>
        {Array.from({ length: 7 }, (_, i) => <g key={i} opacity={P(t, 158.5 + i * 0.35, 158.9 + i * 0.35)}><line x1={240} y1={500 + i * 70} x2={840} y2={500 + i * 70} stroke={PAPER} strokeWidth={2} opacity={0.5} /><circle cx={270} cy={480 + i * 70} r={8} fill={GOLD} /><rect x={320} y={470 + i * 70} width={120 + (i % 3) * 100} height={14} rx={7} fill={GOLD} opacity={0.6} /><text x={800} y={488 + i * 70} textAnchor="end" fontFamily={sans} fontWeight={600} fontSize={26} fill={PAPER} opacity={0.8}>{i + 1}</text></g>)}
        <Tag x={cx} y={400} text="A REGISTER, WHERE ALL THINGS ARE COUNTED" op={P(t, 158.4, 159.2)} size={19} />
      </g>

      {/* 16 a pen */}
      <g opacity={W[15]} transform={enter(W[15])}>
        <g transform="translate(540 700) rotate(35)"><path d="M 0 0 L 20 -190 L 54 0 L 27 50 Z" fill={GOLD} /><path d="M 27 50 L 17 15 L 37 15 Z" fill="#fff3cf" /></g>
        <Tag x={cx} y={400} text="A PEN" op={P(t, 161.7, 162.2)} size={26} />
      </g>

      {/* 17 the first thing created was the pen: write what is decreed about everything */}
      <g opacity={W[16]} transform={enter(W[16])}>
        <Tag x={cx} y={390} text="A SAYING OF THE PROPHET" op={P(t, 162.9, 163.7)} col={PAPER} size={22} />
        <rect x={330} y={560} width={420} height={400} rx={18} fill="#0b1218" stroke={GOLD} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={370} y1={620 + i * 56} x2={370 + (i % 3 === 2 ? 220 : 340) * P(t, 168.4 + i * 0.5, 169.0 + i * 0.5)} y2={620 + i * 56} stroke={GOLD} strokeWidth={4} strokeLinecap="round" />)}
        <g transform={`translate(${360 + 300 * (0.5 + 0.5 * Math.sin(P(t, 168.4, 171.4) * 14))} ${600 + 56 * Math.min(5, Math.floor(P(t, 168.4, 171.4) * 6))}) rotate(35)`} opacity={P(t, 165.6, 166.4)}><path d="M 0 0 L 20 -150 L 44 0 L 22 40 Z" fill={GOLD} /></g>
        <Tag x={cx} y={1040} text="THE FIRST THING CREATED" op={tw(165.9, 168.3)} size={20} />
        <Tag x={cx} y={1040} text="WRITE WHAT IS DECREED ABOUT EVERYTHING" op={P(t, 168.5, 169.3)} size={18} />
      </g>

      {/* 18 written before it was built: the same conclusion from the other direction */}
      <g opacity={W[17]} transform={enter(W[17])}>
        <g opacity={P(t, 172.4, 173.2)}><line x1={cx} y1={420} x2={cx} y2={420 + 250 * P(t, 172.4, 173.6)} stroke={PAPER} strokeWidth={4} /><Tag x={cx} y={390} text="LOGIC" op={1} col={PAPER} size={22} /></g>
        <g opacity={P(t, 173.0, 173.8)}><line x1={cx} y1={960} x2={cx} y2={960 - 250 * P(t, 173.0, 174.2)} stroke={GOLD} strokeWidth={4} /><Tag x={cx} y={1000} text="REVELATION" op={1} size={22} /></g>
        <circle cx={CX} cy={705} r={90 * P(t, 174.0, 175.0)} fill="url(#warm)" opacity={0.9} /><circle cx={CX} cy={705} r={14} fill="#fff3cf" opacity={P(t, 174.0, 174.6)} />
        <Tag x={cx} y={1075} text="THE SAME CONCLUSION" op={P(t, 174.8, 175.6)} size={26} />
      </g>

      {/* 19 read the signs: in the horizons and within themselves */}
      <g opacity={W[18]} transform={enter(W[18])}>
        <line x1={120} y1={620} x2={960} y2={620} stroke={PAPER} strokeWidth={2} opacity={0.5 * P(t, 178.0, 178.8)} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={140 + rnd(i + 4) * 800} cy={380 + rnd(i + 14) * 220} r={1.8 + rnd(i + 24) * 3} fill={PAPER} opacity={P(t, 178.0 + i * 0.03, 178.8 + i * 0.03) * (0.5 + 0.4 * Math.sin(t * 2 + i))} />)}
        <Tag x={cx} y={350} text="IN THE HORIZONS" op={P(t, 178.2, 179.0)} col={PAPER} size={22} />
        <circle cx={CX} cy={820} r={110 * P(t, 178.6, 179.8)} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.9} /><Orb x={CX} y={820} k={P(t, 179.0, 179.8)} r={12} t={t} />
        <Tag x={cx} y={1020} text="WITHIN THEMSELVES" op={P(t, 179.2, 180.0)} size={22} />
        </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && cardIdx < 0 && CHUNKS.map((c, i) => {
      if (tn < c.a - 0.02 || tn > c.b + 0.02) return null;
      const o = interpolate(tn, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1140, opacity: o }}><Words text={c.text} t={tn} size={c.size} times={c.times} /></div>;
    })}
    {cardIdx >= 0 && (() => { const cd = CardsData[cardIdx]; const d = SHS[cardIdx];
      return <Card op={cOp} k1={P(cardLocal, 0.5, 1.4)} k2={P(cardLocal, cd.ar ? 1.6 : 0.6, cd.ar ? 2.8 : 2.0)} kr={P(cardLocal, d - 3.2, d - 2.5)} ar={cd.ar} arSize={cd.arSize || 1} refText={cd.ref} top={cd.top}>{cd.en}</Card>; })()}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1128, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 46, lineHeight: 1.2, color: GOLD }}>The Hidden Treasure</div>
      <div style={{ position: "absolute", top: 1196, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: "0.1em", color: "rgba(243,239,230,0.7)" }}>The Three Knowledges That Architect Reality</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
const i0x = (t: number) => (t >= 132.2 ? Math.min(1, (t - 132.2) / 1.1) : 0);
