import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./s3r1-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const AT1 = 26.05, SH1 = 4.6, AT2 = 81.3, SH2 = 6.6;
export const S3R1_FRAMES = Math.round((83.9 + SH1 + SH2) * 30);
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
const EMPH = new Set(["nothing", "borrowed", "door", "first", "knowledge", "universe", "beginning", "need", "name", "allah", "forever", "knowledges", "third", "you", "borrowed", "forget", "trust", "signal", "test", "end", "verse", "question", "made", "allah", "names", "nothing", "universe", "film"]);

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


const ARAB1 = "أَمْ خُلِقُوا۟ مِنْ غَيْرِ شَىْءٍ أَمْ هُمُ ٱلْخَٰلِقُونَ";
const ARAB2 = "قُلْ هُوَ ٱللَّهُ أَحَدٌ ٱللَّهُ ٱلصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ";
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

export const ChainS3R1: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30;
  const A2r = AT2 + SH1; // real time the second card starts
  const t = tReal < AT1 ? tReal : tReal < AT1 + SH1 ? AT1 : tReal < A2r ? tReal - SH1 : tReal < A2r + SH2 ? AT2 : tReal - SH1 - SH2;
  const in1 = tReal >= AT1 && tReal < AT1 + SH1, in2 = tReal >= A2r && tReal < A2r + SH2;
  const cardOp = (a: number, s: number) => L(tReal, a + 0.05, a + 0.7) * (1 - L(tReal, a + s - 0.7, a + s - 0.05));
  const end = L(t, 81.45, 82.2);
  const seg = (a0: number, b0: number, fade = 0.35) => L(t, a0, a0 + fade) * (1 - L(t, b0 - fade, b0));
  const enter = (k: number) => `translate(540 960) scale(${0.94 + 0.06 * Math.min(1, k * 1.6)}) translate(-540 -960)`;
  const cx = 540;
  const ring = (r: number, k: number, col = GOLD, w = 3) => <circle cx={CX} cy={CY} r={r * k} fill="none" stroke={col} strokeWidth={w} opacity={0.85 * k} />;
  const s1 = seg(0, 7.9, 0.5), s2 = seg(7.8, 15.95), s3 = seg(15.85, 20.6), s4 = seg(20.5, 26.1, 0.3), s6 = seg(26.1, 38.5), s6b = seg(38.4, 46.4), s7 = seg(46.3, 50.6), s8 = seg(50.5, 61.4), s9 = seg(61.3, 68.0), s10 = seg(67.9, 76.2), s11 = seg(76.1, 81.4, 0.3);
  const DX = 540, DY = 480, DW = 360, DH = 560; // the door
  const door = (open: number, glow: number) => <g>
    <circle cx={DX} cy={DY + DH / 2} r={380} fill="url(#warm)" opacity={0.5 * glow} />
    <rect x={DX - DW / 2} y={DY} width={DW} height={DH} rx={10} fill="rgba(11,18,24,0.85)" stroke={PAPER} strokeWidth={4} opacity={0.9} />
    <rect x={DX - DW / 2 + 8} y={DY + 8} width={(DW - 16) * (0.5 * (1 - open))} height={DH - 16} fill="rgba(11,18,24,0.9)" />
    {open > 0 && <rect x={DX - 6 * open} y={DY + 8} width={12 + 200 * open} height={DH - 16} fill="url(#warm)" opacity={0.9 * open} />}
    <circle cx={DX + DW / 2 - 34} cy={DY + DH / 2} r={9} fill={GOLD} opacity={0.9} />
  </g>;

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("s3r1-mix.wav")} volume={(fr) => interpolate(fr, [S3R1_FRAMES - 60, S3R1_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.5} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.25} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.7} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* 1 what came before the universe: the stars go out, the grid folds to one point */}
      {(() => { const g = 1 - P(t, 3.4, 5.2), gridIn = P(t, 1.9, 2.8);
        return <g opacity={s1} transform={enter(s1)}>
          {STARS.map((s, i) => { const gone = P(t, 0.4 + s.off * 1.6, 0.8 + s.off * 1.6); return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 5 ? PAPER : GOLD} opacity={(0.9 - 0.9 * gone) * (0.7 + 0.3 * Math.sin(t * 4 + i))} />; })}
          {Array.from({ length: 11 }, (_, i) => <g key={i}>
            <line x1={CX - 330 * g} y1={CY - 330 * g + i * 66 * g} x2={CX + 330 * g} y2={CY - 330 * g + i * 66 * g} stroke={PAPER} strokeWidth={2} opacity={0.35 * g * gridIn} />
            <line x1={CX - 330 * g + i * 66 * g} y1={CY - 330 * g} x2={CX - 330 * g + i * 66 * g} y2={CY + 330 * g} stroke={PAPER} strokeWidth={2} opacity={0.35 * g * gridIn} /></g>)}
          <Orb x={CX} y={CY} k={P(t, 4.2, 5.2)} r={15} t={t} />
          <Tag x={cx} y={300} text="WHAT WE KNOW" op={win(t, 3.4, 5.3)} col={PAPER} size={24} />
          <Tag x={cx} y={300} text="THE UNIVERSE BEGAN" op={P(t, 5.5, 6.3)} col={PAPER} size={26} />
        </g>; })()}

      {/* 2 physics goes quiet: the clock runs backward and dissolves; then the question mark */}
      {(() => { const spin = -((t - 8.2) * 380) * (1 - P(t, 12.2, 13.2)), clk = 1 - P(t, 12.2, 13.4), qm = P(t, 13.9, 14.7);
        return <g opacity={s2} transform={enter(s2)}>
          <g opacity={clk * P(t, 8.2, 8.9)}>
            <circle cx={CX} cy={CY} r={150} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={CX + Math.cos(i * 0.5236) * 128} y1={CY + Math.sin(i * 0.5236) * 128} x2={CX + Math.cos(i * 0.5236) * 142} y2={CY + Math.sin(i * 0.5236) * 142} stroke={PAPER} strokeWidth={3} />)}
            <line x1={CX} y1={CY} x2={CX + Math.cos(spin * 0.0175 - 1.57) * 110} y2={CY + Math.sin(spin * 0.0175 - 1.57) * 110} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
            <line x1={CX} y1={CY} x2={CX + Math.cos(spin * 0.0042 - 1.57) * 70} y2={CY + Math.sin(spin * 0.0042 - 1.57) * 70} stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
          </g>
          <Orb x={CX} y={CY} k={1 - qm} r={14} t={t} />
          <text x={CX} y={CY + 70} textAnchor="middle" fontFamily={serifI} fontSize={230} fill={GOLD} opacity={qm} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.6))" }}>?</text>
          {[0, 1, 2].map((k) => { const u = ((t - 8.4) * 0.5 + k / 3) % 1; return <circle key={k} cx={CX} cy={CY} r={30 + 320 * u} fill="none" stroke={GOLD} strokeWidth={2.4} opacity={0.4 * (1 - u) * (1 - qm)} />; })}
          <Tag x={cx} y={300} text="BEFORE THE UNIVERSE" op={win(t, 8.3, 11.0)} col={PAPER} size={24} />
          <Tag x={cx} y={300} text="UNKNOWN TO PHYSICS" op={win(t, 11.1, 13.7)} size={26} />
          <Tag x={cx} y={350} text="OUR MODELS BREAK DOWN" op={win(t, 12.3, 13.7)} col={PAPER} size={18} />
          <Tag x={cx} y={300} text="WHAT COULD IT HAVE BEEN?" op={P(t, 13.9, 14.7)} col={PAPER} size={24} />
        </g>; })()}

      {/* 3 not nothing: an empty box that is not empty */}
      {(() => { const fill = P(t, 17.0, 19.4);
        return <g opacity={s3} transform={enter(s3)}>
          <rect x={290} y={440} width={500} height={500} rx={18} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={4} opacity={0.85} />
          {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M 310 ${520 + i * 90} Q 400 ${520 + i * 90 - 40 * Math.sin(t * 3 + i) * fill} 540 ${520 + i * 90} T 770 ${520 + i * 90}`} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.7 * fill} />)}
          {Array.from({ length: 24 }, (_, i) => <circle key={"p" + i} cx={310 + rnd(i + 1) * 460} cy={460 + rnd(i + 9) * 460} r={2 + 3 * rnd(i + 5) * Math.abs(Math.sin(t * 4 + i))} fill={PAPER} opacity={0.7 * fill} />)}
          <Tag x={cx} y={390} text="NOT NOTHING" op={P(t, 16.0, 16.8)} col={PAPER} size={28} />
          <Tag x={cx} y={1000} text="THE VACUUM: NOT EMPTY" op={P(t, 18.0, 19.0)} size={22} />
        </g>; })()}

      {/* 4 not matter, energy or time: each tied to the point, each part of what began */}
      {(() => { const items = [{ x: 250, k: P(t, 20.8, 21.4), n: "MATTER" }, { x: 540, k: P(t, 21.6, 22.0), n: "ENERGY" }, { x: 830, k: P(t, 22.0, 22.6), n: "TIME" }];
        return <g opacity={s4} transform={enter(s4)}>
          <Orb x={CX} y={CY + 80} k={1} r={14} t={t} />
          {items.map((it, i) => <g key={i} opacity={it.k}>
            <line x1={it.x} y1={500} x2={CX} y2={CY + 80} stroke={PAPER} strokeWidth={2.5} opacity={0.5 * P(t, 22.8, 23.6)} strokeDasharray="8 8" />
            {i === 0 && <rect x={it.x - 50} y={450} width={100} height={100} rx={12} fill="rgba(11,18,24,0.7)" stroke={PAPER} strokeWidth={4} />}
            {i === 1 && <path d={`M ${it.x - 20} 440 L ${it.x + 30} 480 L ${it.x} 495 L ${it.x + 24} 560 L ${it.x - 34} 508 L ${it.x - 6} 492 Z`} fill={GOLD} />}
            {i === 2 && <g><circle cx={it.x} cy={500} r={56} fill="rgba(11,18,24,0.7)" stroke={PAPER} strokeWidth={4} /><line x1={it.x} y1={500} x2={it.x} y2={462} stroke={GOLD} strokeWidth={5} strokeLinecap="round" /><line x1={it.x} y1={500} x2={it.x + 28} y2={510} stroke={PAPER} strokeWidth={6} strokeLinecap="round" /></g>}
            <Tag x={it.x} y={600} text={it.n} op={0.9} col={PAPER} size={20} />
            <g opacity={P(t, 24.3 + i * 0.3, 24.9 + i * 0.3)}><line x1={it.x - 44} y1={450} x2={it.x + 44} y2={560} stroke="#e0483c" strokeWidth={6} strokeLinecap="round" /><line x1={it.x + 44} y1={450} x2={it.x - 44} y2={560} stroke="#e0483c" strokeWidth={6} strokeLinecap="round" /></g>
          </g>)}
          <Tag x={cx} y={400} text="PART OF WHAT BEGAN" op={P(t, 23.0, 23.8)} size={26} />
        </g>; })()}

      {/* 6 an endless line of borrowers: the coin is borrowed at every step */}
      {(() => { const sp = (t - 26.4) * 2.4;
        return <g opacity={s6} transform={enter(s6)}>
          {Array.from({ length: 9 }, (_, i) => { const x = 40 + i * 130 - ((sp * 40) % 130), y = 700, hand = ((sp + i) % 1);
            return <g key={i} opacity={Math.min(1, x / 100) * Math.min(1, (1000 - x) / 100)}>
              <circle cx={x} cy={y - 20} r={22} fill="rgba(11,18,24,0.8)" stroke={PAPER} strokeWidth={3} /><rect x={x - 22} y={y + 8} width={44} height={70} rx={14} fill="rgba(11,18,24,0.8)" stroke={PAPER} strokeWidth={3} />
              <circle cx={x + 65 * hand} cy={y - 40 - 40 * Math.sin(hand * Math.PI)} r={12} fill={GOLD} /></g>; })}
          <path d="M 30 820 L 1000 820" stroke={PAPER} strokeWidth={2} opacity={0.3} strokeDasharray="6 12" />
          <path d="M 1050 700 L 1010 680 M 1050 700 L 1010 720" stroke={GOLD} strokeWidth={4} opacity={0.8} fill="none" />
          <Tag x={cx} y={420} text="GOES BACK FOREVER?" op={win(t, 26.5, 28.8)} col={PAPER} size={26} />
          <Tag x={cx} y={420} text="STILL BORROWED" op={win(t, 34.9, 36.1)} col="#e0483c" size={34} />
          <Tag x={cx} y={420} text="NEVER OWNED" op={P(t, 36.2, 37.0)} col="#e0483c" size={34} />
          <circle cx={540} cy={560} r={20} fill={GOLD} opacity={P(t, 34.9, 35.6)} /><path d="M 520 560 L 560 560" stroke="#e0483c" strokeWidth={5} opacity={P(t, 35.6, 36.2)} />
        </g>; })()}

      {/* 6b a multiverse or a cycle: still a system that depends on something */}
      {(() => { const lp = (t - 39.4) * 0.9;
        return <g opacity={s6b} transform={enter(s6b)}>
          {[0, 1, 2].map((i) => <g key={i} opacity={P(t, 39.2 + i * 0.25, 39.9 + i * 0.25)}>
            <circle cx={230 + i * 310} cy={640} r={110} fill="rgba(11,18,24,0.5)" stroke={PAPER} strokeWidth={3} />
            <circle cx={230 + i * 310} cy={640} r={12} fill={GOLD} />
            <circle cx={230 + i * 310 + Math.cos(lp * 2 + i) * 60} cy={640 + Math.sin(lp * 2 + i) * 60} r={8} fill={GOLD} opacity={0.8} />
          </g>)}
          <path d="M 340 640 L 420 640 M 650 640 L 730 640" stroke={GOLD} strokeWidth={3} opacity={0.5} strokeDasharray="6 8" />
          <rect x={150} y={840} width={780} height={70} rx={14} fill="rgba(11,18,24,0.7)" stroke="#e0483c" strokeWidth={3} opacity={P(t, 41.4, 42.4)} />
          <Tag x={cx} y={886} text="STILL DEPENDS ON SOMETHING" op={P(t, 41.6, 42.6)} col="#e0483c" size={20} />
          <Tag x={cx} y={420} text="A MULTIVERSE OR A CYCLE" op={P(t, 39.3, 40.1)} col={PAPER} size={24} />
          <Tag x={cx} y={470} text="MULTIVERSE: DEBATED" op={P(t, 40.2, 41.0)} col={PAPER} size={16} />
          <text x={CX} y={1020} textAnchor="middle" fontFamily={serifI} fontSize={44} fill={GOLD} opacity={P(t, 44.0, 44.8)}>why does it exist at all?</text>
        </g>; })()}

      {/* 7 tools built to measure the contingent, against the door */}
      {(() => { const sweep = P(t, 46.7, 49.4);
        return <g opacity={s7} transform={enter(s7)}>
          {door(0, 0.4)}
          <rect x={150} y={DY} width={60} height={DH} rx={6} fill="rgba(11,18,24,0.8)" stroke={PAPER} strokeWidth={3} />
          {Array.from({ length: 14 }, (_, i) => <line key={i} x1={150} y1={DY + 18 + i * 36} x2={150 + (i % 2 ? 28 : 44)} y2={DY + 18 + i * 36} stroke={PAPER} strokeWidth={2.5} />)}
          <line x1={210} y1={DY + DH * sweep} x2={DX - DW / 2 - 18} y2={DY + DH * sweep} stroke={GOLD} strokeWidth={3} strokeDasharray="10 10" opacity={0.9} />
          <circle cx={DX - DW / 2 - 18} cy={DY + DH * sweep} r={8} fill="#e0483c" opacity={P(t, 49.0, 49.6)} />
          <Tag x={cx} y={420} text="TOOLS FOR THE BORROWED" op={P(t, 46.8, 47.6)} col={PAPER} size={22} />
        </g>; })()}

      {/* 8 the door: everything inside is borrowed and points beyond itself */}
      {(() => { const items = ["A HOME", "A STAR", "A UNIVERSE"], up = P(t, 57.4, 59.8);
        return <g opacity={s8} transform={enter(s8)}>
          {door(0, P(t, 51.5, 53.0))}
          {items.map((n, i) => { const x = 200 + i * 340, y = 1070 - up * 20;
            return <g key={i} opacity={P(t, 55.6 + i * 0.4, 56.4 + i * 0.4)}>
              <rect x={x - 100} y={y} width={200} height={70} rx={12} fill="rgba(11,18,24,0.75)" stroke={PAPER} strokeWidth={3} opacity={0.85} />
              <Tag x={x} y={y + 44} text={n} op={0.9} col={PAPER} size={16} />
              <path d={`M ${x} ${y - 10} L ${x} ${y - 10 - 150 * up}`} stroke={GOLD} strokeWidth={3} opacity={0.7 * up} /><path d={`M ${x - 9} ${y - 2 - 150 * up} L ${x} ${y - 14 - 150 * up} L ${x + 9} ${y - 2 - 150 * up}`} stroke={GOLD} strokeWidth={3} fill="none" opacity={0.7 * up} />
            </g>; })}
          <Tag x={cx} y={400} text="LOGIC BRINGS US TO A DOOR" op={win(t, 50.6, 54.8)} col={PAPER} size={22} />
          <Tag x={cx} y={400} text="EVERYTHING INSIDE: BORROWED" op={P(t, 55.2, 56.2)} col={PAPER} size={22} />
          <Tag x={cx} y={450} text="POINTS BEYOND ITSELF" op={P(t, 58.1, 59.0)} size={22} />
        </g>; })()}

      {/* 9 the first knowledge: just THAT */}
      <g opacity={s9} transform={enter(s9)}>
        {door(0, 1)}
        <text x={DX} y={DY + DH / 2 + 24} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={72} letterSpacing={4} fill={GOLD} opacity={P(t, 66.3, 67.3)} style={{ filter: "drop-shadow(0 0 22px rgba(232,187,98,0.7))" }}>THAT</text>
        <Tag x={cx} y={430} text="THE FIRST KNOWLEDGE" op={P(t, 61.6, 62.4)} size={26} />
        <Tag x={cx} y={DY + DH + 70} text="NOT WHAT. NOT HOW." op={P(t, 63.5, 64.3)} col={PAPER} size={22} />
      </g>

      {/* 10 revelation speaks into the gap: a line of light comes through the door */}
      {(() => { const o = P(t, 68.4, 70.6), beam = P(t, 70.8, 73.0);
        return <g opacity={s10} transform={enter(s10)}>
          {door(o, 1)}
          <rect x={DX - 7} y={DY + DH} width={14} height={230 * beam} fill="url(#ray)" opacity={0.9} />
          <Tag x={cx} y={430} text="AN ANSWER FROM THE OTHER SIDE" op={P(t, 73.7, 74.5)} size={22} />
        </g>; })()}

      {/* 11 the hadith: the door stands open, light on the page */}
      <g opacity={s11} transform={enter(s11)}>
        {door(1, 1)}
        <rect x={DX - 7} y={DY + DH} width={14} height={230} fill="url(#ray)" opacity={0.9} />
        <Tag x={cx} y={430} text="SAHIH AL-BUKHARI 3191" op={P(t, 77.8, 78.6)} size={24} />
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !in1 && !in2 && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1140, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {in1 && <Card op={cardOp(AT1, SH1)} k1={P(tReal, AT1 + 0.5, AT1 + 1.3)} k2={P(tReal, AT1 + 1.4, AT1 + 2.2)} kr={P(tReal, AT1 + 2.6, AT1 + 3.2)} ar={ARAB1} arSize={64} refText="QUR&rsquo;AN &middot; 52:35">
      Or were they created by <span style={gl}>nothing</span>, or were they the <span style={gl}>creators</span> [of themselves]?</Card>}
    {in2 && <Card op={cardOp(A2r, SH2)} k1={P(tReal, A2r + 0.5, A2r + 1.4)} k2={P(tReal, A2r + 1.6, A2r + 2.6)} kr={P(tReal, A2r + 3.6, A2r + 4.3)} ar={ARAB2} arSize={54} refText="QUR&rsquo;AN &middot; 112:1&ndash;4" top={430}>
      Say, &ldquo;He is Allah, [who is] <span style={gl}>One</span>, Allah, the <span style={gl}>Eternal Refuge</span>. He neither begets nor is born, nor is there to Him any equivalent.&rdquo;</Card>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 81.45, 83.9)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1128, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 46, lineHeight: 1.2, color: GOLD }}>The Hidden Treasure</div>
      <div style={{ position: "absolute", top: 1196, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: "0.1em", color: "rgba(243,239,230,0.7)" }}>The Three Knowledges That Architect Reality</div>
      
    </AbsoluteFill>}
  </AbsoluteFill>;
};
