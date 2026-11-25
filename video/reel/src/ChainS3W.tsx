import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./s3w-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const AT1 = 44.7, SH1 = 6.6, AT2 = 88.9, SH2 = 6.0, AT3 = 154.5, SH3 = 7.0;
export const S3W_FRAMES = Math.round((AT3 + SH1 + SH2 + SH3 + 0.3) * 30);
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

export const ChainS3W: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30;
  const t = tReal < AT1 ? tReal : tReal < AT1 + SH1 ? AT1 : tReal < AT2 + SH1 ? tReal - SH1 : tReal < AT2 + SH1 + SH2 ? AT2 : tReal < AT3 + SH1 + SH2 ? tReal - SH1 - SH2 : AT3;
  const B2 = AT2 + SH1, B3 = AT3 + SH1 + SH2;
  const in1 = tReal >= AT1 && tReal < AT1 + SH1, in2 = tReal >= B2 && tReal < B2 + SH2, in3 = tReal >= B3;
  const cardOp = (a: number, d: number) => L(tReal, a + 0.05, a + 0.7) * (in3 && a === B3 ? 1 : 1 - L(tReal, a + d - 0.7, a + d - 0.05));
  const end = L(tReal, B3 + SH3 - 0.9, B3 + SH3 - 0.2);
  const seg = (a0: number, b0: number, fade = 0.35) => L(t, a0, a0 + fade) * (1 - L(t, b0 - fade, b0));
  const enter = (k: number) => `translate(540 960) scale(${0.94 + 0.06 * Math.min(1, k * 1.6)}) translate(-540 -960)`;
  const cx = 540, PY = 640;
  const tw = (a: number, b: number) => L(t, a, a + 0.12) * (1 - L(t, b - 0.12, b));
  const ILL = (op: number) => <Tag x={cx} y={1010} text="AN ILLUSTRATION OF THE IDEA" op={op * 0.55} col={PAPER} size={13} />;
  const s1 = seg(0, 10.3, 0.4), s2 = seg(10.2, 19.3), s3 = seg(19.2, 31.5), s4 = seg(31.4, 38.4), s5 = seg(38.3, 44.8, 0.25), s6 = seg(44.9, 54.9), s7 = seg(54.8, 60.4), s8 = seg(60.3, 69.4), s9 = seg(69.3, 80.2), s10 = seg(80.1, 88.95, 0.25), s11 = seg(89.0, 137.9), s12 = seg(137.8, 145.8), s13 = seg(145.7, 149.9), s14 = seg(149.8, 154.6, 0.25);
  const knock = (a: number) => { const k = L(t, a, a + 0.9); return k > 0 && k < 1 ? <circle cx={300} cy={650} r={20 + 190 * k} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.8 * (1 - k)} /> : null; };
  const NAMES: [string, string, number, number][] = [["The Knower of the unseen and the witnessed", "eye", 46.3, 48.95], ["The Entirely Merciful", "mercy", 49.1, 50.7], ["The Sovereign", "crown", 50.8, 51.65], ["The Creator", "bloom", 51.7, 52.55], ["The Inventor", "compass", 52.6, 53.55], ["The Fashioner", "clay", 53.6, 54.9]];
  const dots = Array.from({ length: 100 }, (_, i) => ({ x: CX - 225 + (i % 10) * 50, y: 520 + Math.floor(i / 10) * 50, i }));
  const arch = (k: number, sc: number, cy: number, glow: number) => <g opacity={k} transform={`translate(${CX} ${cy}) scale(${sc})`}>
    <path d="M -110 160 L -110 -20 A 110 110 0 0 1 110 -20 L 110 160" fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" opacity={0.95} />
    <path d="M -110 160 L -110 -20 A 110 110 0 0 1 110 -20 L 110 160 Z" fill="url(#warm)" opacity={glow} />
    {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-70 + rnd(i + 7) * 140} cy={-90 + rnd(i + 17) * 230} r={1.6 + rnd(i + 27) * 2.4} fill={PAPER} opacity={glow * (0.5 + 0.4 * Math.sin(t * 2 + i))} />)}
  </g>;
  const tabletLines = (k0: number, a: number) => [0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={360} y1={640 + i * 52} x2={360 + (i % 3 === 2 ? 220 : 340) * P(t, a + i * 0.45, a + i * 0.45 + 0.7) * k0} y2={640 + i * 52} stroke={GOLD} strokeWidth={4} strokeLinecap="round" opacity={0.9} />);
  const nud = P(t, 111.9, 113.0);
  const lost = [114.4, 116.0, 117.6];

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("s3w-mix.wav")} volume={(fr) => interpolate(fr, [S3W_FRAMES - 60, S3W_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.5} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.25} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.04 + 0.1 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* 1 a knock at the door in the dark: you know someone is there, nothing more (light only, no figure) */}
      <g opacity={s1} transform={enter(s1)}>
        <rect x={400} y={330} width={280} height={640} rx={8} fill="#0a1117" stroke={PAPER} strokeWidth={3} opacity={0.9} />
        <rect x={430} y={370} width={96} height={240} rx={4} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.4} /><rect x={554} y={370} width={96} height={240} rx={4} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.4} />
        <rect x={430} y={650} width={96} height={260} rx={4} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.4} /><rect x={554} y={650} width={96} height={260} rx={4} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.4} />
        <circle cx={640} cy={680} r={9} fill={GOLD} opacity={0.9} />
        <rect x={400} y={968} width={280} height={8} fill="url(#warm)" opacity={0.45 + 0.4 * P(t, 3.2, 4.2)} />
        {knock(1.7)}{knock(2.1)}{knock(2.5)}
        <Tag x={cx} y={290} text="SOMEONE IS THERE" op={tw(3.2, 5.0)} size={26} />
        <text x={190} y={560} textAnchor="middle" fontFamily={serifI} fontSize={78} fill={GOLD} opacity={P(t, 5.6, 6.3)}>who?</text>
        <text x={890} y={700} textAnchor="middle" fontFamily={serifI} fontSize={78} fill={GOLD} opacity={P(t, 7.2, 7.9)}>kind?</text>
        <text x={190} y={860} textAnchor="middle" fontFamily={serifI} fontSize={78} fill={GOLD} opacity={P(t, 9.0, 9.7)}>name?</text>
      </g>

      {/* 2 that Allah is and needs nothing, but never what */}
      <g opacity={s2} transform={enter(s2)}>
        <Tag x={cx} y={400} text="THE FIRST KNOWLEDGE" op={P(t, 10.5, 11.3)} col={PAPER} size={22} />
        <g opacity={P(t, 12.8, 13.8)}><text x={290} y={650} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={92} fill={PAPER}>THAT</text><line x1={150} y1={690} x2={430} y2={690} stroke={GOLD} strokeWidth={4} opacity={P(t, 13.8, 14.4)} /><circle cx={290} cy={560} r={14} fill={GOLD} opacity={P(t, 13.8, 14.4)} /></g>
        <text x={290} y={790} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={GOLD} opacity={P(t, 14.2, 14.9)}>Allah is</text>
        <text x={290} y={850} textAnchor="middle" fontFamily={serifI} fontSize={42} fill={PAPER} opacity={P(t, 15.4, 16.1) * 0.85}>needs nothing</text>
        <line x1={540} y1={540} x2={540} y2={880} stroke={PAPER} strokeWidth={2} opacity={0.3} />
        <g opacity={P(t, 17.0, 18.0)}><text x={790} y={650} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={92} fill={PAPER} opacity={0.35}>WHAT</text><circle cx={790} cy={560} r={14} fill="none" stroke={PAPER} strokeWidth={2.5} strokeDasharray="5 6" opacity={0.7} /><text x={790} y={800} textAnchor="middle" fontFamily={serifI} fontSize={110} fill={GOLD} opacity={P(t, 18.0, 18.6) * 0.7}>?</text></g>
      </g>

      {/* 3 describing: everything you reach for was made; a ruler of created things cannot measure the Creator */}
      <g opacity={s3} transform={enter(s3)}>
        <g opacity={P(t, 21.2, 22.0)}>
          <path d="M 170 640 L 250 500 L 330 640 Z" fill="none" stroke={PAPER} strokeWidth={3} /><circle cx={540} cy={560} r={34} fill="none" stroke={PAPER} strokeWidth={3} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={540 + Math.cos(i * 0.785) * 46} y1={560 + Math.sin(i * 0.785) * 46} x2={540 + Math.cos(i * 0.785) * 62} y2={560 + Math.sin(i * 0.785) * 62} stroke={PAPER} strokeWidth={3} />)}<path d="M 750 600 Q 800 540 850 600 T 950 600" fill="none" stroke={PAPER} strokeWidth={3} />
          <Tag x={cx} y={730} text="WHAT YOU HAVE SEEN" op={0.9} col={PAPER} size={18} />
        </g>
        <g opacity={P(t, 25.6, 26.4)}><Tag x={250} y={680} text="MADE" op={1} size={24} /><Tag x={540} y={680} text="MADE" op={1} size={24} /><Tag x={850} y={680} text="MADE" op={1} size={24} /></g>
        <g opacity={P(t, 27.4, 28.4) * (1 - L(t, 30.8, 31.4))}>
          <line x1={cx} y1={1000} x2={cx} y2={1000 - 560 * P(t, 28.0, 29.6)} stroke={GOLD} strokeWidth={3} strokeDasharray="12 10" opacity={0.8} />
          <g transform={`translate(${cx - 70} 1000)`}><rect x={-26} y={-220} width={52} height={220} rx={4} fill="#d9c9a4" opacity={0.9} />{Array.from({ length: 11 }, (_, i) => <line key={i} x1={-26} y1={-i * 20} x2={i % 5 === 0 ? 2 : -10} y2={-i * 20} stroke="#4a3a1e" strokeWidth={2} />)}</g>
          <Tag x={cx + 150} y={870} text="MADE" op={0.9} col={PAPER} size={16} />
        </g>
        {ILL(P(t, 27.8, 28.6))}
      </g>

      {/* 4 knowing cannot climb up from us; it has to come down to us */}
      <g opacity={s4} transform={enter(s4)}>
        <g opacity={P(t, 32.4, 33.4)}>
          <line x1={250} y1={1000} x2={250} y2={640} stroke={PAPER} strokeWidth={4} /><line x1={370} y1={1000} x2={370} y2={640} stroke={PAPER} strokeWidth={4} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={250} y1={980 - i * 42} x2={370} y2={980 - i * 42} stroke={PAPER} strokeWidth={3} opacity={L(t, 33.6 + i * 0.12, 33.9 + i * 0.12)} />)}
          <line x1={310} y1={640} x2={310} y2={380} stroke={PAPER} strokeWidth={2} strokeDasharray="6 12" opacity={0.35} />
          <Tag x={310} y={1060} text="FROM US" op={P(t, 34.4, 35.1)} col={PAPER} size={20} />
          <g opacity={P(t, 35.2, 35.8)}><line x1={270} y1={520} x2={350} y2={600} stroke={GOLD} strokeWidth={5} /><line x1={350} y1={520} x2={270} y2={600} stroke={GOLD} strokeWidth={5} /></g>
        </g>
        <g opacity={P(t, 36.2, 37.0)}>
          <rect x={690} y={340} width={60} height={640 * P(t, 36.2, 37.6)} fill="url(#beam)" opacity={0.9} />
          <path d={`M 720 ${340 + 640 * P(t, 36.2, 37.6)} l -22 -34 l 44 0 z`} fill={GOLD} />
          <Tag x={720} y={1060} text="TO US" op={P(t, 37.0, 37.7)} size={20} />
        </g>
        {ILL(P(t, 36.2, 37.0))}
      </g>

      {/* 5 it came: told to us, in revelation */}
      <g opacity={s5} transform={enter(s5)}>
        <path d="M 420 300 L 660 300 L 760 760 L 320 760 Z" fill="url(#beam)" opacity={0.7 * P(t, 38.8, 39.8)} />
        <rect x={360} y={760} width={360} height={260} rx={14} fill="#0b1218" stroke={GOLD} strokeWidth={3} opacity={0.95} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={400} y1={810 + i * 44} x2={400 + (i % 2 ? 220 : 280) * P(t, 41.8 + i * 0.4, 42.3 + i * 0.4)} y2={810 + i * 44} stroke={GOLD} strokeWidth={4} strokeLinecap="round" opacity={0.85} />)}
        <Tag x={cx} y={330} text="NOT A THEORY" op={tw(39.7, 40.7)} col={PAPER} size={24} />
        <Tag x={cx} y={330} text="NOT A GUESS" op={tw(40.6, 41.7)} col={PAPER} size={24} />
        <Tag x={cx} y={330} text="TOLD TO US" op={P(t, 41.8, 42.6)} size={26} />
        {ILL(P(t, 39.2, 40.0))}
      </g>

      {/* 6 the names, one picture each */}
      <g opacity={s6} transform={enter(s6)}>
        <Tag x={cx} y={400} text="THE NAMES" op={P(t, 45.0, 45.8)} col={PAPER} size={22} />
        {NAMES.map(([nm, kind, a, b], i) => { const k = tw(a - 0.1, b + 0.1);
          return <g key={i} opacity={k}><Icon kind={kind} x={cx} y={660} k={P(t, a, a + 0.5)} t={t} /><text x={cx} y={900} textAnchor="middle" fontFamily={serifI} fontSize={nm.length > 24 ? 40 : 58} fill={GOLD} style={{ filter: "drop-shadow(0 0 18px rgba(232,187,98,0.45))" }}>{nm}</text></g>; })}
      </g>

      {/* 7 not defined, not decoded: received */}
      <g opacity={s7} transform={enter(s7)}>
        <g opacity={P(t, 55.3, 55.9)}><text x={cx} y={520} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={72} fill={PAPER} opacity={0.5}>DEFINE</text><line x1={360} y1={500} x2={720} y2={500} stroke={GOLD} strokeWidth={4} opacity={P(t, 55.9, 56.4)} /></g>
        <g opacity={P(t, 57.0, 57.6)}><text x={cx} y={660} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={72} fill={PAPER} opacity={0.5}>DECODE</text><line x1={360} y1={640} x2={720} y2={640} stroke={GOLD} strokeWidth={4} opacity={P(t, 57.5, 58.0)} /></g>
        <g opacity={P(t, 58.3, 59.1)}>
          <text x={cx} y={820} textAnchor="middle" fontFamily={serifI} fontSize={96} fill={GOLD} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.5))" }}>receive</text>
          <path d="M 400 900 Q 540 1010 680 900" fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={470 + i * 35} cy={860 + ((t * 40 + i * 26) % 90)} r={6} fill="#fff3cf" opacity={0.7} />)}
        </g>
      </g>

      {/* 8 the hadith: ninety-nine names, one hundred minus one */}
      <g opacity={s8} transform={enter(s8)}>
        <Tag x={cx} y={400} text="SAHIH AL-BUKHARI 2736" op={P(t, 60.6, 61.4)} size={22} />
        <text x={cx} y={490} textAnchor="middle" fontFamily={serifI} fontSize={96} fill={GOLD} opacity={P(t, 63.6, 64.4)}>99</text>
        {dots.map((d) => { const show = P(t, 62.8 + (d.i / 100) * 1.5, 63.3 + (d.i / 100) * 1.5); const last = d.i === 99; return <circle key={d.i} cx={d.x} cy={d.y + 60} r={14} fill={last && t > 66.1 ? "none" : GOLD} stroke={last && t > 66.1 ? PAPER : "none"} strokeWidth={2} strokeDasharray={last && t > 66.1 ? "4 5" : "none"} opacity={show * (last && t > 66.1 ? 0.6 : 0.85)} />; })}
        <circle cx={CX} cy={810} r={260 * L(t, 68.2, 69.4)} fill="url(#warm)" opacity={0.5 * L(t, 68.2, 69.0) * (1 - L(t, 69.2, 69.6))} />
      </g>

      {/* 9 each name points at something done; a name that says Creator is a doorway to creation */}
      <g opacity={s9} transform={enter(s9)}>
        {[["THE KNOWER", "knows", 73.6, 500], ["THE CREATOR", "creates", 74.6, 620], ["THE FASHIONER", "fashions", 75.4, 740]].map(([nm, vb, at, y], i) => { const k = P(t, (at as number) - 0.2, (at as number) + 0.5); return <g key={i} opacity={k}>
          <Tag x={250} y={(y as number) + 8} text={nm as string} op={0.95} col={PAPER} size={20} />
          <line x1={400} y1={y as number} x2={400 + 280 * k} y2={y as number} stroke={GOLD} strokeWidth={3} strokeDasharray="10 8" /><circle cx={400 + 280 * k} cy={y as number} r={8} fill={GOLD} />
          <text x={780} y={(y as number) + 10} fontFamily={serifI} fontSize={44} fill={GOLD} opacity={0.9}>{vb as string}</text></g>; })}
        <Tag x={cx} y={420} text="EACH ONE POINTS AT SOMETHING DONE" op={P(t, 71.6, 72.6)} col={PAPER} size={20} />
        {arch(P(t, 76.6, 77.8), 1, 930, P(t, 78.2, 79.4) * 0.8)}
      </g>

      {/* 10 the Pen writes the Preserved Tablet, before anything was built */}
      <g opacity={s10} transform={enter(s10)}>
        <Tag x={cx} y={400} text="THE PEN AND THE PRESERVED TABLET" op={P(t, 80.2, 81.0)} col={PAPER} size={20} />
        <g opacity={P(t, 82.4, 83.4)}><rect x={330} y={590} width={420} height={400} rx={18} fill="#0b1218" stroke={GOLD} strokeWidth={4} />{tabletLines(1, 83.8)}</g>
        {(() => { const kk = P(t, 83.8, 88.4); const px = 360 + 300 * (0.5 + 0.5 * Math.sin(kk * 14)), py = 640 + 52 * Math.min(5, Math.floor(kk * 6));
          return <g opacity={P(t, 81.8, 82.8)} transform={`translate(${px} ${py - 20}) rotate(35)`}><path d="M 0 0 L 20 -150 L 44 0 L 22 40 Z" fill={GOLD} /><path d="M 22 40 L 14 12 L 30 12 Z" fill="#fff3cf" /></g>; })()}
        <Tag x={cx} y={1060} text="BEFORE ANYTHING WAS BUILT" op={P(t, 86.9, 87.7)} size={20} />
      </g>

      {/* 11 the lens of physics: constants set to hairlines; a believer's reading of the Tablet */}
      <g opacity={s11} transform={enter(s11)}>
        <Tag x={cx} y={380} text="THE LENS OF MODERN PHYSICS" op={tw(89.1, 92.2)} col={PAPER} size={22} />
        <g opacity={P(t, 92.3, 93.3) * (1 - L(t, 105.4, 106.2))}>
          <Dial x={cx} y={700} r={150} label="THE COSMOLOGICAL CONSTANT" k={P(t, 96.4, 97.4)} t={t} big nudge={0} />
        </g>
        <text x={cx} y={990} textAnchor="middle" fontFamily={serifI} fontSize={72} fill={GOLD} opacity={P(t, 99.0, 99.8) * (1 - L(t, 105.4, 106.2))}>1 part in 10<tspan dy={-28} fontSize={44}>120</tspan></text>
        <Tag x={cx} y={1060} text="SOURCE · POLCHINSKI, ARXIV 0708.4231" op={P(t, 99.6, 100.4) * (1 - L(t, 102.6, 103.2)) * 0.6} col={PAPER} size={13} />
        <g opacity={P(t, 102.8, 103.6) * (1 - L(t, 105.8, 106.3))}><circle cx={cx} cy={700} r={190 + 12 * Math.sin(t * 5)} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.6} /></g>
        {[["GRAVITY", 250, 480, 106.4], ["STRONG FORCE", 830, 480, 108.0], ["ELECTROMAGNETIC", 540, 1180, 109.6]].map(([lb, x, y, a], i) => null)}
        <g opacity={P(t, 106.4, 107.2) * (1 - L(t, 118.4, 119.0))}><Dial x={230} y={470} r={86} label="GRAVITY" k={1} t={t} nudge={i0(t)} /></g>
        <g opacity={P(t, 108.0, 108.8) * (1 - L(t, 118.4, 119.0))}><Dial x={850} y={470} r={86} label="STRONG FORCE" k={1} t={t} nudge={0} /></g>
        <g opacity={P(t, 109.6, 110.4) * (1 - L(t, 118.4, 119.0))}><Dial x={850} y={930} r={86} label="ELECTROMAGNETIC" k={1} t={t} nudge={0} /></g>
        <g opacity={L(t, 111.8, 112.4) * (1 - L(t, 118.4, 118.9))}>
          {["NO STARS FORM", "NO CARBON EXISTS", "NO COMPLEXITY EMERGES"].map((tx, i) => <g key={i} opacity={L(t, lost[i] - 0.1, lost[i] + 0.5)}><Tag x={cx} y={560 + i * 0 + 0} text="" op={0} /><text x={cx} y={700 + i * 60} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={34} fill={PAPER} opacity={0.9}>{tx}</text><line x1={300} y1={692 + i * 60} x2={780} y2={692 + i * 60} stroke="#d4675b" strokeWidth={4} opacity={L(t, lost[i] + 0.3, lost[i] + 0.8)} /></g>)}
        </g>
        <g opacity={tw(118.8, 127.4)}>
          <text x={250} y={640} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={PAPER} opacity={P(t, 123.3, 123.9)}>coincidence?</text>
          <text x={560} y={760} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={PAPER} opacity={P(t, 124.2, 124.8)}>calibration?</text>
          <text x={760} y={880} textAnchor="middle" fontFamily={serifI} fontSize={50} fill={GOLD} opacity={P(t, 125.3, 126.0)}>not yet understood</text>
        </g>
        <g opacity={P(t, 127.4, 128.4) * (1 - L(t, 135.0, 135.6))}>
          <Tag x={cx} y={400} text="A BELIEVER'S READING" op={1} size={26} />
          <rect x={330} y={560} width={420} height={400} rx={18} fill="#0b1218" stroke={GOLD} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={370} y1={640 + i * 70} x2={370 + 340 * P(t, 130.6 + i * 0.9, 131.2 + i * 0.9)} y2={640 + i * 70} stroke={GOLD} strokeWidth={4} strokeLinecap="round" />)}
          <Tag x={cx} y={1030} text="SET BEFORE THE FIRST PARTICLE" op={P(t, 133.2, 134.2)} col={PAPER} size={18} />
        </g>
        <g opacity={P(t, 135.4, 136.2) * (1 - L(t, 137.3, 137.9))}>
          <text x={cx} y={660} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={74} fill={PAPER} opacity={0.5}>NOT RANDOMNESS</text><line x1={190} y1={640} x2={890} y2={640} stroke={GOLD} strokeWidth={4} opacity={P(t, 135.9, 136.5)} />
          <text x={cx} y={820} textAnchor="middle" fontFamily={serifI} fontSize={112} fill={GOLD} opacity={P(t, 136.6, 137.4)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.5))" }}>architecture.</text>
        </g>
      </g>

      {/* 12 a knowledge that cannot exist without creation; we say what it means for us */}
      <g opacity={s12} transform={enter(s12)}>
        <Tag x={cx} y={390} text="A KNOWLEDGE THAT CANNOT EXIST WITHOUT CREATION" op={P(t, 138.2, 139.0)} col={PAPER} size={17} />
        <rect x={340} y={520} width={400} height={440} rx={16} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="12 12" opacity={P(t, 138.7, 139.7)} />
        <text x={cx} y={770} textAnchor="middle" fontFamily={serifI} fontSize={120} fill={GOLD} opacity={0.25 * P(t, 139.0, 140.0) * (1 - P(t, 143.2, 143.7))}>?</text>
        <Tag x={cx} y={1060} text="WE DO NOT SAY WHAT THAT MEANS FOR ALLAH" op={tw(141.2, 143.4)} col={PAPER} size={17} />
        <g opacity={P(t, 143.6, 144.6)}><text x={cx} y={760} textAnchor="middle" fontFamily={serifI} fontSize={150} fill={GOLD} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.55))" }}>for us</text><Tag x={cx} y={1060} text="WE SAY WHAT IT MEANS FOR US" op={1} size={17} /></g>
      </g>

      {/* 13 a doorway, not an ending */}
      <g opacity={s13} transform={enter(s13)}>
        {arch(1, 1.5 + 0.1 * P(t, 145.8, 149.5), 860, 0.9)}
        <Tag x={cx} y={400} text="THE SECOND KNOWLEDGE" op={P(t, 146.0, 146.8)} col={PAPER} size={22} />
        <text x={cx} y={600} textAnchor="middle" fontFamily={serifI} fontSize={110} fill={GOLD} opacity={P(t, 148.8, 149.6)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.55))" }}>a doorway</text>
      </g>

      {/* 14 our knowing was taught */}
      <g opacity={s14} transform={enter(s14)}>
        <g opacity={1 - P(t, 151.4, 152.6)}><line x1={250} y1={1000} x2={250} y2={640} stroke={PAPER} strokeWidth={4} opacity={0.6} /><line x1={370} y1={1000} x2={370} y2={640} stroke={PAPER} strokeWidth={4} opacity={0.6} />{Array.from({ length: 9 }, (_, i) => <line key={i} x1={250} y1={980 - i * 42} x2={370} y2={980 - i * 42} stroke={PAPER} strokeWidth={3} opacity={0.6} />)}</g>
        <path d="M 420 300 L 660 300 L 760 900 L 320 900 Z" fill="url(#beam)" opacity={0.65 * P(t, 152.2, 153.4)} />
        <text x={cx} y={820} textAnchor="middle" fontFamily={serifI} fontSize={120} fill={GOLD} opacity={P(t, 153.4, 154.2)} style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,0.55))" }}>taught.</text>
        {ILL(P(t, 152.4, 153.2))}
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !in1 && !in2 && !in3 && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1140, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {in1 && <Card op={cardOp(AT1, SH1)} k1={P(tReal, AT1 + 0.5, AT1 + 1.4)} k2={P(tReal, AT1 + 1.6, AT1 + 2.6)} kr={P(tReal, AT1 + 3.4, AT1 + 4.1)} ar={ARAB1} arSize={74} refText="QUR&rsquo;AN &middot; 7:180" top={560}>And to <span style={gl}>Allah</span> belong <span style={gl}>the best names</span>.</Card>}
    {in2 && <Card op={cardOp(B2, SH2)} k1={P(tReal, B2 + 0.5, B2 + 1.3)} k2={P(tReal, B2 + 1.5, B2 + 2.4)} kr={P(tReal, B2 + 3.2, B2 + 3.9)} ar={ARAB68} arSize={92} refText="QUR&rsquo;AN &middot; 68:1" top={560}>Nun. By <span style={gl}>the Pen</span> and what they inscribe.</Card>}
    {in3 && <Card op={cardOp(B3, SH3)} k1={P(tReal, B3 + 0.5, B3 + 1.4)} k2={P(tReal, B3 + 1.6, B3 + 2.8)} kr={P(tReal, B3 + 3.8, B3 + 4.5)} ar={ARAB2} arSize={50} refText="QUR&rsquo;AN &middot; 96:4&ndash;5" top={500}>Who <span style={gl}>taught</span> by the pen. Taught man that which he knew not.</Card>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1128, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 46, lineHeight: 1.2, color: GOLD }}>The Hidden Treasure</div>
      <div style={{ position: "absolute", top: 1196, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: "0.1em", color: "rgba(243,239,230,0.7)" }}>The Three Knowledges That Architect Reality</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
const i0 = (t: number) => (t >= 111.9 ? Math.min(1, (t - 111.9) / 1.1) : 0);
