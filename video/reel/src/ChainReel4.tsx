import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./chain4-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const VERSE_SH = 6.0, VERSE_AT = 45.55;
export const CH4_FRAMES = Math.round((60 + VERSE_SH) * 30);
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
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "showing", "is"]);
const NOEND = new Set(["a", "the", "of", "to", "and"]);
const EMPH = new Set(["mass", "charge", "spin", "momentum", "perspective", "within", "do", "redness", "longing", "meaning", "why", "three", "illusion", "magic", "clue", "conscious", "mind", "truth", "source"]);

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
const win = (t: number, a: number, b: number) => P(t, a, a + 0.5) * (1 - L(t, b, b + 0.3));
const RED = "#e0483c";
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const GRID = Array.from({ length: 63 }, (_, i) => ({ x: 140 + (i % 9) * 100, y: 300 + Math.floor(i / 9) * 100, d: rnd(i + 11) }));
const NODES = Array.from({ length: 15 }, (_, i) => ({ x: 130 + rnd(i * 3 + 1) * 440, y: 430 + rnd(i * 3 + 2) * 430 }));
const EDGES: [number, number][] = [];
NODES.forEach((a, i) => NODES.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 200) EDGES.push([i, j]); }));
const MGRID = Array.from({ length: 45 }, (_, i) => ({ x: 260 + (i % 9) * 70, y: 640 + Math.floor(i / 9) * 70 }));
const DX = [200, 540, 880];
const doorPath = (cx: number) => `M ${cx - 105} 840 L ${cx - 105} 585 A 105 105 0 0 1 ${cx + 105} 585 L ${cx + 105} 840 Z`;
const doorPts = Array.from({ length: 40 }, (_, i) => {
  const u = i / 39;
  if (u < 0.3) return { x: -105, y: 840 - (u / 0.3) * 255 };
  if (u < 0.7) { const a = ((u - 0.3) / 0.4) * Math.PI; return { x: -105 * Math.cos(a), y: 585 - 105 * Math.sin(a) }; }
  return { x: 105, y: 585 + ((u - 0.7) / 0.3) * 255 };
});

export const ChainReel4: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30, SH = VERSE_SH;
  // base scenes run on "script time": it pauses at VERSE_AT while the verse card shows
  const t = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;
  const inVerse = tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05));
  const a20 = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.4), a21 = P(tReal, VERSE_AT + 2.4, VERSE_AT + 3.3), aRef = P(tReal, VERSE_AT + 3.6, VERSE_AT + 4.3);
  const end = L(t, 56.6, 57.4);

  // S1: the grid of dead particles (0.1 - 10.6)
  const s1 = L(t, 0.1, 0.6) * (1 - L(t, 10.0, 10.6));
  const zin = P(t, 7.1, 8.8), zout = P(t, 9.0, 9.6), z = 1 + 4.5 * zin * (1 - zout);
  const dark = P(t, 7.6, 8.4) * (1 - zout);
  const lit = P(t, 9.3, 10.2);
  // S2: red, ache, weight, why (10.0 - 19.4)
  const s2 = L(t, 10.0, 10.6) * (1 - L(t, 18.8, 19.4));
  const sag = P(t, 15.7, 17.2) * (1 - L(t, 17.6, 18.4));
  const py = 600 + 85 * sag;
  // S3: the map of neurons (19.2 - 25.2)
  const s3 = L(t, 19.2, 19.8) * (1 - L(t, 24.6, 25.2));
  const net = P(t, 20.4, 23.0);
  // S4: three doors (26.2 - 46.6)
  const s4 = L(t, 26.2, 26.8) * (1 - L(t, 45.9, 46.6));
  const dIn = [P(t, 26.3, 27.0), P(t, 26.6, 27.3), P(t, 26.9, 27.6)];
  const fold = P(t, 31.2, 32.6), dis = P(t, 34.6, 37.8), open = P(t, 39.4, 41.0), glow = P(t, 39.9, 41.6), core = P(t, 44.0, 44.8);
  // S5: mind and matter (46.0 - 57.1)
  const s5 = L(t, 46.0, 46.7) * (1 - L(t, 56.4, 57.1));
  const gIn = P(t, 46.1, 47.2), rays = P(t, 48.6, 50.6), beam = P(t, 51.6, 53.2), rg = P(t, 54.2, 56.2);

  const cx = 540;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("chain4-mix.wav")} volume={(fr) => interpolate(fr, [CH4_FRAMES - 60, CH4_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="cr"><stop offset="0%" stopColor={RED} stopOpacity={0.95} /><stop offset="100%" stopColor={RED} stopOpacity={0} /></radialGradient>
        <linearGradient id="dl" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor={GOLD} stopOpacity={0.95} /><stop offset="100%" stopColor="#fff3cf" stopOpacity={0.75} /></linearGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* S1: everything physics describes, from the outside only */}
      <g opacity={s1}>
        <g transform={`translate(540 600) scale(${z}) translate(-540 -600)`}>
          {GRID.map((g, i) => { const ping = Math.max(0, 1 - Math.abs(t - [1.0, 2.0, 3.0, 4.0][i % 4] - 0.1) * 3) * (t < 5 ? 1 : 0);
            const center = g.x === 540 && g.y === 600;
            return <circle key={i} cx={g.x} cy={g.y} r={center ? 9 : 8} fill={PAPER} opacity={(0.22 + 0.2 * g.d + 0.5 * ping) * P(t, 0.1 + g.d * 0.6, 0.9 + g.d * 0.6)} />; })}
          <circle cx={540} cy={600} r={7.4} fill="#04070a" opacity={dark} />
          <circle cx={540} cy={600} r={9} fill="none" stroke={PAPER} strokeWidth={1.4} opacity={dark} />
          {lit > 0.01 && <g opacity={lit}>
            <circle cx={540} cy={600} r={30 + 110 * lit} fill="url(#cb)" opacity={0.75} />
            <circle cx={540} cy={600} r={15} fill={GOLD} />
          </g>}
        </g>
        <Tag x={cx} y={220} text="MASS" op={win(t, 0.9, 1.9)} col={PAPER} />
        <Tag x={cx} y={220} text="CHARGE" op={win(t, 1.9, 2.9)} col={PAPER} />
        <Tag x={cx} y={220} text="SPIN" op={win(t, 2.9, 3.9)} col={PAPER} />
        <Tag x={cx} y={220} text="MOMENTUM" op={win(t, 3.9, 5.2)} col={PAPER} />
        <Tag x={cx} y={220} text="NO PERSPECTIVE" op={win(t, 5.8, 7.0)} col={PAPER} />
        <Tag x={cx} y={1000} text="NO VIEW FROM WITHIN" op={win(t, 8.0, 9.0)} col={PAPER} size={24} />
        <Tag x={cx} y={220} text="YOU" op={P(t, 9.3, 9.9)} />
      </g>

      {/* S2: the red of red, the ache, the weight, the pull of why */}
      <g opacity={s2}>
        <circle cx={cx} cy={py} r={60 + 220 * P(t, 11.6, 13.0)} fill="url(#cr)" opacity={0.95 * P(t, 11.6, 12.6) * (1 - L(t, 13.4, 14.4))} />
        {t > 14 && t < 16.8 && [0, 1, 2].map((k) => { const u = (t - 14.0) / 1.6 - k * 0.3; if (u <= 0 || u >= 1) return null;
          return <circle key={k} cx={cx} cy={py} r={30 + 300 * u} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.7 * (1 - u)} />; })}
        <path d={`M 160 600 Q 540 ${600 + 170 * sag} 920 600`} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.55 * P(t, 15.6, 16.2) * (1 - L(t, 17.6, 18.4))} />
        <circle cx={cx} cy={py} r={70 + 10 * sag} fill="url(#cb)" opacity={0.65} />
        <circle cx={cx} cy={py} r={16} fill={GOLD} />
        <text x={cx} y={400} textAnchor="middle" fontFamily={serifI} fontSize={150 + 10 * Math.sin(t * 5) * L(t, 18.2, 19)} fill={GOLD} opacity={P(t, 17.0, 17.8)} style={{ filter: "drop-shadow(0 0 22px rgba(232,187,98,0.6))" }}>?</text>
        <Tag x={cx} y={250} text="REDNESS" op={win(t, 12.2, 13.6)} col={RED} />
        <Tag x={cx} y={250} text="LONGING" op={win(t, 13.9, 15.4)} />
        <Tag x={cx} y={250} text="MEANING" op={win(t, 15.7, 17.0)} col={PAPER} />
      </g>

      {/* S3: a map of neurons is not the feeling */}
      <g opacity={s3}>
        <rect x={90} y={400} width={500} height={500} rx={20} fill="rgba(11,18,24,0.45)" stroke={PAPER} strokeWidth={2} opacity={0.4} />
        {EDGES.map(([a, b], i) => <line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke={net > 0.5 ? GOLD : PAPER} strokeWidth={2} opacity={0.12 + 0.5 * net * (0.6 + 0.4 * Math.sin(t * 5 + i))} />)}
        {NODES.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={7 + 3 * net} fill={PAPER} opacity={0.35 + 0.6 * net * (0.6 + 0.4 * Math.sin(t * 6 + i * 2))} />)}
        <circle cx={860} cy={650} r={80} fill="url(#cb)" opacity={0.65} />
        <circle cx={860} cy={650} r={16} fill={GOLD} />
        <line x1={610} y1={650} x2={790} y2={650} stroke={PAPER} strokeWidth={3} strokeDasharray="8 10" opacity={0.5 * P(t, 22.6, 23.4)} />
        <text x={700} y={640} textAnchor="middle" fontFamily={serifI} fontSize={90} fill={GOLD} opacity={P(t, 23.0, 23.9)} style={{ filter: "drop-shadow(0 0 16px rgba(232,187,98,0.6))" }}>?</text>
        <Tag x={340} y={350} text="NEURONS" op={P(t, 19.8, 20.5)} col={PAPER} size={24} />
        <Tag x={860} y={350} text="YOU" op={P(t, 23.6, 24.3)} size={24} />
      </g>

      {/* S4: one of three things, three doors */}
      <g opacity={s4}>
        {/* door 1: illusion, folds in on itself */}
        <g opacity={dIn[0]} transform={`translate(200 700) scale(${1 - 0.97 * fold} ${1 - 0.3 * fold}) translate(-200 -700)`}>
          <path d={doorPath(DX[0])} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={3} />
        </g>
        <line x1={200} y1={560} x2={200} y2={830} stroke={GOLD} strokeWidth={4} opacity={fold * (1 - L(t, 33.0, 33.8))} />
        <g opacity={P(t, 29.6, 30.4) * (1 - L(t, 32.4, 33.2))}><Tag x={DX[0]} y={450} text="I AM NOT" op={1} col={PAPER} size={19} /><Tag x={DX[0]} y={484} text="CONSCIOUS" op={1} col={PAPER} size={19} /></g>
        <Tag x={DX[0]} y={930} text="ILLUSION" op={P(t, 28.2, 28.9)} col={PAPER} size={24} />
        {/* door 2: magic, dissolves to smoke */}
        <path d={doorPath(DX[1])} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={3} opacity={dIn[1] * (1 - P(t, 34.2, 36.0))} />
        {dis > 0.01 && doorPts.map((p, i) => <circle key={i} cx={DX[1] + p.x + (rnd(i + 3) - 0.5) * 140 * dis} cy={p.y - (50 + 140 * rnd(i + 8)) * dis} r={4 + 5 * dis} fill={PAPER} opacity={0.65 * (1 - dis) * (1 - L(t, 37.0, 37.8) * 0) } />)}
        <Tag x={DX[1]} y={930} text="MAGIC" op={P(t, 37.0, 37.7)} col={PAPER} size={24} />
        {/* door 3: a clue, opens onto light */}
        <g opacity={dIn[2]}>
          <path d={doorPath(DX[2])} fill="url(#dl)" opacity={0.85 * glow} />
          {open > 0.2 && [0, 1, 2, 3, 4].map((k) => <line key={k} x1={DX[2]} y1={700} x2={DX[2] + (k - 2) * 140} y2={700 - 330 * (1 - Math.abs(k - 2) * 0.12)} stroke={GOLD} strokeWidth={3} opacity={0.4 * P(t, 41.0, 42.6)} />)}
          <path d={doorPath(DX[2])} fill="rgba(11,18,24,0.6)" stroke={PAPER} strokeWidth={3} transform={`translate(${DX[2] - 105} 0) scale(${1 - 0.8 * open} 1) translate(${-(DX[2] - 105)} 0)`} />
          <path d={doorPath(DX[2])} fill="none" stroke={glow > 0.4 ? GOLD : PAPER} strokeWidth={3} />
          {core > 0.01 && <g opacity={core}><circle cx={DX[2]} cy={720} r={50 + 20 * core} fill="url(#cb)" opacity={0.9} /><circle cx={DX[2]} cy={720} r={13} fill="#fff3cf" /></g>}
        </g>
        <Tag x={DX[2]} y={930} text="A CLUE" op={P(t, 40.0, 40.7)} size={24} />
      </g>

      {/* S5: mind first, matter as its expression, you as the reflection */}
      <g opacity={s5}>
        {MGRID.map((m, i) => { const mid = m.x === 540 && m.y === 780;
          return <g key={i}>
            <line x1={cx} y1={420} x2={m.x} y2={m.y} stroke={GOLD} strokeWidth={1.6} opacity={0.35 * rays * (mid ? 0 : 1)} />
            <circle cx={m.x} cy={m.y} r={mid ? 0 : 6} fill={rays > 0.5 ? GOLD : PAPER} opacity={(0.16 + 0.5 * rays) * P(t, 46.3, 47.4)} />
          </g>; })}
        <g opacity={gIn}>
          <circle cx={cx} cy={420} r={90 + 14 * Math.sin(t * 3)} fill="url(#cb)" opacity={0.85} />
          <circle cx={cx} cy={420} r={19} fill="#fff3cf" />
        </g>
        <line x1={cx} y1={440} x2={cx} y2={mix(440, 765, beam)} stroke={GOLD} strokeWidth={4} opacity={beam} style={{ filter: "drop-shadow(0 0 10px rgba(232,187,98,0.9))" }} />
        <g opacity={P(t, 51.4, 52.2)}>
          <circle cx={cx} cy={780} r={44 + 8 * Math.sin(t * 4)} fill="url(#cb)" opacity={0.8} />
          <circle cx={cx} cy={780} r={14} fill={GOLD} />
        </g>
        {rg > 0.01 && <g>
          <circle cx={cx} cy={780} r={50 + 520 * rg} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.8 * (1 - rg)} />
          <circle cx={cx} cy={420} r={50 + 360 * rg} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.6 * (1 - rg)} />
        </g>}
        <Tag x={cx} y={290} text="MIND" op={P(t, 46.4, 47.1)} />
        <Tag x={cx} y={960} text="MATTER" op={P(t, 49.2, 49.9)} col={PAPER} size={24} />
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "#04070a" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 400, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 50px", transform: `scaleX(${a20})` }} />
        <div style={{ opacity: a20, transform: `translateY(${(1 - a20) * 22}px)` }}>
          <div dir="rtl" style={{ fontFamily: arabic, fontSize: 66, lineHeight: 1.7, color: GOLD, textShadow: "0 0 30px rgba(232,187,98,0.35)" }}>وَفِى ٱلْأَرْضِ ءَايَٰتٌۭ لِّلْمُوقِنِينَ</div>
          <div style={{ marginTop: 14, fontFamily: serif, fontWeight: 400, fontSize: 42, lineHeight: 1.3, color: PAPER, opacity: 0.88 }}>And on the earth are signs for the certain [in faith].</div>
        </div>
        <div style={{ marginTop: 84, opacity: a21, transform: `translateY(${(1 - a21) * 22}px)` }}>
          <div dir="rtl" style={{ fontFamily: arabic, fontSize: 78, lineHeight: 1.7, color: GOLD, textShadow: "0 0 36px rgba(232,187,98,0.45)" }}>وَفِىٓ أَنفُسِكُمْ ۚ أَفَلَا تُبْصِرُونَ</div>
          <div style={{ marginTop: 14, fontFamily: serif, fontWeight: 400, fontSize: 56, lineHeight: 1.28, color: PAPER, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>And in <span style={{ fontFamily: serifI, color: GOLD, fontSize: 70, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>yourselves.</span> Then will you not see?</div>
        </div>
        <div style={{ marginTop: 70, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: aRef }}>QUR&rsquo;AN &middot; 51:20&ndash;21</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 57.0, 60.0)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Next: the pain.</div>
      <div style={{ position: "absolute", top: 1305, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.12em", color: "rgba(243,239,230,0.55)" }}>The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
