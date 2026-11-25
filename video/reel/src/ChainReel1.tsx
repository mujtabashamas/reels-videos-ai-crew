import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import WORDS from "./chain1-words.json";
import INS from "./chain1-ins.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const CH1_FRAMES = Math.round((56 + INS.sh) * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6", DIM = "#6b665c";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- word-timed captions (same look as the first series) ----------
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
const INSW = INS.words as unknown as W[];
const insTimes = (text: string, from: number, to: number): number[] => {
  const toks = text.replace(/\*/g, "").split(" ").filter(Boolean);
  let idx = INSW.findIndex((w) => w[1] >= from - 0.3); const out: number[] = []; let last = from;
  for (const tk of toks) { let j = idx; while (j < INSW.length && INSW[j][1] <= to && norm(INSW[j][0]) !== norm(tk)) j++;
    if (j < INSW.length && INSW[j][1] <= to) { out.push(INSW[j][1]); last = INSW[j][1]; idx = j + 1; } else { out.push(last + 0.15); last += 0.15; } }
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
type Beat = { a: number; b: number; text: string; size: number };
const BEATS: Beat[] = [
  { a: 0.1, b: 3.6, text: "Your breath depends on *an ancient star.*", size: 70 },
  { a: 4.0, b: 5.7, text: "Oxygen needs *a star.*", size: 82 },
  { a: 5.8, b: 7.7, text: "The star needs *gravity.*", size: 82 },
  { a: 7.8, b: 9.6, text: "Gravity needs *laws.*", size: 82 },
  { a: 9.7, b: 12.0, text: "The laws need... *what?*", size: 86 },
  { a: 12.1, b: 15.2, text: "Everything is *borrowed.*", size: 82 },
  { a: 15.3, b: 17.8, text: "Link after link. *A chain.*", size: 78 },
  { a: 17.9, b: 19.7, text: "What holds up *the chain?*", size: 78 },
  { a: 19.8, b: 23.4, text: "Maybe it never *ends.*", size: 80 },
  { a: 23.5, b: 26.2, text: "Soldiers, waiting for *the one behind.*", size: 66 },
  { a: 26.3, b: 27.95, text: "Who gave *the first order?*", size: 74 },
  { a: 28.0, b: 30.9, text: "No one. So *the second never moves.*", size: 68 },
  { a: 31.0, b: 32.15, text: "Nothing *moves.*", size: 84 },
  { a: 32.2, b: 33.85, text: "Nothing *ever has.*", size: 84 },
  { a: 33.9, b: 35.4, text: "Yet *something moved.*", size: 86 },
  { a: 35.5, b: 37.3, text: "You are *the proof.*", size: 92 },
  { a: 37.4, b: 38.95, text: "So the order *did arrive.*", size: 78 },
  { a: 39.0, b: 41.6, text: "The line has *a beginning.*", size: 80 },
  { a: 41.7, b: 43.9, text: "One thing that *needed no order.*", size: 70 },
  { a: 44.0, b: 46.5, text: "One thing that *depends on nothing.*", size: 70 },
  { a: 46.6, b: 48.35, text: "Not a link *in the chain.*", size: 78 },
  { a: 48.4, b: 52.2, text: "The anchor holding up *the stars.*", size: 78 },
];
const INS_S = INS.cut, INS_E = INS.cut + INS.sh;
const WS = (i: number) => (INS.words as unknown as W[])[i][1];
const INS_BEATS: Beat[] = [
  { a: WS(0) - 0.05, b: WS(6) - 0.05, text: "A metal detector *finds every coin.*", size: 66 },
  { a: WS(6) - 0.05, b: WS(10) - 0.05, text: "So: *no plastic here.*", size: 82 },
  { a: WS(10) - 0.05, b: WS(14) - 0.05, text: "Right, and *catastrophically wrong.*", size: 70 },
  { a: WS(14) - 0.05, b: WS(19) - 0.05, text: "The tool *did not fail.*", size: 84 },
  { a: WS(19) - 0.05, b: WS(22) - 0.05, text: "The *category did.*", size: 92 },
  { a: WS(22) - 0.05, b: INS_E - 0.1, text: "Use the right tool. *Logic.*", size: 78 },
];

// ---------- the field of dots (metal detector scene) ----------
const COLS = 11, ROWS = 8, GXs = 84;
const FIELD = Array.from({ length: COLS * ROWS }, (_, i) => { const cc = i % COLS, r = Math.floor(i / COLS), q = rnd(i + 400); return { x: 540 + (cc - (COLS - 1) / 2) * GXs, y: 330 + r * GXs, kind: q < 0.16 ? 0 : q < 0.28 ? 1 : 2 }; });

// ---------- shared drawing ----------
const CX = 540;
const NODE_Y = (i: number) => 330 + i * 118;
const LINK_STEP = 118;
const Link: React.FC<{ x: number; y: number; i: number; lit: number; op: number; z?: number; gold?: number }> = ({ x, y, i, lit, op, z = 1, gold = 0 }) => {
  const col = gold > 0.5 ? GOLD : lit > 0.5 ? PAPER : DIM;
  const even = ((i % 2) + 2) % 2 === 0;
  const glow = lit > 0.05 ? `drop-shadow(0 0 ${6 + lit * 12}px rgba(243,239,230,${0.15 + lit * 0.45}))` : "none";
  return <g opacity={op} style={{ filter: glow }} transform={`translate(${x} ${y}) scale(${z})`}>
    {even ? <rect x={-17} y={-30} width={34} height={60} rx={17} fill="none" stroke={col} strokeWidth={5} /> : <rect x={-6} y={-24} width={12} height={48} rx={6} fill={col} opacity={0.9} />}
  </g>;
};
const NodeIcon: React.FC<{ kind: number; x: number; y: number; s: number; op: number; t: number; big: number }> = ({ kind, x, y, s, op, t, big }) => {
  const r = 34;
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={{ filter: big > 0.2 ? `drop-shadow(0 0 ${18 * big}px rgba(${kind === 2 ? "232,187,98" : "243,239,230"},0.5))` : "none" }}>
    {kind === 2 && big > 0.05 && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => <line key={k} x1={Math.cos(k * 0.785) * 26} y1={Math.sin(k * 0.785) * 26} x2={Math.cos(k * 0.785) * (26 + 22 * big + 4 * Math.sin(t * 6 + k))} y2={Math.sin(k * 0.785) * (26 + 22 * big + 4 * Math.sin(t * 6 + k))} stroke={GOLD} strokeWidth={2} opacity={0.7 * big} />)}
    <circle r={r} fill="rgba(4,7,10,0.88)" stroke={kind === 2 ? GOLD : PAPER} strokeWidth={2} opacity={0.8} />
    {kind === 0 && [0, 1, 2, 3, 4, 5, 6].map((k) => <circle key={k} cx={Math.cos(k * 0.9) * (6 + k * 2.2)} cy={Math.sin(k * 0.9) * (6 + k * 2.2)} r={2.4} fill={PAPER} opacity={0.85} />)}
    {kind === 1 && <g fill="none" stroke={PAPER} strokeWidth={3}><circle cx={-10 - 2 * big * Math.sin(t * 3)} cy={0} r={11} /><circle cx={10 + 2 * big * Math.sin(t * 3)} cy={0} r={11} /></g>}
    {kind === 2 && <polygon points={Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 7 : 22; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(" ")} fill={GOLD} />}
    {kind === 3 && <g fill="none" stroke={PAPER} strokeWidth={2.5}>{[10, 17, 24].map((rr, k) => <path key={rr} d={`M ${-rr} ${-rr * 0.2} Q 0 ${rr * (1.1 + 0.25 * big * Math.sin(t * 3 + k))} ${rr} ${-rr * 0.2}`} />)}</g>}
    {kind === 4 && <g stroke={PAPER} strokeWidth={3} strokeLinecap="round"><line x1={-20} y1={-10} x2={18} y2={-10} /><line x1={-20} y1={0} x2={8} y2={0} /><line x1={-20} y1={10} x2={20} y2={10} /></g>}
    {kind === 5 && <g><circle r={r - 6} fill="none" stroke={GOLD} strokeWidth={2} strokeDasharray="5 6" opacity={0.6 + 0.4 * Math.sin(t * 5)} /><text textAnchor="middle" y={13} fontFamily={serifI} fontSize={40} fill={GOLD}>?</text></g>}
  </g>;
};

// ---------- perspective sentinels (soldiers, drawn as faceless pawn-like silhouettes) ----------
const NS = 18, HORIZON = 700, GROUND = 330;
const D = (k: number) => 1.3 + 0.62 * k;
const SLOT_K = 19.2;
const Pawn: React.FC<{ x: number; yg: number; h: number; fill: string; glow: number; lean: number; op: number; wait: number; t: number; k: number }> = ({ x, yg, h, fill, glow, lean, op, wait, t, k }) => (
  <g transform={`translate(${x} ${yg}) rotate(${lean + Math.sin(t * 1.3 + k) * 0.9}) scale(${h})`} opacity={op} style={{ filter: glow > 0.3 ? `drop-shadow(0 0 ${0.06 * glow}px rgba(232,187,98,0.95))` : "none" }}>
    <ellipse cx={0} cy={-0.03} rx={0.27} ry={0.05} fill={fill} />
    <path d="M -0.2 -0.05 Q -0.12 -0.34 -0.075 -0.64 L 0.075 -0.64 Q 0.12 -0.34 0.2 -0.05 Z" fill={fill} />
    <path d="M 0 -0.64 L 0.075 -0.64 Q 0.12 -0.34 0.2 -0.05 L 0 -0.05 Z" fill="rgba(0,0,0,0.28)" />
    <ellipse cx={0} cy={-0.66} rx={0.13} ry={0.032} fill={fill} />
    <circle cx={0} cy={-0.81} r={0.13} fill={fill} />
    <circle cx={0.04} cy={-0.81} r={0.125} fill="rgba(0,0,0,0.22)" />
    {wait > 0.01 && [0, 1, 2].map((j) => <circle key={j} cx={-0.07 + j * 0.07} cy={-1.04} r={0.022} fill={GOLD} opacity={wait * (0.25 + 0.75 * Math.max(0, Math.sin(t * 4 - j * 0.9 + k)))} />)}
  </g>
);

// ---------- real stars: soft glow, cross spikes, twinkle ----------
const Star: React.FC<{ x: number; y: number; r: number; op: number; gold?: boolean; t: number; i: number }> = ({ x, y, r, op, gold, t, i }) => {
  const tw = 0.72 + 0.28 * Math.sin(t * 2.3 + i * 1.7), c = gold ? GOLD : PAPER;
  return <g opacity={op * tw}>
    <circle cx={x} cy={y} r={r * 3.6} fill={c} opacity={0.18} />
    <line x1={x - r * 4} y1={y} x2={x + r * 4} y2={y} stroke={c} strokeWidth={1.8} opacity={0.85} />
    <line x1={x} y1={y - r * 4} x2={x} y2={y + r * 4} stroke={c} strokeWidth={1.8} opacity={0.85} />
    <circle cx={x} cy={y} r={r * 0.62} fill="#fff" />
  </g>;
};
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const FAN = Array.from({ length: 64 }, (_, i) => { const th = (rnd(i + 5) - 0.5) * 2 * 1.26, rr = 300 + Math.pow(rnd(i + 70), 0.8) * 640; let x = 540 + Math.sin(th) * rr, y = 300 + Math.cos(th) * rr * 0.96; y = Math.min(y, 980); if (Math.abs(x - 540) < 90) x += x < 540 ? -110 : 110; return { x: Math.max(60, Math.min(1020, x)), y, r: 3.4 + rnd(i + 130) * 5.4, gold: rnd(i + 160) > 0.78, rr, d: rnd(i + 190) }; });
const BREATH = Array.from({ length: 90 }, (_, i) => { const a = rnd(i + 11) * Math.PI * 2, r = Math.sqrt(rnd(i + 51)) * 310; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.78, s: 3 + rnd(i + 91) * 6, g: rnd(i + 31) }; });

export const ChainReel1: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30;
  // the base scenes run on "script time": it pauses at 11.95 while the metal-detector passage plays, then resumes
  const t = tReal < INS_S ? tReal : tReal < INS_E ? INS_S : tReal - INS.sh;
  const inIns = tReal >= INS_S + 0.15 && tReal < INS_E;
  const ovl = L(tReal, INS_S + 0.05, INS_S + 0.55) * (1 - L(tReal, INS_E - 0.8, INS_E - 0.1));
  const land = [3.5, 4.0, 5.0, 6.8, 8.8, 11.2];
  const nodeOp = (i: number) => (i === 0 ? P(t, 3.0, 3.6) : P(t, land[i], land[i] + 0.4));
  const bigOf = (i: number) => (i === 0 ? 0 : P(t, land[i], land[i] + 0.4) * (1 - P(t, land[i] + (i === 5 ? 0.95 : 1.1), land[i] + (i === 5 ? 1.7 : 1.8))));

  // the chain of ideas: left column while building, then centre and zoomed out
  const cm = 0, zoomK = 0;
  const colX = mix(150, 540, cm), colS = mix(1.0, 1.35, cm) * mix(1, 0.72, zoomK), dy = 150 * zoomK;
  const colPos = (i: number): [number, number] => [colX, 620 + dy + (NODE_Y(i) - 620) * colS];
  const chainVis = 1 - L(t, 12.1, 13.0);
  const bigVis = P(t, 12.3, 13.3) * (1 - L(t, 19.8, 20.8));
  const camUp = P(t, 17.4, 19.6) * 190;
  const hazeTop = L(t, 12.1, 18.5);

  // breath cloud: frame 0, and the loop frame at the very end
  const cloudStart = 1 - L(t, 2.2, 3.4);
  const cloudShrink = P(t, 2.0, 3.4);
  const cloudA = t < 5 ? cloudStart : 0;
  const cloudScale = t < 5 ? mix(1, 0.1, cloudShrink) : 1;
  const cloudY = t < 5 ? mix(640, NODE_Y(0), cloudShrink) : 640;
  const cloudX = t < 5 ? mix(540, 150, cloudShrink) : 540;

  // sentinels: camera z (flies back along the line toward the empty first place, snaps home, then races to the horizon sun)
  const rowOp = P(t, 21.4, 22.2);
  const fly1 = P(t, 26.3, 28.5) * (1 - P(t, 33.65, 33.95));
  const race = Math.pow(L(t, 37.4, 40.7), 2.1);
  const zc = fly1 * 9.4 + race * 14.2;
  const dark = L(t, 31.0, 31.4) * (1 - L(t, 33.85, 34.1));
  const rowGone = L(t, 40.6, 41.1);
  const sunR = mix(5, 70, L(t, 36.2, 40.2)) + 420 * Math.pow(L(t, 40.0, 40.9), 2);
  const sunA = L(t, 36.0, 37.0) * (1 - L(t, 41.3, 42.3));
  const flash = L(t, 40.4, 40.9) * (1 - L(t, 40.9, 41.9));

  // anchor, hanging chain, stars
  const anchorK = P(t, 41.3, 42.0);
  const anchorUp = P(t, 44.0, 46.0);
  const ay = mix(HORIZON, 300, anchorUp);
  const hangK = (j: number) => P(t, 44.3 + j * 0.16, 45.1 + j * 0.16);
  const end = L(t, 52.5, 53.3);
  const sceneOut = 1 - end;

  // draw sentinels back to front so near ones overlap far ones
  const pieces: React.ReactNode[] = [];
  if (rowOp > 0.01 && rowGone < 0.99) for (let k = NS - 1; k >= 0; k--) {
    const stepK = P(t, 34.6 + k * 0.07, 35.1 + k * 0.07);
    const d = D(k) - zc - 0.28 * stepK;
    if (d < 0.5) continue;
    const h = 560 / d, yg = HORIZON + GROUND / d, x = 540 + (k % 2 ? 1 : -1) * 330 / d;
    const appear = P(t, 21.9 + k * 0.17, 22.6 + k * 0.17);
    const fog = Math.max(0.12, 1 - k * 0.045), nearFade = L(d, 0.5, 1.35);
    const gl = Math.max(stepK, race > 0.01 ? 1 : 0);
    const fill = gl > 0.05 ? `rgb(${Math.round(mix(243, 232, gl))},${Math.round(mix(239, 187, gl))},${Math.round(mix(230, 98, gl))})` : PAPER;
    const wait = t > 23.0 && t < 33.8 ? appear * (1 - dark) : 0;
    const shake = k === NS - 1 && t > 28.8 && t < 30.4 ? Math.sin(t * 38) * 5 : 0;
    pieces.push(<Pawn key={k} x={x + shake} yg={yg} h={h} fill={fill} glow={gl} lean={stepK * 5 * (1 - L(t, 36.5, 37.0)) + (gl > 0 ? 0 : 0)} op={appear * fog * nearFade * (1 - dark * 0.7) * rowOp * (1 - rowGone)} wait={wait} t={t} k={k} />);
  }
  const slotD = D(SLOT_K) - zc;
  const slot = slotD > 0.6 ? <g opacity={P(t, 27.9, 28.7) * (1 - dark * 0.4) * (1 - L(t, 33.7, 33.95)) * (1 - L(t, 36.0, 36.5))}>
    <rect x={540 - 0.26 * (560 / slotD) / 2 * 1.2} y={HORIZON + GROUND / slotD - 0.82 * 560 / slotD} width={0.31 * 560 / slotD} height={0.82 * 560 / slotD} rx={6} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="9 8" />
  </g> : null;
  const floorLines = Array.from({ length: 9 }, (_, i) => { const ang = (i - 4) * 0.34; return <line key={i} x1={540} y1={HORIZON} x2={540 + Math.tan(ang) * 1300} y2={HORIZON + 1300} stroke={PAPER} strokeWidth={1} opacity={0.07 * rowOp * (1 - rowGone)} />; });
  const floorBands = Array.from({ length: 10 }, (_, i) => { const dd = (((i * 1.3 - zc) % 13) + 13) % 13 + 0.7; const y = HORIZON + GROUND / dd; return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={PAPER} strokeWidth={1} opacity={0.05 * rowOp * (1 - rowGone) * L(dd, 0.7, 3)} />; });

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("chain1-mix.wav")} volume={(fr) => interpolate(fr, [CH1_FRAMES - 60, CH1_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="bg2" cx="50%" cy="30%" r="60%"><stop offset="0%" stopColor={GOLD} stopOpacity={0.16} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={GOLD} stopOpacity={0} /><stop offset="0.8" stopColor={GOLD} stopOpacity={0.35} /><stop offset="1" stopColor={GOLD} stopOpacity={0} /></linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04070a" stopOpacity={1} /><stop offset="1" stopColor="#04070a" stopOpacity={0} /></linearGradient>
      </defs>
      <g opacity={sceneOut}>
        {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.18 * p.d * anchorK) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}
        <rect x={0} y={0} width={1080} height={1200} fill="url(#bg2)" opacity={anchorK * 0.9} />

        <g opacity={chainVis}>
          {Array.from({ length: 5 }, (_, i) => { const [x1, y1] = colPos(i), [, y2] = colPos(i + 1); return <Link key={"l" + i} x={x1} y={(y1 + y2) / 2} i={i} lit={P(t, land[i + 1] + 0.8, land[i + 1] + 1.3)} op={P(t, land[i + 1] + 0.8, land[i + 1] + 1.3)} z={colS} />; })}
          {Array.from({ length: 6 }, (_, i) => { const big = bigOf(i); const [cx0, cy0] = colPos(i); return <NodeIcon key={i} kind={i} x={mix(cx0, 540, big)} y={mix(cy0, 600, big)} s={mix(colS, 3.4, big)} op={nodeOp(i) * (i === 0 ? cloudStart * 0 + 1 : 1)} t={t} big={big} />; })}
        </g>
        {bigVis > 0.01 && Array.from({ length: 11 }, (_, k) => { const i = k - 6; const y = 600 + i * 150 + camUp; const edge = Math.min(L(y, 130, 430), 1 - L(y, 900, 1010)); const lit = P(t, 15.3 + Math.max(0, i + 2) * 0.35, 15.9 + Math.max(0, i + 2) * 0.35); const fl = i < -3 && t > 17.9 ? 0.75 + 0.25 * Math.sin(t * 13 + i * 2) : 1;
          return <Link key={"b" + k} x={CX} y={y} i={i} lit={Math.max(lit, 0.4)} op={bigVis * edge * fl} z={2.2} />; })}
        <rect x={0} y={0} width={1080} height={640} fill="url(#haze)" opacity={hazeTop * bigVis} />

        <g opacity={rowOp * (1 - rowGone)}>
          <rect x={0} y={HORIZON - 4} width={1080} height={8} fill={GOLD} opacity={0.18 * Math.max(sunA, 0.4)} />
          {floorLines}{floorBands}
        </g>
        <g opacity={sunA}><circle cx={540} cy={HORIZON} r={sunR * 3} fill="url(#cb)" opacity={0.7} /><circle cx={540} cy={HORIZON} r={Math.max(4, sunR * 0.28)} fill="#fff7dc" style={{ filter: "drop-shadow(0 0 30px rgba(232,187,98,1))" }} /></g>
        {race > 0.02 && race < 0.995 && Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2 + 0.3, r0 = 90 + rnd(i + 3) * 220, r1 = r0 + 220 + race * 700; return <line key={i} x1={540 + Math.cos(a) * r0} y1={HORIZON + Math.sin(a) * r0 * 0.8} x2={540 + Math.cos(a) * r1} y2={HORIZON + Math.sin(a) * r1 * 0.8} stroke={GOLD} strokeWidth={2.5} opacity={0.5 * race * (1 - L(t, 40.3, 40.8))} />; })}
        <g>{pieces}{slot}</g>
        {[0, 1].map((r) => { const q = ((t - 35.6) * 150 + r * 90) % 240; const d0 = D(0) - 0.28; return <circle key={r} cx={540 - 330 / d0} cy={HORIZON + GROUND / d0 - 280 / d0} r={50 + q} fill="none" stroke={GOLD} strokeWidth={3} opacity={t > 35.6 && t < 37.4 ? 0.65 * (1 - L(t, 36.8, 37.4)) * (1 - q / 240) : 0} />; })}
        <rect x={0} y={0} width={1080} height={1920} fill="#fff4cf" opacity={0.55 * flash} />

        <g opacity={anchorK}>
          {Array.from({ length: 5 }, (_, j) => <Link key={j} x={CX} y={ay + 92 + j * 150} i={j} lit={0.9} op={hangK(j) * anchorUp * (1 - j * 0.12)} z={1.55} />)}
          {[0, 1, 2].map((r) => { const rr = 36 + ((t * 45 + r * 45) % 150); return <circle key={r} cx={CX} cy={ay} r={rr} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={Math.max(0, 0.6 - rr / 260)} />; })}
          {FAN.map((f, i) => { const pr = P(t, 48.4 + (f.rr / 940) * 1.7 + f.d * 0.25, 49.2 + (f.rr / 940) * 1.7 + f.d * 0.25); return <g key={i}>
            <line x1={CX} y1={ay} x2={mix(CX, f.x, pr)} y2={mix(ay, f.y, pr)} stroke={GOLD} strokeWidth={1.4} opacity={0.5 * Math.min(1, pr * 2)} />
            <Star x={f.x} y={f.y} r={f.r * (0.4 + 0.6 * pr)} op={L(pr, 0.82, 1)} gold={f.gold} t={t} i={i} />
          </g>; })}
          <circle cx={CX} cy={ay} r={120} fill="url(#cb)" />
          <circle cx={CX} cy={ay} r={20 + 3 * Math.sin(t * 4)} fill={PAPER} style={{ filter: "drop-shadow(0 0 28px rgba(232,187,98,0.95))" }} />
        </g>
      </g>
      <g transform={`translate(${cloudX} ${cloudY}) scale(${cloudScale})`} opacity={cloudA}>
        {BREATH.map((p, i) => <circle key={i} cx={p.x + Math.sin(t * 0.8 + i) * 10} cy={p.y - ((t * 14 + p.g * 90) % 90) * 0.4} r={p.s} fill={p.g > 0.8 ? GOLD : PAPER} opacity={0.35 + 0.55 * p.g} style={{ filter: "drop-shadow(0 0 10px rgba(243,239,230,0.7))" }} />)}
      </g>

        {ovl > 0.01 && <g opacity={ovl}>
          <rect x={0} y={0} width={1080} height={1920} fill="#04070a" />
          {(() => {
            const sw0 = WS(0) + 0.1, sw1 = WS(5) + 0.1, sx = (tt: number) => mix(80, 1000, L(tt, sw0, sw1));
            const bx = tReal < sw1 + 0.05 ? sx(tReal) : (tReal > WS(15) && tReal < (WS(19) - 0.1) ? mix(80, 1000, L(tReal, WS(15), (WS(19) - 0.1))) : -200);
            const stamp = P(tReal, WS(7), (WS(7) + 0.46)) * (1 - L(tReal, WS(13), (WS(13) + 0.5)));
            const pg = P(tReal, WS(10), (WS(13) + 0.2));
            const sp = P(tReal, WS(20), (WS(20) + 1.0)), cv = P(tReal, WS(22), (WS(26) - 0.3));
            const coinsFound = L(tReal, sw1 - 0.2, sw1 + 0.3);
            return <g>
              {FIELD.map((d, i) => {
                const passTime = sw0 + (d.x - 80) / 920 * (sw1 - sw0), ping = P(tReal, passTime, passTime + 0.35);
                let x = d.x, y = d.y, op = 1, r = 4, fill = DIM;
                if (d.kind === 0) { r = 7 + 5 * ping; fill = ping > 0.05 ? GOLD : DIM; y = mix(d.y, 400, sp); }
                if (d.kind === 1) { r = 8 + 5 * pg; fill = pg > 0.05 ? PAPER : "#7d786d"; op = 0.4 + 0.6 * pg; y = mix(d.y, 780, sp); }
                if (d.kind === 2) { op = (1 - sp) * (0.8); }
                x = mix(x, 540, cv); y = mix(y, 600, cv);
                if (d.kind !== 2) op *= 1 - L(cv, 0.7, 1);
                else op *= 1 - L(cv, 0.2, 0.6);
                const glow = d.kind === 0 && ping > 0.3 ? "drop-shadow(0 0 14px rgba(232,187,98,0.95))" : d.kind === 1 && pg > 0.4 ? "drop-shadow(0 0 12px rgba(243,239,230,0.8))" : "none";
                return <g key={i}>
                  {d.kind === 0 && ping > 0.02 && ping < 0.98 && <circle cx={x} cy={y} r={14 + ping * 46} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.7 * (1 - ping)} />}
                  {d.kind === 1 && pg > 0.1 && pg < 0.98 && <circle cx={x} cy={y} r={12 + pg * 40} fill="none" stroke={PAPER} strokeWidth={2} opacity={0.5 * (1 - pg)} />}
                  <circle cx={x} cy={y} r={r} fill={fill} opacity={op} style={{ filter: glow }} />
                </g>;
              })}
              {bx > 0 && <g><rect x={bx - 60} y={270} width={120} height={700} fill="url(#beam)" /><line x1={bx} y1={270} x2={bx} y2={970} stroke={GOLD} strokeWidth={3} opacity={0.9} /></g>}
              <g transform="translate(540 640) rotate(-6)" opacity={stamp}>
                <rect x={-360} y={-50} width={720} height={100} rx={8} fill="rgba(4,7,10,0.85)" stroke={GOLD} strokeWidth={4} />
                <text textAnchor="middle" y={18} fontFamily={serif} fontWeight={600} fontSize={50} letterSpacing={4} fill={PAPER}>NO PLASTIC FOUND</text>
              </g>
              <text x={540} y={270} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={30} letterSpacing={12} fill={GOLD} opacity={sp * (1 - L(cv, 0, 0.4))}>METAL</text>
              <text x={540} y={880} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={30} letterSpacing={12} fill={PAPER} opacity={sp * (1 - L(cv, 0, 0.4))}>EVERYTHING ELSE</text>
              <text x={540} y={960} textAnchor="middle" fontFamily={sans} fontWeight={500} fontSize={26} letterSpacing={8} fill={GOLD} opacity={coinsFound * (1 - sp)}>EVERY COIN FOUND</text>
              {[-2, -1, 0, 1, 2, 3].map((i) => { const op = P(tReal, WS(25) + (i + 2) * 0.07, (WS(26) + 0.1) + (i + 2) * 0.07); return <Link key={i} x={540} y={600 + i * 150} i={i} lit={i === 0 ? P(tReal, WS(26), (WS(26) + 0.4)) : 0.4} op={op * (i > 1 ? 0.5 : 1)} z={2.2} />; })}
            </g>;
          })()}
        </g>}
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && inIns && INS_BEATS.map((b, i) => {
      if (tReal < b.a - 0.05 || tReal > b.b + 0.05) return null;
      const o = interpolate(tReal, [b.a, b.a + 0.3, b.b - 0.35, b.b], [0, 1, 1, 0], clamp);
      return <div key={"i" + i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={b.text} t={tReal} size={b.size} times={insTimes(b.text, b.a, b.b)} /></div>;
    })}
    {!bare && !inIns && BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = interpolate(t, [b.a, b.a + 0.3, b.b - 0.4, b.b], [0, 1, 1, 0], clamp) * (b.a > 50 ? 1 : 1);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={b.text} t={t} size={b.size} times={wordTimes(b.text, b.a, b.b)} /></div>;
    })}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 53.0, 56.0)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}>Five Reels. The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
