import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./aienc1-words.json";
import BEATS from "./aienc1-beats.json";

// AI vs Encryption (AI series, ep 1). Narration is delayed 0.3 s in the mix (build_mix_aienc1.py).
const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;

const OFF = 0.3, DUR = 59.6;
export const AIENC1_FRAMES = Math.round(DUR * 30);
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
const EMPH = new Set(["fast.", "encryption.", "puzzle.", "different.", "proven", "idea.", "ideas.", "discoverer.", "weak", "broken.", "locks.", "asking.", "fifty-six"]);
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

// ---------- scenes (t = story time) ----------
const S0: React.FC<{ t: number }> = ({ t }) => { // speedometer drops to zero
  const up = P(t, 0, 0.9), down = P(t, 1.4, 2.6);
  const ang = -120 + 230 * up - 230 * down;
  return <g>
    <path d="M 300 760 A 240 240 0 1 1 780 760" fill="none" stroke={DIM} strokeWidth={18} strokeLinecap="round" />
    {Array.from({ length: 11 }, (_, i) => { const a = (-210 + i * 24) * Math.PI / 180; return <line key={i} x1={540 + Math.cos(a) * 205} y1={640 + Math.sin(a) * 205} x2={540 + Math.cos(a) * 228} y2={640 + Math.sin(a) * 228} stroke={i > 7 ? RED : PAPER} strokeWidth={6} opacity={0.7} />; })}
    <g transform={`rotate(${ang} 540 640)`}><line x1={540} y1={640} x2={540} y2={440} stroke={GOLD} strokeWidth={10} strokeLinecap="round" /></g>
    <circle cx={540} cy={640} r={24} fill={GOLD} />
    <text x={540} y={830} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={58} fill={PAPER} opacity={0.9}>SPEED</text>
    <line x1={400} y1={812} x2={680} y2={812} stroke={RED} strokeWidth={8} opacity={P(t, 2.0, 2.4)} />
  </g>;
};
const S1: React.FC<{ t: number; u: number }> = ({ u }) => { // news card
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
const ICONS = ["BANK", "CHAT", "PASSWORD"];
const S2: React.FC<{ t: number; u: number }> = ({ u }) => { // everything locked + years counter
  const yrs = Math.floor(interpolate(u, [4.5, 8.2], [1, 1000000], { ...clamp, easing: Easing.in(Easing.cubic) }));
  return <g>
    {ICONS.map((n, i) => { const x = 230 + i * 310, k = P(u, 0.3 + i * 0.4, 0.9 + i * 0.4), lk = P(u, 1.8 + i * 0.35, 2.4 + i * 0.35);
      return <g key={n} opacity={k}>
        <rect x={x - 110} y={430} width={220} height={220} rx={40} fill="#17150f" stroke={DIM} strokeWidth={4} />
        {i === 0 && <g stroke={PAPER} strokeWidth={8} fill="none"><path d={`M ${x - 60} 515 L ${x} 480 L ${x + 60} 515`} /><line x1={x - 45} y1={530} x2={x - 45} y2={590} /><line x1={x} y1={530} x2={x} y2={590} /><line x1={x + 45} y1={530} x2={x + 45} y2={590} /><line x1={x - 65} y1={605} x2={x + 65} y2={605} /></g>}
        {i === 1 && <g fill="none" stroke={PAPER} strokeWidth={8}><path d={`M ${x - 60} 490 h 120 a 14 14 0 0 1 14 14 v 64 a 14 14 0 0 1 -14 14 h -70 l -34 30 v -30 h -16 a 14 14 0 0 1 -14 -14 v -64 a 14 14 0 0 1 14 -14 z`} /></g>}
        {i === 2 && <g fill={PAPER}>{[0, 1, 2, 3].map((d) => <circle key={d} cx={x - 54 + d * 36} cy={540} r={13} />)}</g>}
        <text x={x} y={700} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={26} letterSpacing={5} fill={DIM}>{n}</text>
        <Lock x={x + 80} y={430 - (1 - lk) * 160} s={0.55} op={lk} />
      </g>; })}
    <g opacity={P(u, 4.3, 4.8)}>
      <text x={540} y={880} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={92} fill={GOLD}>{yrs.toLocaleString("en-US")}{yrs >= 1000000 ? "+" : ""}</text>
      <text x={540} y={950} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} letterSpacing={8} fill={PAPER}>YEARS TO OPEN</text>
    </g>
  </g>;
};
const S3: React.FC<{ t: number; u: number }> = ({ u }) => { // waves: wrong answers fade, one stands out
  const N = 9, win_ = 4, fade = P(u, 2.4, 4.6), open = P(u, 6.0, 6.8);
  return <g>
    {Array.from({ length: N }, (_, i) => {
      const y0 = 480 + i * 45, right = i === win_;
      const op = right ? 0.5 + 0.5 * fade : 0.75 * (1 - fade * (0.6 + 0.4 * rnd(i + 9)));
      const ph = u * 3 + i;
      let d = `M 120 ${y0}`;
      for (let x = 120; x <= 740; x += 20) { const yy = mixY(y0, 660, (x - 120) / 620) + Math.sin(x / 38 + ph) * (right ? 10 : 22) * (1 - (x - 120) / 900); d += ` L ${x} ${yy}`; }
      return <path key={i} d={d} fill="none" stroke={right ? GOLD : CYAN} strokeWidth={right ? 4 + 6 * fade : 4} opacity={op * P(u, 0.2 + i * 0.08, 0.8 + i * 0.08)} />;
    })}
    <Lock x={850} y={660} s={1.05} open={open} glow={open} />
    <text x={540} y={960} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} letterSpacing={6} fill={PAPER} opacity={P(u, 0.6, 1.2)}>QUANTUM COMPUTER</text>
  </g>;
};
const mixY = (a: number, b: number, k: number) => a + (b - a) * k;
const S4: React.FC<{ t: number; u: number }> = ({ u }) => { // old lock shatters, new locks with question marks
  const sh = P(u, 0.2, 1.4), nw = (i: number) => P(u, 1.6 + i * 0.3, 2.3 + i * 0.3), q = (i: number) => P(u, 4.0 + i * 0.25, 4.6 + i * 0.25);
  return <g>
    {Array.from({ length: 12 }, (_, i) => { const a = rnd(i + 3) * Math.PI * 2, d = sh * (120 + rnd(i + 7) * 300);
      return <rect key={i} x={540 + Math.cos(a) * d - 18} y={640 + Math.sin(a) * d + sh * sh * 200 - 18} width={36} height={24} rx={4} fill={DIM} opacity={(1 - sh) * 0.9 + 0.1 * (1 - L(u, 1.2, 1.8))} transform={`rotate(${rnd(i) * 360 * sh} ${540 + Math.cos(a) * d} ${640 + Math.sin(a) * d})`} />; })}
    <Lock x={540} y={640} s={1.2} op={1 - sh} col={DIM} />
    {[0, 1, 2].map((i) => <g key={i}>
      <Lock x={240 + i * 300} y={700 - (1 - nw(i)) * 120} s={0.95} op={nw(i)} col={CYAN} />
      <text x={240 + i * 300} y={540} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={96} fill={GOLD} opacity={q(i)}>?</text>
    </g>)}
    <text x={540} y={920} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} letterSpacing={6} fill={PAPER} opacity={P(u, 2.0, 2.6)}>"QUANTUM-SAFE"</text>
  </g>;
};
const S5: React.FC<{ t: number; u: number }> = ({ u }) => { // lightbulb, then the new lock cracks
  const bulb = P(u, 2.6, 3.4), crack = P(u, 3.6, 4.2), open = P(u, 4.0, 4.8);
  return <g>
    <Lock x={540} y={720} s={1.3} col={CYAN} open={open} />
    <path d="M 520 700 L 548 745 L 528 770 L 556 812" fill="none" stroke={PAPER} strokeWidth={5} opacity={crack} strokeDasharray={160} strokeDashoffset={160 * (1 - crack)} />
    <g opacity={bulb} transform={`translate(540 410) scale(${0.8 + 0.2 * bulb})`}>
      <circle r={150} fill={GOLD} opacity={0.12} />
      <path d="M -50 20 A 70 70 0 1 1 50 20 L 34 60 L -34 60 Z" fill="none" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" />
      <line x1={-28} y1={80} x2={28} y2={80} stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
      {[-60, -30, 0, 30, 60].map((a) => <line key={a} x1={Math.sin(a * Math.PI / 180) * 100} y1={-40 - Math.cos(a * Math.PI / 180) * 100} x2={Math.sin(a * Math.PI / 180) * 130} y2={-40 - Math.cos(a * Math.PI / 180) * 130} stroke={GOLD} strokeWidth={7} strokeLinecap="round" />)}
    </g>
    <g opacity={P(u, 1.2, 1.7) * (1 - P(u, 2.4, 2.8))}>
      <rect x={400} y={330} width={280} height={150} rx={14} fill="none" stroke={DIM} strokeWidth={5} />
      <line x1={380} y1={500} x2={700} y2={310} stroke={RED} strokeWidth={9} />
    </g>
  </g>;
};
const S6: React.FC<{ t: number; u: number }> = ({ u }) => { // 1969 method beaten by AI
  const g = P(u, 2.0, 2.6), strike = P(u, 5.4, 6.0), ai = P(u, 6.0, 6.8);
  return <g>
    {Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, k = P(u, 0.1 + i * 0.05, 0.6 + i * 0.05), pulse = 0.5 + 0.5 * Math.sin(u * 6 + i);
      return <rect key={i} x={360 + c * 95} y={360 + r * 95} width={70} height={70} rx={14} fill="none" stroke={ai > 0 ? GOLD : CYAN} strokeWidth={4} opacity={k * (0.5 + 0.5 * pulse)} />; })}
    <g opacity={g * (1 - ai * 0.6)}>
      <text x={540} y={820} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={96} fill={PAPER}>1969</text>
      <line x1={400} y1={790} x2={680} y2={790} stroke={RED} strokeWidth={10} strokeDasharray={280} strokeDashoffset={280 * (1 - strike)} />
    </g>
    <g opacity={ai}>
      <text x={540} y={950} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={84} fill={GOLD}>2025 · AI</text>
      <text x={540} y={1010} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={30} letterSpacing={6} fill={PAPER}>A BETTER METHOD</text>
    </g>
  </g>;
};
const S7: React.FC<{ t: number; u: number }> = ({ u }) => { // split: break it or fix it
  const k = P(u, 0, 0.6), br = P(u, 1.0, 1.8), fx = P(u, 2.6, 3.6);
  return <g opacity={k}>
    <line x1={540} y1={420} x2={540} y2={960} stroke={DIM} strokeWidth={3} strokeDasharray="10 12" />
    <Lock x={290} y={690} s={1.05} col={RED} open={br} />
    <text x={290} y={930} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} letterSpacing={8} fill={RED}>BREAK</text>
    <circle cx={790} cy={700} r={150 * fx} fill="none" stroke={GOLD} strokeWidth={6} opacity={fx} />
    <circle cx={790} cy={700} r={120 * fx} fill={GOLD} opacity={0.1 * fx} />
    <Lock x={790} y={690} s={1.05} col={GOLD} glow={fx} />
    <text x={790} y={930} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} letterSpacing={8} fill={GOLD}>FIX</text>
  </g>;
};
const S8: React.FC<{ t: number; u: number }> = ({ u }) => { // a door of light appears in a wall
  const door = P(u, 1.4, 3.2), rays = P(u, 2.4, 4.2);
  return <g>
    {Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}-${c}`} x={150 + c * 130 + (r % 2) * 65} y={360 + r * 90} width={120} height={80} rx={6} fill="#15130f" stroke="#242019" strokeWidth={3} />))}
    <g opacity={rays}>{Array.from({ length: 14 }, (_, i) => { const a = (-80 + i * 160 / 13) * Math.PI / 180;
      return <line key={i} x1={540} y1={700} x2={540 + Math.sin(a) * 520} y2={700 - Math.cos(a) * 520 + 300} stroke={GOLD} strokeWidth={3} opacity={0.25} />; })}</g>
    <rect x={540 - 90 * door} y={500} width={180 * door} height={380} rx={8} fill="#fff1c9" opacity={0.95 * door} />
    <rect x={540 - 130 * door} y={470} width={260 * door} height={440} rx={14} fill={GOLD} opacity={0.18 * door} />
  </g>;
};

export const AiEnc1: React.FC = () => {
  const f = useCurrentFrame(), T = f / 30, t = T - OFF;
  const beat = (i: number) => B[i], end = (i: number) => (i + 1 < B.length ? B[i + 1] : DUR);
  const TAGS = ["NOT BECAUSE IT'S FAST", "THIS WEEK: AI", "LOCKED WITH MATH", "WRONG ANSWERS FADE", "NOT PROVEN SAFE", "ONE NEW IDEA", "IT FINDS NEW IDEAS", "BREAK IT OR FIX IT", "IT'S A DISCOVERER"];
  const SCN = [S0, S1, S2, S3, S4, S5, S6, S7, S8];
  const cap = CHUNKS.find((c) => t >= c.a && t < c.b);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #1d1a14 0%, #0b0a08 62%, #060605 100%)" }}>
    <Audio src={staticFile("aienc1-mix.wav")} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {SPECKS.map((s, i) => <circle key={i} cx={s.x} cy={(s.y - T * (8 + s.d * 14) + 1920) % 1920} r={s.r} fill={PAPER} opacity={0.08 + 0.12 * s.d} />)}
      {SCN.map((Sc, i) => { const a = beat(i), b = end(i); if (t < a - 0.2 || t > b + 0.3) return null; const w = i === 0 ? 1 - L(t, b - 0.25, b + 0.1) : win(t, a, b);
        return <g key={i} opacity={w}><Tag text={TAGS[i]} op={1} /><g transform="translate(0 140)"><Sc t={t} u={t - a} /></g></g>; })}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1340, display: "flex", justifyContent: "center", padding: "0 70px" }}>
      {cap && <Words key={cap.a} text={cap.text} t={t} times={cap.times} size={cap.size} />}
    </div>
  </AbsoluteFill>;
};
