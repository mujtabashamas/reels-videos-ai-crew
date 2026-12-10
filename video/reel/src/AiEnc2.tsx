import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInstr } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./aienc2-words.json";
import BEATS from "./aienc2-beats.json";

// AI vs Encryption v2 (AI series, ep 1): new voice, fewer locks, intelligence-not-speed thread. Narration is delayed 0.3 s in the mix (build_mix_aienc1.py).
const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;

const OFF = 0.3, DUR = 67.83;
export const AIENC2_FRAMES = Math.round(DUR * 30);
const CARD = 4.0; // end card length (mix aienc2-mix-cta.wav has a 4 s tail)
export const AIENC2_CTA_FRAMES = Math.round((DUR + CARD) * 30);
const instrI = loadInstr("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const archivo = loadArchivo("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;
const B = BEATS as number[];
const GOLD = "#e8bb62", PAPER = "#f3efe6", DIM = "#6b665c", RED = "#d9674f", CYAN = "#7fd3e0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- word-timed captions (same look as The Final Equation reels) ----------
type W = [string, number, number];
const NW = WORDS as unknown as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const FUNC = new Set(["a", "an", "the", "of", "to", "and", "or", "is", "are", "that", "for", "with", "in", "on", "at", "by", "from", "who", "it", "its", "if", "but", "not", "than", "as", "be", "this", "where", "like", "your", "had", "can"]);
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "is", "before", "or"]);
const EMPH = new Set(["smarter.", "encryption.", "puzzle.", "waves.", "switching.", "quantum-safe", "proven", "idea.", "skips", "fifty-six", "gold-medal", "insight.", "later.", "race", "intelligence.", "first."]);
const Words: React.FC<{ text: string; t: number; times: number[]; size: number }> = ({ text, t, times, size }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  const n = tokens.length, CW = 0.55, MAXW = 920;
  const len = (x: number, y: number) => tokens.slice(x, y).map((k) => k.w).join(" ").length;
  let lines: [number, number][] = [[0, n]];
  if (len(0, n) * CW * size > MAXW && n >= 4) {
    let best = Math.floor(n / 2), bs = 1e9;
    for (let k = 2; k <= n - 2; k++) { const sc = Math.abs(len(0, k) - len(k, n)) + (FUNC.has(norm(tokens[k - 1].w)) ? 6 : 0); if (sc < bs) { bs = sc; best = k; } }
    lines = [[0, best], [best, n]];
  }
  const sz = Math.min(size, Math.floor(MAXW / (CW * Math.max(...lines.map(([x, y]) => len(x, y))))));
  return <div style={{ fontSize: sz, lineHeight: 1.2 }}>
    {lines.map(([x, y], li) => <div key={li} style={{ display: "flex", justifyContent: "center", columnGap: sz * 0.27 }}>
      {tokens.slice(x, y).map((k, j) => { const i = x + j; const p = P(t, times[i] - 0.05, times[i] + 0.26);
        return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 6}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85)" }}>{k.w}</span>; })}
    </div>)}
  </div>;
};
type Chunk = { a: number; b: number; text: string; times: number[]; size: number };
const CHUNKS: Chunk[] = (() => {
  const chars = (g: number[]) => g.map((i) => NW[i][0]).join(" ").length;
  const splitBig = (g: number[]): number[][] => {
    if (g.length <= 6 && chars(g) <= 34) return [g];
    let best = -1, bs = 1e9;
    for (let k = 2; k <= g.length - 2; k++) {
      const sc = Math.abs(k - g.length / 2) + (FUNC.has(norm(NW[g[k - 1]][0])) ? 4 : 0) - (BRK.has(norm(NW[g[k]][0])) ? 1.2 : 0);
      if (sc < bs) { bs = sc; best = k; }
    }
    return best < 0 ? [g] : [...splitBig(g.slice(0, best)), ...splitBig(g.slice(best))];
  };
  const groups: number[][] = []; let sent: number[] = [];
  const flush = () => {
    if (!sent.length) return;
    const clauses: number[][] = []; let cur: number[] = [];
    sent.forEach((i) => { cur.push(i); if (/,$/.test(NW[i][0])) { clauses.push(cur); cur = []; } });
    if (cur.length) clauses.push(cur);
    const pieces: number[][] = [];
    clauses.forEach((c) => splitBig(c).forEach((q) => pieces.push(q)));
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
    const text = g.map((i) => (EMPH.has(NW[i][0].toLowerCase()) ? `*${NW[i][0]}*` : NW[i][0])).join(" ");
    const n = chars(g);
    return { a: first[1] - 0.08, b: Math.min(nextStart - 0.03, last[2] + 0.7), text, times: g.map((i) => NW[i][1]), size: n <= 14 ? 88 : n <= 22 ? 78 : n <= 30 ? 68 : 62 };
  });
})();

// ---------- drawing helpers ----------
const Tag: React.FC<{ text: string; op: number }> = ({ text, op }) => (
  <text x={540} y={330} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} letterSpacing={9} fill={GOLD} opacity={op}>{text}</text>
);
// padlock centred at (x,y); open 0..1 lifts the shackle; s scale
const Lock: React.FC<{ x: number; y: number; s?: number; open?: number; col?: string; op?: number; glow?: number }> = ({ x, y, s = 1, open = 0, col = GOLD, op = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {glow > 0 && <circle cx={0} cy={10} r={130} fill={col} opacity={0.12 * glow} />}
    <g transform={`translate(${open * 34} ${-open * 46}) rotate(${open * 24} 40 -40)`}>
      <path d="M -40 -10 L -40 -55 A 40 40 0 0 1 40 -55 L 40 -10" fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" />
    </g>
    <rect x={-62} y={-14} width={124} height={100} rx={16} fill="#14120f" stroke={col} strokeWidth={6} />
    <circle cx={0} cy={26} r={11} fill={col} /><rect x={-4} y={30} width={8} height={26} rx={3} fill={col} />
  </g>
);
const win = (t: number, a: number, b: number) => P(t, a, a + 0.5) * (1 - L(t, b - 0.25, b + 0.1));
const SPECKS = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: rnd(i + 100) * 1920, r: 0.8 + rnd(i + 200) * 1.6, d: rnd(i + 300) }));

// time of the first spoken word matching w at or after story time from
const wt = (w: string, from: number) => { const i = NW.findIndex((x) => x[1] >= from - 0.05 && norm(x[0]) === norm(w)); return i < 0 ? from : NW[i][1]; };
const Chip: React.FC<{ x: number; y: number; text: string; k: number; col?: string; w?: number }> = ({ x, y, text, k, col = GOLD, w = 300 }) => (
  <g opacity={k} transform={`translate(${x} ${y + (1 - k) * 30})`}>
    <rect x={-w / 2} y={-42} width={w} height={84} rx={42} fill="#17150f" stroke={col} strokeWidth={4} />
    <text x={0} y={13} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={34} letterSpacing={4} fill={col}>{text}</text>
  </g>
);
const Stamp: React.FC<{ x: number; y: number; k: number; text?: string; col?: string }> = ({ x, y, k, text = "BROKEN", col = RED }) => (
  <g transform={`translate(${x} ${y}) rotate(-8) scale(${1.7 - 0.7 * k})`} opacity={k}>
    <rect x={-105} y={-32} width={210} height={60} rx={8} fill="none" stroke={col} strokeWidth={5} />
    <text x={0} y={11} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={5} fill={col}>{text}</text>
  </g>
);

// 1. not faster, smarter: needle drops, a network lights up
const NODES = Array.from({ length: 14 }, (_, i) => ({ x: 220 + rnd(i + 11) * 640, y: 420 + rnd(i + 51) * 420 }));
const S0: React.FC<{ t: number; u: number }> = ({ u }) => {
  const up = P(u, 0, 0.6), down = P(u, 0.9, 1.6), gone = P(u, 1.7, 2.1), net = P(u, 2.0, 3.2);
  const ang = -120 + 230 * up - 230 * down;
  return <g>
    <g opacity={1 - gone}>
      <path d="M 300 760 A 240 240 0 1 1 780 760" fill="none" stroke={DIM} strokeWidth={18} strokeLinecap="round" />
      <g transform={`rotate(${ang} 540 640)`}><line x1={540} y1={640} x2={540} y2={440} stroke={GOLD} strokeWidth={10} strokeLinecap="round" /></g>
      <circle cx={540} cy={640} r={24} fill={GOLD} />
      <text x={540} y={830} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={58} fill={PAPER}>FASTER</text>
      <line x1={380} y1={812} x2={700} y2={812} stroke={RED} strokeWidth={8} opacity={P(u, 1.2, 1.6)} />
    </g>
    <g opacity={net}>
      {NODES.map((a, i) => NODES.slice(i + 1).map((b, j) => { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 260) return null;
        return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GOLD} strokeWidth={2.5} opacity={0.5 * P(u, 2.0 + i * 0.07, 2.6 + i * 0.07)} />; }))}
      {NODES.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={10 + 4 * Math.sin(u * 4 + i)} fill={GOLD} opacity={P(u, 2.0 + i * 0.07, 2.4 + i * 0.07)} />)}
      <text x={540} y={960} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={58} fill={GOLD}>SMARTER</text>
    </g>
  </g>;
};
// 2. news card
const S1: React.FC<{ t: number; u: number }> = ({ u }) => {
  const k = P(u, 0, 0.7), st = P(u, 1.6, 2.0);
  return <g opacity={k} transform={`translate(0 ${(1 - k) * 60})`}>
    <rect x={150} y={420} width={780} height={420} rx={28} fill="#17150f" stroke={DIM} strokeWidth={3} />
    <rect x={150} y={420} width={780} height={70} rx={28} fill="#211d14" />
    <circle cx={200} cy={455} r={10} fill={RED} /><text x={230} y={466} fontFamily={sans} fontWeight={700} fontSize={30} letterSpacing={6} fill={RED}>THIS WEEK</text>
    <text x={540} y={620} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={62} fill={PAPER}>Weak spots found in</text>
    <text x={540} y={700} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={62} fill={GOLD}>encryption math</text>
    <g transform={`translate(760 800) rotate(-10) scale(${1.6 - 0.6 * st})`} opacity={st}>
      <rect x={-120} y={-38} width={240} height={70} rx={10} fill="none" stroke={CYAN} strokeWidth={5} />
      <text x={0} y={12} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={36} letterSpacing={5} fill={CYAN}>REPORTED</text>
    </g>
  </g>;
};
// 3. everything is a math puzzle: digits stream behind app tiles
const S2: React.FC<{ t: number; u: number }> = ({ u }) => <g>
  {Array.from({ length: 9 }, (_, c) => <text key={c} x={150 + c * 98} y={0} fontFamily={sans} fontWeight={600} fontSize={30} fill={CYAN} opacity={0.22}>
    {Array.from({ length: 16 }, (_, r) => <tspan key={r} x={150 + c * 98} y={360 + ((r * 48 + u * 160 * (0.6 + rnd(c))) % 760)}>{Math.floor(rnd(c * 31 + r) * 10)}{Math.floor(rnd(c * 17 + r + 5) * 10)}</tspan>)}
  </text>)}
  {["BANK", "CHAT", "PAYMENTS"].map((n, i) => { const k = P(u, 0.2 + i * 0.3, 0.8 + i * 0.3);
    return <g key={n} opacity={k} transform={`translate(${245 + i * 295} ${640 + (1 - k) * 40})`}>
      <rect x={-135} y={-80} width={270} height={160} rx={30} fill="#17150f" stroke={GOLD} strokeWidth={4} />
      <text x={0} y={12} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={3} fill={PAPER}>{n}</text>
    </g>; })}
</g>;
// 4. quantum waves -> one path hits the target; then apps already switched
const S3: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const tSo = wt("So", t - u + 4), N = 9, best = 4, fade = P(t, wt("Wrong", t - u), wt("stands", t - u) + 0.6), hit = P(t, wt("breaks", t - u), wt("breaks", t - u) + 0.6);
  const A = 1 - P(t, tSo - 0.3, tSo + 0.2), Bk = P(t, tSo, tSo + 0.5);
  const apps = ["SIGNAL", "iMESSAGE", "CHROME"].map((n) => [n, wt(n === "iMESSAGE" ? "iMessage" : n.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) + (n === "SIGNAL" ? "," : ""), tSo)] as [string, number]);
  return <g>
    <g opacity={A}>
      {Array.from({ length: N }, (_, i) => { const y0 = 470 + i * 46, right = i === best, op = right ? 0.5 + 0.5 * fade : 0.75 * (1 - fade);
        let d = `M 110 ${y0}`; for (let x = 110; x <= 760; x += 20) { const k = (x - 110) / 650; d += ` L ${x} ${y0 + (655 - y0) * k + Math.sin(x / 36 + u * 3 + i) * (right ? 8 : 24) * (1 - k * 0.7)}`; }
        return <path key={i} d={d} fill="none" stroke={right ? GOLD : CYAN} strokeWidth={right ? 4 + 6 * fade : 4} opacity={op * P(u, 0.1 + i * 0.07, 0.6 + i * 0.07)} />; })}
      {[90, 60, 30].map((r, i) => <circle key={r} cx={860} cy={655} r={r} fill="none" stroke={i === 2 ? GOLD : DIM} strokeWidth={6} />)}
      <circle cx={860} cy={655} r={120 * hit} fill={GOLD} opacity={0.25 * (1 - hit) + 0.08} />
      <text x={540} y={960} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} letterSpacing={6} fill={PAPER}>QUANTUM COMPUTER</text>
    </g>
    <g opacity={Bk}>
      <text x={540} y={470} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} letterSpacing={6} fill={PAPER}>ALREADY SWITCHED</text>
      {apps.map(([n, at], i) => { const k = P(t, at - 0.1, at + 0.4);
        return <g key={n}><Chip x={470} y={590 + i * 125} text={n} k={k} col={PAPER} w={360} />
          <g opacity={P(t, at + 0.3, at + 0.7)} transform={`translate(720 ${590 + i * 125})`}><circle r={34} fill={GOLD} /><path d="M -15 0 L -4 12 L 16 -12" fill="none" stroke="#0b0a08" strokeWidth={7} strokeLinecap="round" /></g></g>; })}
      <Chip x={540} y={980} text="QUANTUM-SAFE MATH" k={P(t, wt("quantum-safe", tSo) - 0.1, wt("quantum-safe", tSo) + 0.4)} w={520} />
    </g>
  </g>;
};
// 5. graveyard of "unbreakable" codes, then one new idea
const GRAVE: [string, string][] = [["ENIGMA", "WWII"], ["MD5", "2004"], ["SHA-1", "2017"], ["SIKE", "2022"]];
const S4: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const bulbT = wt("idea.", t - u), bulb = P(t, bulbT - 0.6, bulbT);
  return <g>
    {GRAVE.map(([n, y], i) => { const k = P(u, 0.2 + i * 0.5, 0.7 + i * 0.5), sk = P(u, 0.8 + i * 0.5 + (i === 3 ? 2.2 : 0), 1.1 + i * 0.5 + (i === 3 ? 2.2 : 0));
      return <g key={n} opacity={k * (1 - 0.35 * bulb * (i < 3 ? 1 : 0))} transform={`translate(0 ${(1 - k) * 30})`}>
        <rect x={180} y={380 + i * 135} width={720} height={110} rx={18} fill="#17150f" stroke={i === 3 ? CYAN : DIM} strokeWidth={4} />
        <text x={230} y={450 + i * 135} fontFamily={sans} fontWeight={700} fontSize={46} fill={i === 3 ? CYAN : PAPER}>{n}</text>
        <text x={470} y={450 + i * 135} fontFamily={sans} fontWeight={600} fontSize={32} fill={DIM}>{y}</text>
        <Stamp x={760} y={435 + i * 135} k={sk} />
      </g>; })}
    <g opacity={bulb} transform={`translate(540 1000) scale(${0.6 + 0.2 * bulb})`}>
      <circle r={120} fill={GOLD} opacity={0.12} />
      <path d="M -50 20 A 70 70 0 1 1 50 20 L 34 60 L -34 60 Z" fill="none" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" />
      <line x1={-28} y1={80} x2={28} y2={80} stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
    </g>
  </g>;
};
// 6. fast vs smart; then 1969 beaten and olympiad gold
const S5: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const t0 = t - u, tIn = wt("In", t0 + 3), tGold = wt("gold-medal", tIn), tNot = wt("Not", tGold);
  const A = 1 - P(t, tIn - 0.3, tIn + 0.2), Bk = P(t, tIn, tIn + 0.5);
  const scan = Math.floor(L(t, wt("fast", t0), wt("fast", t0) + 8) * 49);
  const jump = P(t, wt("smart", t0) + 0.2, wt("smart", t0) + 1.0);
  const strike = P(t, wt("fifty-six", tIn) + 0.4, wt("fifty-six", tIn) + 1.0), med = P(t, tGold - 0.2, tGold + 0.5), ins = P(t, tNot, tNot + 0.5);
  return <g>
    <g opacity={A}>
      <line x1={540} y1={400} x2={540} y2={960} stroke={DIM} strokeWidth={3} strokeDasharray="10 12" />
      {Array.from({ length: 49 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7, on = i <= scan;
        return <circle key={i} cx={150 + c * 50} cy={480 + r * 55} r={13} fill={on ? (i === 48 ? GOLD : CYAN) : "#26231c"} opacity={on ? 0.9 : 1} />; })}
      <text x={300} y={940} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={36} letterSpacing={6} fill={CYAN}>FAST</text>
      {Array.from({ length: 49 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7; return <circle key={i} cx={630 + c * 50} cy={480 + r * 55} r={13} fill={i === 37 ? GOLD : "#26231c"} opacity={i === 37 ? jump : 1} />; })}
      <path d={`M 630 480 Q 700 ${480 - 140 * jump} ${630 + 50 * 2 * jump} ${480 + 55 * 5 * jump}`} fill="none" stroke={GOLD} strokeWidth={6} opacity={jump} strokeLinecap="round" />
      <text x={780} y={940} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={36} letterSpacing={6} fill={GOLD}>SMART</text>
    </g>
    <g opacity={Bk * (1 - 0.6 * ins)}>
      <text x={330} y={560} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={110} fill={PAPER}>1969</text>
      <line x1={180} y1={525} x2={480} y2={525} stroke={RED} strokeWidth={11} strokeDasharray={300} strokeDashoffset={300 * (1 - strike)} />
      <text x={330} y={640} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={44} fill={GOLD} opacity={strike}>2025 · AI</text>
      <g opacity={med} transform={`translate(760 560) scale(${0.8 + 0.2 * med})`}>
        <path d="M -40 -150 L 0 -70 L 40 -150" fill="none" stroke={CYAN} strokeWidth={16} />
        <circle r={95} fill={GOLD} /><circle r={72} fill="none" stroke="#a8812f" strokeWidth={6} />
        <text y={18} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={50} fill="#3a2c0f">IMO</text>
      </g>
      <text x={760} y={720} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={30} letterSpacing={5} fill={PAPER} opacity={med}>MATH OLYMPIAD</text>
    </g>
    <text x={540} y={930} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={96} fill={GOLD} opacity={ins}>Insight.</text>
  </g>;
};
// 7. save now, open later: data flows into a vault, hourglass, labels
const S6: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const t0 = t - u, tMed = wt("Medical", t0), tId = wt("IDs.", t0), tAny = wt("Anything", t0);
  return <g>
    {Array.from({ length: 10 }, (_, i) => { const ph = ((u * 0.45 + i / 10) % 1); return <rect key={i} x={110 + ph * 470} y={610 + Math.sin(i * 2) * 60 * (1 - ph)} width={50} height={34} rx={6} fill={CYAN} opacity={P(u, 0.6, 1.2) * (ph < 0.9 ? 0.8 : (1 - ph) * 8)} />; })}
    <g opacity={P(u, 0.2, 0.8)}>
      <rect x={600} y={470} width={330} height={330} rx={30} fill="#17150f" stroke={GOLD} strokeWidth={6} />
      <circle cx={765} cy={635} r={70} fill="none" stroke={GOLD} strokeWidth={6} />
      <g transform={`rotate(${u * 40} 765 635)`}>{[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={765} y1={635} x2={765 + Math.cos(a * Math.PI / 180) * 70} y2={635 + Math.sin(a * Math.PI / 180) * 70} stroke={GOLD} strokeWidth={4} />)}</g>
      <text x={765} y={860} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={30} letterSpacing={5} fill={PAPER}>SAVED FOR LATER</text>
    </g>
    <g opacity={P(u, 2.0, 2.6)} transform="translate(300 440)">
      <path d="M -45 -70 L 45 -70 L 0 0 L 45 70 L -45 70 L 0 0 Z" fill="none" stroke={PAPER} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${-30 + 30 * L(u, 2, 10)} ${-55 + 55 * L(u, 2, 10)} L ${30 - 30 * L(u, 2, 10)} ${-55 + 55 * L(u, 2, 10)} L 0 0 Z`} fill={GOLD} />
      <path d={`M -32 60 L 32 60 L ${32 * L(u, 2, 10)} ${60 - 45 * L(u, 2, 10)} L ${-32 * L(u, 2, 10)} ${60 - 45 * L(u, 2, 10)} Z`} fill={GOLD} />
    </g>
    <Chip x={260} y={960} text="MEDICAL" k={P(t, tMed - 0.1, tMed + 0.4)} w={280} />
    <Chip x={540} y={960} text="IDs" k={P(t, tId - 0.1, tId + 0.4)} w={170} />
    <Chip x={820} y={960} text="SECRETS" k={P(t, tAny - 0.1, tAny + 0.4)} w={280} />
  </g>;
};
// 8. a race: two paths toward a glowing point
const S7: React.FC<{ t: number; u: number }> = ({ u }) => {
  const r = (k: number) => L(u, 0.6, 7.5) * k;
  const goal = 0.5 + 0.5 * Math.sin(u * 5);
  return <g>
    <circle cx={900} cy={660} r={60 + 18 * goal} fill={GOLD} opacity={0.15} /><circle cx={900} cy={660} r={30} fill={GOLD} />
    <text x={900} y={790} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={30} letterSpacing={5} fill={GOLD}>NEW MATH</text>
    {[[RED, 520, "ATTACKERS", 0.93], [CYAN, 800, "DEFENDERS", 0.96]].map(([col, y0, lab, sp], i) => { const k = r(sp as number), x = 130 + 700 * k, y = (y0 as number) + (660 - (y0 as number)) * k;
      return <g key={i}><line x1={130} y1={y0 as number} x2={x} y2={y} stroke={col as string} strokeWidth={7} strokeLinecap="round" />
        <circle cx={x} cy={y} r={16} fill={col as string} />
        <text x={130} y={(y0 as number) + (i ? 60 : -30)} fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={5} fill={col as string}>{lab}</text></g>; })}
  </g>;
};

type Cta = "none" | "personal" | "groundcrew";
export const AiEnc2: React.FC<{ cta?: Cta }> = ({ cta = "none" }) => {
  const f = useCurrentFrame(), T = f / 30, t = T - OFF;
  const cardK = cta === "none" ? 0 : P(T, DUR - 0.4, DUR + 0.4);
  const end = (i: number) => (i + 1 < B.length ? B[i + 1] : DUR);
  const tagFor = (i: number) => i === 3 ? (t < wt("So", B[3] + 4) - 0.2 ? "WRONG ANSWERS FADE" : "YOUR APPS ALREADY SWITCHED") : i === 5 ? (t < wt("In", B[5] + 3) - 0.2 ? "NOT FASTER. SMARTER." : "AI FOUND NEW MATH") :
    ["NOT FASTER. SMARTER.", "THIS WEEK", "LOCKED WITH MATH", "", "NOT PROVEN SAFE", "", "SAVE NOW, OPEN LATER", "A RACE OF INTELLIGENCE"][i];
  const SCN = [S0, S1, S2, S3, S4, S5, S6, S7];
  const cap = CHUNKS.find((c) => t >= c.a && t < c.b);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #1d1a14 0%, #0b0a08 62%, #060605 100%)" }}>
    <Audio src={staticFile(cta === "none" ? "aienc2-mix.wav" : "aienc2-mix-cta.wav")} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {SPECKS.map((s, i) => <circle key={i} cx={s.x} cy={(s.y - T * (8 + s.d * 14) + 1920) % 1920} r={s.r} fill={PAPER} opacity={0.08 + 0.12 * s.d} />)}
      {SCN.map((Sc, i) => { const a = B[i], b = end(i); if (t < a - 0.2 || t > b + 0.3) return null; const w = i === 0 ? 1 - L(t, b - 0.25, b + 0.1) : win(t, a, b);
        return <g key={i} opacity={w}><Tag text={tagFor(i)} op={1} /><g transform="translate(0 140)"><Sc t={t} u={t - a} /></g></g>; })}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1340, display: "flex", justifyContent: "center", padding: "0 70px" }}>
      {cap && <Words key={cap.a} text={cap.text} t={t} times={cap.times} size={cap.size} />}
    </div>
    {cardK > 0 && (cta === "personal" ? <PersonalCard k={cardK} T={T - DUR} /> : <GroundcrewCard k={cardK} T={T - DUR} />)}
  </AbsoluteFill>;
};

// ---------- end cards ----------
const PersonalCard: React.FC<{ k: number; T: number }> = ({ k, T }) => (
  <AbsoluteFill style={{ opacity: k, background: "radial-gradient(ellipse at 50% 45%, #1d1a14 0%, #0b0a08 65%)", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 40, letterSpacing: 12, color: GOLD, opacity: P(T, 0.1, 0.6) }}>FOLLOW FOR MORE</div>
    <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 104, lineHeight: 1.1, color: PAPER, marginTop: 40, opacity: P(T, 0.3, 0.9), transform: `translateY(${(1 - P(T, 0.3, 0.9)) * 30}px)` }}>AI, explained<br /><span style={{ fontFamily: serifI, fontWeight: 400, color: GOLD }}>in plain words.</span></div>
  </AbsoluteFill>
);
const GC = { bg: "#0a0e12", slate: "#141a21", bone: "#e9edf1", steel: "#c3ccd6", gold: "#E0BD68" };
const GroundcrewCard: React.FC<{ k: number; T: number }> = ({ k, T }) => (
  <AbsoluteFill style={{ opacity: k, background: `radial-gradient(ellipse at 50% 40%, #1c2733 0%, ${GC.slate} 45%, ${GC.bg} 100%)`, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 90px" }}>
    <Img src={staticFile("groundcrew-mark.png")} style={{ width: 150, height: 150, borderRadius: 34, opacity: P(T, 0.1, 0.6) }} />
    <div style={{ fontFamily: archivo, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: GC.steel, marginTop: 30, opacity: P(T, 0.1, 0.6) }}>GROUNDCREW</div>
    <div style={{ fontFamily: archivo, fontWeight: 800, fontSize: 88, lineHeight: 1.08, color: GC.bone, marginTop: 70, opacity: P(T, 0.3, 0.9), transform: `translateY(${(1 - P(T, 0.3, 0.9)) * 30}px)` }}>Smarter AI<br /><span style={{ fontFamily: instrI, fontWeight: 400, fontSize: 104, color: GC.gold }}>needs checking too.</span></div>
    <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: GC.steel, marginTop: 50, opacity: P(T, 0.7, 1.2) }}>Free pre-flight check for your AI agent</div>
    <div style={{ marginTop: 50, padding: "22px 54px", borderRadius: 999, background: GC.gold, color: GC.bg, fontFamily: archivo, fontWeight: 800, fontSize: 46, opacity: P(T, 1.0, 1.5), transform: `scale(${0.9 + 0.1 * P(T, 1.0, 1.5)})` }}>groundcrew.studio</div>
  </AbsoluteFill>
);

// ---------- covers ----------
export const AiEnc2Cover: React.FC<{ brand?: "personal" | "groundcrew" }> = ({ brand = "personal" }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #221d14 0%, #0b0a08 62%, #060605 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {SPECKS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={PAPER} opacity={0.08 + 0.12 * s.d} />)}
      <g transform="translate(0 -210)">
        {NODES.map((a, i) => NODES.slice(i + 1).map((b, j) => Math.hypot(a.x - b.x, a.y - b.y) > 260 ? null : <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GOLD} strokeWidth={3} opacity={0.45} />))}
        {NODES.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={12} fill={GOLD} />)}
      </g>
      <path d="M 340 1500 A 200 200 0 1 1 740 1500" fill="none" stroke={DIM} strokeWidth={14} strokeLinecap="round" opacity={0.7} />
      <g transform="rotate(-118 540 1400)"><line x1={540} y1={1400} x2={540} y2={1230} stroke={GOLD} strokeWidth={9} strokeLinecap="round" opacity={0.8} /></g>
      <circle cx={540} cy={1400} r={20} fill={GOLD} opacity={0.8} />
    </svg>
    <div style={{ position: "absolute", top: 720, left: 0, right: 0, textAlign: "center", padding: "0 70px" }}>
      <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 96, lineHeight: 1.08, color: PAPER, textShadow: "0 4px 40px rgba(0,0,0,0.9)" }}>AI isn't getting faster.</div>
      <div style={{ fontFamily: serifI, fontSize: 112, lineHeight: 1.1, color: GOLD, marginTop: 18, textShadow: "0 0 40px rgba(232,187,98,0.45), 0 4px 30px rgba(0,0,0,0.9)" }}>It's getting smarter.</div>
    </div>
    {brand === "groundcrew" && <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Img src={staticFile("groundcrew-mark.png")} style={{ width: 70, height: 70, borderRadius: 16 }} />
      <div style={{ fontFamily: archivo, fontWeight: 800, fontSize: 36, letterSpacing: 8, color: GC.steel }}>GROUNDCREW</div>
    </div>}
  </AbsoluteFill>
);

// ---------- LinkedIn image (1080x1350) ----------
export const AiEnc2LinkedIn: React.FC = () => {
  const dot = (x0: number, y0: number, lit: (i: number) => string | null) => Array.from({ length: 42 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7, col = lit(i);
    return <circle key={i} cx={x0 + c * 46} cy={y0 + r * 46} r={12} fill={col ?? "#26231c"} />; });
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #221d14 0%, #0b0a08 60%, #060605 100%)" }}>
    <div style={{ position: "absolute", top: 80, left: 0, right: 0, textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: GOLD }}>AI VS ENCRYPTION</div>
      <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 76, lineHeight: 1.08, color: PAPER, marginTop: 28 }}>AI isn't getting faster.</div>
      <div style={{ fontFamily: serifI, fontSize: 86, lineHeight: 1.1, color: GOLD, marginTop: 6 }}>It's getting smarter.</div>
    </div>
    <svg width={1080} height={1350} style={{ position: "absolute" }}>
      <line x1={540} y1={420} x2={540} y2={760} stroke={DIM} strokeWidth={3} strokeDasharray="10 12" />
      {dot(130, 440, (i) => (i === 41 ? GOLD : i < 41 ? CYAN : null))}
      <text x={268} y={740} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={6} fill={CYAN}>FAST</text>
      <text x={268} y={780} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={26} fill={PAPER} opacity={0.8}>tries every answer</text>
      {dot(674, 440, (i) => (i === 31 ? GOLD : null))}
      <path d="M 674 440 Q 760 330 812 624" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={674} cy={440} r={12} fill={GOLD} />
      <text x={812} y={740} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={6} fill={GOLD}>SMART</text>
      <text x={812} y={780} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={26} fill={PAPER} opacity={0.8}>skips most of them</text>
      <text x={540} y={880} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={26} letterSpacing={8} fill={DIM}>"UNBREAKABLE" CODES, BROKEN BY NEW IDEAS</text>
      {GRAVE.map(([n, y], i) => <g key={n}>
        <rect x={80 + i * 236} y={915} width={212} height={150} rx={18} fill="#17150f" stroke={i === 3 ? CYAN : DIM} strokeWidth={3} />
        <text x={186 + i * 236} y={975} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} fill={i === 3 ? CYAN : PAPER}>{n}</text>
        <text x={186 + i * 236} y={1015} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={26} fill={DIM}>{y}</text>
        <text x={186 + i * 236} y={1050} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={20} letterSpacing={4} fill={RED}>BROKEN</text>
      </g>)}
    </svg>
    <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, textAlign: "center", fontFamily: serif, fontWeight: 600, fontSize: 40, color: PAPER }}>
      Locks don't fall to speed. <span style={{ fontFamily: serifI, fontWeight: 400, color: GOLD }}>They fall to new ideas.</span>
    </div>
  </AbsoluteFill>;
};

// ---------- cover options B-D (lines taken from the reel) ----------
const CoverTitle: React.FC<{ top: number; a: string; b: string }> = ({ top, a, b }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", padding: "0 70px" }}>
    <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 92, lineHeight: 1.08, color: PAPER, textShadow: "0 4px 40px rgba(0,0,0,0.9)" }}>{a}</div>
    <div style={{ fontFamily: serifI, fontSize: 104, lineHeight: 1.1, color: GOLD, marginTop: 18, textShadow: "0 0 40px rgba(232,187,98,0.45), 0 4px 30px rgba(0,0,0,0.9)" }}>{b}</div>
  </div>
);
export const AiEnc2CoverAlt: React.FC<{ v: "B" | "C" | "D" }> = ({ v }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #221d14 0%, #0b0a08 62%, #060605 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {SPECKS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={PAPER} opacity={0.08 + 0.12 * s.d} />)}
      {v === "B" && <g>
        {Array.from({ length: 42 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7; return <circle key={`a${i}`} cx={130 + c * 46} cy={1180 + r * 46} r={12} fill={i < 41 ? CYAN : GOLD} />; })}
        {Array.from({ length: 42 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7; return <circle key={`b${i}`} cx={674 + c * 46} cy={1180 + r * 46} r={12} fill={i === 31 ? GOLD : "#26231c"} />; })}
        <path d="M 674 1180 Q 760 1070 812 1364" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" /><circle cx={674} cy={1180} r={12} fill={GOLD} />
        <line x1={540} y1={1160} x2={540} y2={1430} stroke={DIM} strokeWidth={3} strokeDasharray="10 12" />
        <text x={268} y={1490} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={34} letterSpacing={6} fill={CYAN}>FAST</text>
        <text x={812} y={1490} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={34} letterSpacing={6} fill={GOLD}>SMART</text>
      </g>}
      {v === "C" && GRAVE.map(([n, y], i) => <g key={n}>
        <rect x={180} y={1060 + i * 120} width={720} height={98} rx={18} fill="#17150f" stroke={i === 3 ? CYAN : DIM} strokeWidth={4} />
        <text x={230} y={1124 + i * 120} fontFamily={sans} fontWeight={700} fontSize={44} fill={i === 3 ? CYAN : PAPER}>{n}</text>
        <text x={470} y={1124 + i * 120} fontFamily={sans} fontWeight={600} fontSize={30} fill={DIM}>{y}</text>
        <Stamp x={760} y={1108 + i * 120} k={1} />
      </g>)}
      {v === "D" && <g>
        <circle cx={900} cy={1250} r={80} fill={GOLD} opacity={0.15} /><circle cx={900} cy={1250} r={34} fill={GOLD} />
        <text x={900} y={1380} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={5} fill={GOLD}>NEW MATH</text>
        <line x1={130} y1={1090} x2={760} y2={1220} stroke={RED} strokeWidth={8} strokeLinecap="round" /><circle cx={760} cy={1220} r={18} fill={RED} />
        <line x1={130} y1={1420} x2={790} y2={1275} stroke={CYAN} strokeWidth={8} strokeLinecap="round" /><circle cx={790} cy={1275} r={18} fill={CYAN} />
        <text x={130} y={1060} fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={5} fill={RED}>ATTACKERS</text>
        <text x={130} y={1480} fontFamily={sans} fontWeight={700} fontSize={32} letterSpacing={5} fill={CYAN}>DEFENDERS</text>
      </g>}
    </svg>
    {v === "B" && <CoverTitle top={520} a="A fast computer tries every answer." b="A smart one skips most of them." />}
    {v === "C" && <CoverTitle top={500} a="Nobody has proven" b="the new math can't be solved." />}
    {v === "D" && <CoverTitle top={540} a="Encryption isn't a wall anymore." b="It's a race." />}
  </AbsoluteFill>
);
