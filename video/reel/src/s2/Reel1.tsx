import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import WORDS from "./s2r1-words.json";
import { C, L, P, mixN, mono, rnd, win } from "./theme";
import { Stage } from "./Stage";
import { SeriesTicks, SourceTag, EndCard } from "./Chrome";
import { Anchor, ChainLink } from "./Chain";

export const S2R1_FRAMES = Math.round(56 * 30);

// ---------- word timing ----------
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

import { sans, serifI } from "./theme";
const Cap: React.FC<{ text: string; t: number; a: number; b: number; size?: number; top?: number }> = ({ text, t, a, b, size = 78, top = 1250 }) => {
  const tokens: { w: string; e: boolean }[] = [];
  text.split("*").forEach((seg, i) => seg.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, e: i % 2 === 1 })));
  const times = wordTimes(text, a, b);
  const fade = 1 - L(t, b - 0.35, b);
  if (t < a - 0.05 || t > b) return null;
  return <div style={{ position: "absolute", left: 90, width: 900, top, display: "flex", flexWrap: "wrap", columnGap: size * 0.26, rowGap: size * 0.04, fontSize: size, lineHeight: 1.08, opacity: fade }}>
    {tokens.map((k, i) => { const p = P(t, times[i], times[i] + 0.5);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 9}px)`,
        fontFamily: k.e ? serifI : sans, fontWeight: k.e ? 400 : 700, fontStyle: k.e ? "italic" : "normal", fontSize: k.e ? size * 1.14 : size, color: k.e ? "#fff" : C.paper, letterSpacing: k.e ? 0 : -1 }}>{k.w}</span>; })}
  </div>;
};

// ---------- the map of the physical ----------
const PTS = Array.from({ length: 96 }, (_, i) => { const a = rnd(i * 3 + 1) * Math.PI * 2, r = Math.sqrt(rnd(i * 3 + 2)); return { x: 540 + Math.cos(a) * r * 400, y: 760 + Math.sin(a) * r * 360, d: r }; });
const EDGES: [number, number][] = [];
PTS.forEach((p, i) => PTS.forEach((q, j) => { if (j > i && Math.hypot(p.x - q.x, p.y - q.y) < 135) EDGES.push([i, j]); }));

const CX = 540, Y0 = 740, STEP = 95;
const ly = (i: number) => Y0 + i * STEP;
const ZOOM_C = 760;

export const S2Reel1: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;

  // --- map and fold ---
  const mapIn = L(t, 0.0, 1.7), fold = P(t, 4.6, 6.4), mapOp = 1 - L(t, 6.3, 6.8);
  // --- chain build (links 1..4 land on oxygen / stars / gravity / laws) ---
  const land = [0, 11.5, 12.5, 13.4, 14.2];
  const zoom = mixN(1, 0.62, P(t, 21.7, 24.4));
  const phase1 = t < 29.2;               // chain in view during build and pan
  const chainFade = 1 - L(t, 29.0, 29.6); // chain gives way to the waiting lights
  const rebuild = P(t, 38.2, 38.9);       // chain returns for the break
  const sceneChainOp = t < 36 ? chainFade : rebuild;
  const unrealTop = L(t, 24.6, 28.4);     // "hangs from nothing": top dissolves
  const breakAt = 41.1;

  const links: React.ReactNode[] = [];
  if (t < 41.1 + 4.0) for (let i = -8; i <= 4; i++) {
    let lit: number, op: number;
    if (i === 0) { lit = L(t, 6.4, 7.0); op = L(t, 6.2, 6.9); }
    else if (i > 0) { const a = land[i]; op = P(t, a, a + 0.5); lit = op; }
    else { const k = -i; const rv = P(t, 21.9 + k * 0.1, 22.7 + k * 0.1); const haze = 1 - (k / 9) * 0.85; const fl = t > 22.4 && t < 24.6 ? 0.78 + 0.22 * Math.sin(t * 14 + i * 2) : 1;
      op = rv * haze * fl * (1 - unrealTop * Math.min(1, 0.3 + k / 5)); lit = op; }
    // upward pulse of light along the chain on "every one depends on the one before"
    const boost = i >= 0 ? Math.exp(-Math.pow(t - (15.5 + (4 - i) * 0.42), 2) / 0.09) : 0;
    lit = Math.min(1, (i >= 0 ? lit * 0.62 : lit * 0.55) + boost * 0.55);
    // fall after the break
    let y = ly(i), rot = 0, fo = 1;
    if (t >= 40.7 && t < breakAt) y += Math.sin(t * 90) * 4;
    if (t >= breakAt) { const dt = Math.max(0, t - breakAt - (4 - i) * 0.035); y += 0.5 * 2700 * dt * dt; rot = (rnd(i + 40) - 0.5) * 90 * dt; fo = 1 - L(dt, 0.7, 1.15); }
    const vis = t >= 38.2 ? Math.min(op, 1) * rebuild * fo : (t >= 29.0 ? 0 : op * chainFade);
    const showOp = t >= 38.2 ? vis : (t < 29.0 ? op : 0);
    if (showOp < 0.01) continue;
    links.push(<g key={i} transform={`rotate(${rot} ${CX} ${y})`}><ChainLink x={CX} y={y} i={i} lit={t >= 38.2 ? Math.max(lit, 0.4) : lit} op={showOp} /></g>);
  }

  // --- waiting lights (the line that never starts) ---
  const row: React.ReactNode[] = [];
  const rowOp = P(t, 29.4, 30.3) * (1 - L(t, 37.7, 38.3));
  if (rowOp > 0.01) {
    const NL = 15; const pulseK = P(t, 33.4, 36.8);                     // 0..1 travelling from the back to the front
    const posOf = (k: number) => 900 - 740 * (1 - 1 / (1 + 0.6 * k));
    for (let k = 0; k < NL; k++) {
      const x = posOf(k), r = 24 / (1 + 0.38 * k); const appear = P(t, 29.6 + k * 0.07, 30.3 + k * 0.07);
      const kp = (NL - 1) - pulseK * (NL - 1 - 5.2);                    // pulse position as a light index, stalls near k=5
      const near = Math.exp(-Math.pow(k - kp, 2) / 1.6) * (pulseK > 0 ? 1 : 0) * (1 - L(t, 36.5, 37.4));
      row.push(<circle key={k} cx={x} cy={820} r={r * (1 + near * 0.5)} fill={near > 0.05 ? C.paper : C.dim} opacity={appear * rowOp * (0.55 + near * 0.45)} style={{ filter: near > 0.05 ? "drop-shadow(0 0 14px rgba(190,215,255,0.8))" : "none" }} />);
    }
  }

  // --- the Necessary arrives; the chain re-forms below it ---
  const gold = P(t, 46.9, 47.8), glow = gold * (0.6 + 0.4 * P(t, 51.0, 52.0));
  const reasm = (j: number) => P(t, 49.4 + j * 0.06, 50.7 + j * 0.06);
  const hair = P(t, 49.2, 50.2);
  const reLinks: React.ReactNode[] = [];
  if (t >= 49.2) for (let j = 0; j < 7; j++) { const yT = 480 + j * 95, y = mixN(1750, yT, reasm(j)); reLinks.push(<ChainLink key={j} x={CX} y={y} i={j} lit={0.85} op={reasm(j)} />); }

  const toggle = t >= 29.0 && t < 38.2 ? 0 : 1;
  return <AbsoluteFill>
    <Stage glow={glow} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g opacity={mapOp}>
        {EDGES.map(([i, j], k) => { const o = Math.min(L(mapIn, PTS[i].d * 0.8, PTS[i].d * 0.8 + 0.25), L(mapIn, PTS[j].d * 0.8, PTS[j].d * 0.8 + 0.25));
          return <line key={k} x1={mixN(PTS[i].x, CX, fold)} y1={mixN(PTS[i].y, Y0, fold)} x2={mixN(PTS[j].x, CX, fold)} y2={mixN(PTS[j].y, Y0, fold)} stroke={C.steel} strokeWidth={1.5} opacity={o * 0.35 * (1 - fold)} />; })}
        {PTS.map((p, i) => { const o = L(mapIn, p.d * 0.8, p.d * 0.8 + 0.25);
          return <circle key={i} cx={mixN(p.x, CX, fold)} cy={mixN(p.y, Y0, fold)} r={i === 0 ? 7 + 3 * Math.sin(t * 5) : 4} fill={i === 0 ? C.paper : C.steel} opacity={o * (i === 0 ? 1 : 0.85 * (1 - fold))} />; })}
      </g>
      <g transform={`translate(${CX} ${ZOOM_C}) scale(${t >= 38.2 ? 0.9 : zoom}) translate(${-CX} ${-ZOOM_C})`} opacity={toggle}>{links}</g>
      {row}
      <line x1={CX} y1={350} x2={CX} y2={mixN(350, 410, hair)} stroke={C.gold} strokeWidth={4} opacity={gold} />
      <Anchor x={CX} y={350} k={gold} t={t} />
      {reLinks}
    </svg>
    {/* labels beside the first four links */}
    {["oxygen", "stars", "gravity", "laws"].map((w, k) => <div key={w} style={{ position: "absolute", left: CX + 90, top: ly(k + 1) - 16, fontFamily: mono, fontSize: 26, letterSpacing: 5, color: C.steel, opacity: P(t, land[k + 1], land[k + 1] + 0.4) * (1 - L(t, 15.2, 15.8)) }}>{w.toUpperCase()}</div>)}

    <SeriesTicks index={1} label="The chain" t={t} />
    <Cap t={t} a={0.1} b={4.3} text="Where does the *chain* hang?" size={80} top={1230} />
    <Cap t={t} a={4.5} b={8.0} text="Some questions are about *the map itself.*" size={68} />
    <Cap t={t} a={8.0} b={11.3} text="Something else *made it possible.*" size={72} />
    <Cap t={t} a={11.4} b={15.3} text="Oxygen. Stars. Gravity. *Laws.*" size={80} />
    <Cap t={t} a={15.4} b={18.7} text="Every one depends on *the one before.*" size={66} />
    <Cap t={t} a={18.9} b={21.6} text="Everything you see is *a link.*" size={76} />
    <Cap t={t} a={21.7} b={24.5} text="Where does the chain *itself hang?*" size={70} />
    <Cap t={t} a={24.6} b={29.2} text="Hangs from nothing? *Explained nothing.*" size={72} />
    <Cap t={t} a={29.4} b={32.0} text="A line of soldiers, *each waiting.*" size={72} />
    <Cap t={t} a={32.0} b={35.3} text="For an order from *the one behind.*" size={68} />
    <Cap t={t} a={35.4} b={38.2} text="The command never *reaches the front.*" size={68} />
    <Cap t={t} a={38.4} b={41.9} text="An endless chain *is not an answer.*" size={68} />
    <Cap t={t} a={42.0} b={44.6} text="It is *a refusal to answer.*" size={76} />
    <Cap t={t} a={44.8} b={46.4} text="It only makes *sense if...*" size={74} />
    <Cap t={t} a={46.5} b={49.2} text="One thing that *depends on nothing.*" size={72} />
    <Cap t={t} a={49.4} b={51.0} text="Not a link in the chain." size={72} />
    <Cap t={t} a={51.0} b={54.0} text="*The anchor.*" size={112} top={1220} />
    <SourceTag t={t} a={0.6} b={54.0} text="THE ONE THAT NEEDS NOTHING" />
    <EndCard t={t} a={53.7} title="The One That Needs Nothing" sub="FIVE REELS · 01 THE CHAIN · NEXT: BEGIN" />
    <Audio src={staticFile("s2r1-mix.wav")} volume={(fr) => interpolate(fr, [1620, 1680], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
  </AbsoluteFill>;
};
