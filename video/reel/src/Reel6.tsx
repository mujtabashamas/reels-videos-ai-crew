import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./reel6-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const R6_FRAMES = Math.round(71.6 * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type W = [string, number, number];
const NW = WORDS as unknown as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
const wordTimes = (text: string, from: number, to: number): number[] => {
  const toks = text.replace(/\*/g, "").split(" ").filter(Boolean);
  let idx = NW.findIndex((w) => w[1] >= from - 0.3); const out: number[] = []; let last = from;
  for (const tk of toks) {
    let j = idx; while (j < NW.length && NW[j][1] <= to && norm(NW[j][0]) !== norm(tk)) j++;
    if (j < NW.length && NW[j][1] <= to) { out.push(NW[j][1]); last = NW[j][1]; idx = j + 1; } else { out.push(last + 0.15); last += 0.15; }
  }
  return out;
};

const Words: React.FC<{ text: string; t: number; at: number; size: number; times?: number[]; align?: "center" | "left" }> = ({ text, t, at, size, times, align = "center" }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.27, fontSize: size, lineHeight: 1.18 }}>
    {tokens.map((k, i) => {
      const st = times ? times[i] : at + i * 0.14, p = P(t, st, st + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>;
    })}
  </div>;
};

type Beat = { a: number; b: number; text: string; size: number };
const BEATS: Beat[] = [
  { a: 0.1, b: 2.6, text: "You were not made *to be complete.*", size: 76 },
  { a: 2.8, b: 6.8, text: "You were made *to become.* You were made *to seek.*", size: 70 },
  { a: 7.0, b: 10.7, text: "This is not a flaw in your design. *It is your purpose.*", size: 64 },
  { a: 10.9, b: 14.2, text: "You are a question *the universe is asking itself.*", size: 64 },
  { a: 14.4, b: 17.0, text: "And it does not end *in Paradise.*", size: 76 },
  { a: 31.2, b: 35.3, text: "Imagine an ocean *that has no shore.* You sail forever.", size: 64 },
  { a: 35.5, b: 40.6, text: "Each day you see *deeper blues,* stranger currents, *more brilliant depths.*", size: 58 },
  { a: 40.8, b: 45.6, text: "The horizon never stops expanding... because the ocean itself *is infinite.*", size: 58 },
  { a: 45.9, b: 47.9, text: "That is *the human condition.*", size: 76 },
  { a: 48.0, b: 50.2, text: "That is *the gift of existence.*", size: 76 },
  { a: 50.3, b: 52.1, text: "That is *why we are here.*", size: 80 },
  { a: 52.3, b: 54.8, text: "You are the story *that never ends.*", size: 70 },
  { a: 54.9, b: 57.1, text: "The question *that keeps unfolding.*", size: 70 },
  { a: 57.2, b: 59.7, text: "The witness who *forever sees more.*", size: 70 },
  { a: 60.8, b: 63.1, text: "You are *the journey.*", size: 92 },
  { a: 63.3, b: 66.6, text: "And the journey *has no end.*", size: 92 },
];

const HADITH_A = 17.1, HADITH_B = 31.0;
const HADITH = "The Prophet ﷺ said: “In Paradise there is a market to which the people will come every Friday, and the north wind will blow and scatter fragrance on their faces and on their clothes, *and they will increase in beauty.”*";

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CX = 540, CY = 600, TAU = Math.PI * 2;
const FIELD = (() => { const r = rng(5); return Array.from({ length: 170 }, () => ({ x: 30 + r() * 1020, y: 120 + r() * 1100, s: 1.2 + r() * 2.4, ph: r() * 6.28, sp: 0.6 + r() * 0.9, d: 0.3 + r() })); })();
// the stars that gather into a question mark: an arc, a stem, a dot
const QMARK = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 34; i++) { const a = -Math.PI * 1.05 + (i / 34) * Math.PI * 1.55; pts.push([CX + Math.cos(a) * 120, CY - 150 + Math.sin(a) * 120]); }
  for (let i = 1; i <= 10; i++) pts.push([CX, CY - 30 + i * 12]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; pts.push([CX + Math.cos(a) * 9, CY + 175 + Math.sin(a) * 9]); }
  const r = rng(21);
  return pts.map((p) => ({ tx: p[0], ty: p[1], sx: 60 + r() * 960, sy: 160 + r() * 900, s: 2.5 + r() * 2 }));
})();
const OPEN = 5.3;
const ringPt = (th: number, r = 150): [number, number] => [CX + Math.cos(th - Math.PI / 2) * r, CY + Math.sin(th - Math.PI / 2) * r];
const ringPoly = (a: number, b: number) => { const o: string[] = []; for (let th = a; th <= b; th += 0.06) { const [x, y] = ringPt(th); o.push(`${x.toFixed(1)},${y.toFixed(1)}`); } return o.join(" "); };
// the infinity: a lemniscate, optionally turned in space (yaw squashes x, a little roll keeps it alive)
const lemni = (s: number, a: number, yaw = 0, roll = 0): [number, number] => {
  const d = 1 + Math.sin(s) ** 2, x = (a * Math.cos(s)) / d, y = (a * Math.sin(s) * Math.cos(s)) / d;
  const xr = x * Math.cos(roll) - y * Math.sin(roll), yr = x * Math.sin(roll) + y * Math.cos(roll);
  return [CX + xr * Math.cos(yaw), CY + yr];
};
const lemniPoly = (from: number, to: number, a: number, yaw = 0, roll = 0) => { const o: string[] = []; for (let s = from; s <= to; s += 0.05) { const [x, y] = lemni(s, a, yaw, roll); o.push(`${x.toFixed(1)},${y.toFixed(1)}`); } return o.join(" "); };
const spiralPt = (th: number): [number, number] => [CX + Math.cos(th - Math.PI / 2) * (20 + 9 * th), CY + Math.sin(th - Math.PI / 2) * (20 + 9 * th)];
const spiralPoly = (b: number) => { const o: string[] = []; for (let th = 0; th <= b; th += 0.08) { const [x, y] = spiralPt(th); o.push(`${x.toFixed(1)},${y.toFixed(1)}`); } return o.join(" "); };
const wander = (u: number): [number, number] => [CX + Math.sin(u * 1.3) * 330, CY - 40 + Math.sin(u * 2.1 + 1) * 190];
const wanderPoly = (u0: number, u1: number) => { const o: string[] = []; for (let u = Math.max(0, u0); u <= u1; u += 0.03) { const [x, y] = wander(u); o.push(`${x.toFixed(1)},${y.toFixed(1)}`); } return o.join(" "); };

const Light: React.FC<{ x: number; y: number; k?: number; glow?: number }> = ({ x, y, k = 1, glow = 0 }) => <>
  {glow > 0 && <circle cx={x} cy={y} r={200 + 200 * glow} fill="url(#bloom6)" opacity={0.6 * glow} />}
  <circle cx={x} cy={y} r={70 * k + 40 * glow} fill="url(#lg6)" opacity={Math.min(1, k)} />
  <circle cx={x} cy={y} r={9 * k + 5 * glow} fill={PAPER} opacity={Math.min(1, k)} style={{ filter: "drop-shadow(0 0 16px rgba(243,239,230,0.95))" }} />
</>;

// the winding road for "the journey has no end"
const roadPt = (k: number): [number, number] => [CX + Math.sin(k * 7) * 230 * (1 - k * 0.85), 900 - k * 820];
const roadPoly = (a: number, b: number) => { const o: string[] = []; for (let k = a; k <= b; k += 0.01) { const [x, y] = roadPt(k); o.push(`${x.toFixed(1)},${y.toFixed(1)}`); } return o.join(" "); };

const WAVES = (() => { const r = rng(44); return Array.from({ length: 11 }, (_, i) => ({ ph: r() * 6.28, amp: 6 + r() * 10, f: 0.004 + r() * 0.004 })); })();
const EMBERS = (() => { const r = rng(37); return Array.from({ length: 50 }, () => ({ x: r(), ph: r(), sp: 0.05 + r() * 0.06, s: 1.5 + r() * 2.5, w: 20 + r() * 40 })); })();

const Scene: React.FC<{ t: number; noLight?: boolean }> = ({ t, noLight }) => {
  // chapter windows
  const cOpen = win(t, 0.0, 3.0, 0.3, 0.5), cSeek = win(t, 2.8, 7.2, 0.5, 0.5), cBlue = win(t, 7.0, 11.2, 0.5, 0.5), cQ = win(t, 10.9, 14.7, 0.5, 0.5);
  const cPar = win(t, 14.4, 17.8, 0.6, 0.6), cHad = win(t, HADITH_A, HADITH_B, 1.0, 0.8), cOcean = win(t, 31.0, 45.9, 0.8, 0.7);
  const cBeams = win(t, 45.9, 52.5, 0.4, 0.5), cWrite = win(t, 52.3, 55.1, 0.4, 0.4), cFold = win(t, 54.9, 57.4, 0.4, 0.4), cEye = win(t, 57.2, 60.5, 0.4, 0.5);
  const cRoad = win(t, 60.6, 63.5, 0.4, 0.4), cEnd = win(t, 63.2, 71.6, 0.3, 0.5);
  const loop = 0;
  const question = win(t, 10.9, 14.7, 0.8, 0.8), more = win(t, 57.8, 60.5, 0.8, 0.6);
  // 3. blueprint
  const bp = P(t, 7.0, 8.2), crack = win(t, 7.3, 8.9, 0.2, 0.5), arrow = P(t, 9.3, 10.4);
  // 4. question
  const gather = P(t, 10.9, 12.4) * (1 - P(t, 13.6, 14.7));
  // 5. paradise: a gold light rising from below, the stars warming
  const par = P(t, 14.6, 16.6);
  // 7. ocean
  const oK = L(t, 31.0, 45.9), hy = 760 - 240 * oK, phase = t * 0.09, blue = L(t, 35.5, 44.0);
  // 8. beams
  const BEAM_T = [45.92, 48.0, 50.32], BEAM_X = [CX - 270, CX, CX + 270]; const base = P(t, 51.3, 52.2);
  // 9a. writing
  const rows = [0, 1, 2, 3, 4, 5].map((i) => L((t - 52.3) * 1.2 - i * 0.4, 0, 1));
  const rowOn = rows.findIndex((p) => p < 1), rowCur = rowOn < 0 ? 5 : rowOn;
  // 9b. unfolding
  const unfold = P(t, 55.0, 56.9);
  const FOLD = Array.from({ length: 9 }, (_, i) => [160 + i * (95 + 45 * unfold), CY + (i % 2 ? -1 : 1) * 130 * (1 - unfold)] as [number, number]);
  // 9c. eye
  const open = P(t, 57.3, 58.9);
  // 10. the road: "You are the journey"
  const roadF = L(t, 60.7, 63.0), lightK = Math.min(0.8, roadF * 0.85), [rx, ry] = roadPt(lightK);
  // 11. the great infinity: drawn on "And the journey", the light runs it, bloom on "end", then the hold
  const eDraw = P(t, 63.3, 64.7), eS = (t - 63.3) * 2.0, become = P(t, 64.7, 65.8), [ex, ey] = lemni(eS, 380);
  return <AbsoluteFill>
    {/* deeper blues: the whole frame shifts blue through the ocean */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #0a2a4a 0%, #04101c 70%)", opacity: cOcean * (0.35 + 0.5 * blue) }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="lg6"><stop offset="0%" stopColor={PAPER} stopOpacity={0.95} /><stop offset="35%" stopColor={GOLD} stopOpacity={0.4} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="bloom6"><stop offset="0%" stopColor={GOLD} stopOpacity={0.45} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={GOLD} stopOpacity={0} /><stop offset="100%" stopColor={GOLD} stopOpacity={0.9} /></linearGradient>
        <radialGradient id="pgl" cx="50%" cy="100%" r="50%"><stop offset="0%" stopColor={GOLD} stopOpacity={0.6} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="hgl" cx="50%" cy="100%" r="50%"><stop offset="0%" stopColor="#9fe8ff" stopOpacity={0.5} /><stop offset="100%" stopColor="#9fe8ff" stopOpacity={0} /></radialGradient>
      </defs>
      {/* the universe */}
      <g opacity={(1 - loop) * (1 - cOcean * 0.6) * (1 - cHad * 0.5)}>
        {FIELD.map((s, i) => { const tw = 0.12 + 0.14 * Math.sin(t * s.sp + s.ph) + question * 0.3 * Math.max(0, Math.sin(t * s.sp * 2.5 + s.ph)) + more * 0.35; return <circle key={i} cx={s.x + Math.sin(t * 0.15 + s.ph) * 8 * s.d} cy={s.y} r={s.s * (1 + more * 0.5)} fill={i % 7 === 0 || par > 0.5 ? GOLD : PAPER} opacity={tw * L(t, 1.5, 5.0)} />; })}
      </g>
      {/* 1. the ring that stops before it closes */}
      {cOpen > 0 && <g opacity={cOpen}>
        <polyline points={ringPoly(0, OPEN * P(t, 0.3, 1.9))} fill="none" stroke={PAPER} strokeWidth={2.4} strokeOpacity={0.6} strokeLinecap="round" />
        <Light x={ringPt(OPEN * P(t, 0.3, 1.9))[0]} y={ringPt(OPEN * P(t, 0.3, 1.9))[1]} k={L(t, 0.2, 0.8)} />
      </g>}
      {/* 2. seeking: the light wanders */}
      {cSeek > 0 && <g opacity={cSeek}>
        <polyline points={wanderPoly(t - 2.8 - 1.4, t - 2.8)} fill="none" stroke={GOLD} strokeWidth={2.5} strokeOpacity={0.7} strokeLinecap="round" />
        <Light x={wander(t - 2.8)[0]} y={wander(t - 2.8)[1]} />
      </g>}
      {/* 3. your design: the blueprint, the crack, the line of purpose */}
      {cBlue > 0 && <g opacity={cBlue}>
        <circle cx={CX} cy={CY} r={170} fill="none" stroke={PAPER} strokeWidth={1.4} strokeOpacity={0.5 * bp} strokeDasharray={`${TAU * 170 * bp} ${TAU * 170}`} transform={`rotate(-90 ${CX} ${CY})`} />
        <line x1={CX - 260 * bp} y1={CY} x2={CX + 260 * bp} y2={CY} stroke={PAPER} strokeWidth={1} strokeOpacity={0.35} />
        <line x1={CX} y1={CY - 260 * bp} x2={CX} y2={CY + 260 * bp} stroke={PAPER} strokeWidth={1} strokeOpacity={0.35} />
        {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU, on = L(bp, i / 24, i / 24 + 0.05); return <line key={i} x1={CX + Math.cos(a) * 160} y1={CY + Math.sin(a) * 160} x2={CX + Math.cos(a) * (i % 6 === 0 ? 140 : 150)} y2={CY + Math.sin(a) * (i % 6 === 0 ? 140 : 150)} stroke={PAPER} strokeWidth={1.2} strokeOpacity={0.6 * on} />; })}
        <polyline points={`${CX - 120},${CY - 90} ${CX - 40},${CY - 20} ${CX - 70},${CY + 30} ${CX + 20},${CY + 60} ${CX + 60},${CY + 130}`} fill="none" stroke={PAPER} strokeWidth={2} strokeOpacity={0.8 * crack} strokeDasharray={`${420 * Math.min(1, crack * 3)} 420`} />
        <line x1={CX} y1={CY} x2={CX} y2={CY - 380 * arrow} stroke={GOLD} strokeWidth={3} strokeOpacity={0.9} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 12px rgba(232,187,98,0.8))" }} />
        {arrow > 0.9 && <polyline points={`${CX - 22},${CY - 350} ${CX},${CY - 384} ${CX + 22},${CY - 350}`} fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />}
        <Light x={CX} y={CY - 380 * arrow} />
      </g>}
      {/* 4. the universe asking: stars gather into a question mark */}
      {cQ > 0 && <g opacity={cQ}>
        {QMARK.map((q, i) => <circle key={i} cx={mix(q.sx, q.tx, gather)} cy={mix(q.sy, q.ty, gather)} r={q.s} fill={gather > 0.6 ? GOLD : PAPER} opacity={0.5 + 0.5 * gather} />)}
      </g>}
      {/* 5. it does not end in Paradise: a gold light rises from below */}
      {cPar > 0 && <g opacity={cPar}>
        <rect x={0} y={900 - 500 * par} width={1080} height={700} fill="url(#pgl)" opacity={0.9} />
        <line x1={CX - 400 * par} y1={1000 - 400 * par} x2={CX + 400 * par} y2={1000 - 400 * par} stroke={GOLD} strokeWidth={3} strokeOpacity={0.9} style={{ filter: "drop-shadow(0 0 18px rgba(232,187,98,0.9))" }} />
      </g>}
      {/* 6. under the hadith: embers rising out of the light */}
      {cHad > 0 && <g opacity={cHad}>
        <rect x={0} y={200} width={1080} height={1100} fill="url(#pgl)" opacity={0.5} />
        {EMBERS.map((e, i) => { const k = (e.ph + t * e.sp) % 1; return <circle key={i} cx={CX - 480 + e.x * 960 + Math.sin(t * 0.8 + e.ph * 9) * e.w} cy={1300 - k * 1000} r={e.s * (1 - k * 0.5)} fill={GOLD} opacity={0.7 * Math.sin(k * Math.PI)} />; })}
      </g>}
      {/* 7. the ocean with no shore: wave lines sweep toward you, the horizon keeps receding, the blues deepen */}
      {cOcean > 0 && <g opacity={cOcean}>
        <rect x={0} y={hy - 420} width={1080} height={420} fill="url(#hgl)" opacity={0.7} />
        <line x1={0} y1={hy} x2={1080} y2={hy} stroke="#bff4ff" strokeWidth={2.5} strokeOpacity={0.9} style={{ filter: "drop-shadow(0 0 16px rgba(159,232,255,0.9))" }} />
        {WAVES.map((w, i) => {
          const k = ((i / WAVES.length) + phase) % 1, y = hy + (1040 - hy) * k * k, amp = w.amp * (0.3 + k), wid = 2.4 * (0.3 + k);
          const pts: string[] = []; for (let x = -40; x <= 1120; x += 24) pts.push(`${x},${(y + Math.sin(x * w.f * (1 + k) + t * 1.6 + w.ph) * amp).toFixed(1)}`);
          const col = k < 0.35 ? "#1f5f8a" : k < 0.7 ? "#2f93b8" : "#5edce8";
          return <polyline key={i} points={pts.join(" ")} fill="none" stroke={col} strokeWidth={wid} strokeOpacity={0.25 + 0.65 * Math.sin(k * Math.PI)} strokeLinecap="round" />;
        })}
        {/* the sail: our light at the bow, with a wake */}
        <polyline points={`${CX - 60},${1010} ${CX},${960} ${CX + 60},${1010}`} fill="none" stroke="#9fe8ff" strokeWidth={2} strokeOpacity={0.5} />
        <Light x={CX} y={930 + Math.sin(t * 1.3) * 6} k={0.9} />
      </g>}
      {/* 8. condition, gift, why: three beams */}
      {cBeams > 0 && <g opacity={cBeams}>
        {BEAM_T.map((b0, i) => { const d = P(t, b0, b0 + 0.7), land = P(t, b0 + 0.5, b0 + 1.1); return <g key={i}>
          <rect x={BEAM_X[i] - 14} y={120} width={28} height={(CY + 40 - 120) * d} fill="url(#beam)" opacity={0.75} />
          <ellipse cx={BEAM_X[i]} cy={CY + 40} rx={60 * land} ry={14 * land} fill={GOLD} opacity={0.3} />
          <circle cx={BEAM_X[i]} cy={CY + 40} r={8} fill={PAPER} opacity={land} style={{ filter: "drop-shadow(0 0 14px rgba(243,239,230,0.9))" }} />
        </g>; })}
        <line x1={BEAM_X[0]} y1={CY + 40} x2={BEAM_X[0] + 540 * base} y2={CY + 40} stroke={GOLD} strokeWidth={2.5} strokeOpacity={0.8} />
      </g>}
      {/* 9a. the story that never ends */}
      {cWrite > 0 && <g opacity={cWrite}>
        {rows.map((p, i) => <line key={i} x1={150} y1={CY - 150 + i * 60} x2={150 + 780 * p} y2={CY - 150 + i * 60} stroke={i === rowCur ? GOLD : PAPER} strokeWidth={2.2} strokeOpacity={i === rowCur ? 0.9 : 0.4} strokeLinecap="round" strokeDasharray="14 9" />)}
        <Light x={150 + 780 * rows[rowCur]} y={CY - 150 + rowCur * 60} k={0.8} />
      </g>}
      {/* 9b. the question that keeps unfolding */}
      {cFold > 0 && <g opacity={cFold}>
        <polyline points={FOLD.map((p) => `${p[0]},${p[1]}`).join(" ")} fill="none" stroke={GOLD} strokeWidth={2.6} strokeOpacity={0.85} strokeLinejoin="round" strokeLinecap="round" />
        <Light x={FOLD[8][0]} y={FOLD[8][1]} k={0.9} />
      </g>}
      {/* 9c. the witness who forever sees more */}
      {cEye > 0 && <g opacity={cEye}>
        <path d={`M ${CX - 240} ${CY} Q ${CX} ${CY - 300 * open} ${CX + 240} ${CY}`} fill="none" stroke={GOLD} strokeWidth={3} strokeOpacity={0.9} strokeLinecap="round" />
        <path d={`M ${CX - 240} ${CY} Q ${CX} ${CY + 300 * open} ${CX + 240} ${CY}`} fill="none" stroke={GOLD} strokeWidth={3} strokeOpacity={0.9} strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={70 * open} fill="none" stroke={PAPER} strokeWidth={1.5} strokeOpacity={0.5} />
        <Light x={CX} y={CY} k={0.7 + 0.6 * open} />
      </g>}
      {/* 10. you are the journey: the road, drawn ahead of the light */}
      {cRoad > 0 && <g opacity={cRoad}>
        <polyline points={roadPoly(0, Math.min(1, roadF + 0.2))} fill="none" stroke={PAPER} strokeWidth={2.2} strokeOpacity={0.45} strokeLinecap="round" />
        <polyline points={roadPoly(0, lightK)} fill="none" stroke={GOLD} strokeWidth={3} strokeOpacity={0.85} strokeLinecap="round" />
        <Light x={rx} y={ry} k={1 - lightK * 0.35} />
      </g>}
      {/* 11. and the journey has no end: the great infinity, the bloom, the hold */}
      {cEnd > 0 && <g opacity={cEnd}>
        {noLight && <polyline points={lemniPoly(0, TAU, 380)} fill="none" stroke={GOLD} strokeWidth={14} strokeOpacity={0.28} strokeLinecap="round" style={{ filter: "blur(18px)" }} />}
        {noLight && <polyline points={lemniPoly(0, TAU, 380)} fill="none" stroke="#f3d27e" strokeWidth={6} strokeOpacity={0.55} strokeLinecap="round" style={{ filter: "blur(4px)" }} />}
        <polyline points={lemniPoly(0, TAU * eDraw, 380)} fill="none" stroke={noLight ? "#fff1c4" : GOLD} strokeWidth={noLight ? 3.5 : 3} strokeOpacity={noLight ? 1 : 0.85} strokeLinecap="round" style={{ filter: noLight ? "drop-shadow(0 0 22px rgba(243,210,126,1))" : "drop-shadow(0 0 14px rgba(232,187,98,0.85))" }} />
        {eDraw >= 1 && !noLight && <polyline points={lemniPoly(Math.max(0, eS - 1.2), eS, 380)} fill="none" stroke={PAPER} strokeWidth={4} strokeOpacity={0.8} strokeLinecap="round" />}
        {!noLight && <Light x={eDraw < 1 ? lemni(TAU * eDraw, 380)[0] : ex} y={eDraw < 1 ? lemni(TAU * eDraw, 380)[1] : ey} glow={become} />}
      </g>}
    </svg>
  </AbsoluteFill>;
};

export const Reel6: React.FC<{ bare?: boolean; noLight?: boolean }> = ({ bare, noLight }) => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 68.8, 69.6);
  const hadith = win(t, HADITH_A, HADITH_B, 0.8, 0.8);
  const hadithTimes = wordTimes(HADITH, 17.2, 30.4);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("reel6-mix-m4f.wav")} volume={(fr) => interpolate(fr, [2070, 2145], [1, 0], clamp)} />
    <Scene t={t} noLight={noLight} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.6 : 0.4);
      const times = wordTimes(b.text, b.a, b.b);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}><Words text={b.text} t={t} at={b.a + 0.05} size={b.size} times={times} /></div>;
    })}
    {!bare && hadith > 0 && <div style={{ position: "absolute", left: 80, right: 80, top: 560, opacity: hadith }}>
      <div style={{ padding: "54px 56px 46px", borderRadius: 8, background: "rgba(4,7,10,0.62)", border: "1px solid rgba(232,187,98,0.28)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <Words text={HADITH} t={t} at={17.2} size={42} times={hadithTimes} align="left" />
        <div style={{ marginTop: 34, fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", color: GOLD, textTransform: "uppercase", opacity: P(t, 29.0, 30.0) }}>Sahih Muslim 2833</div>
      </div>
    </div>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 68.8, 71.6)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The One Real Reality &amp; Our Endless Becoming</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Six Reels. The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
