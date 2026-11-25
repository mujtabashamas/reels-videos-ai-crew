import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, L, P, mixN, mono, rnd, win, SAFE } from "./theme";
import { Stage } from "./Stage";
import { Caption } from "./Caption";
import { SeriesTicks, SourceTag, EndCard } from "./Chrome";
import { Anchor, ChainLink } from "./Chain";

export const S2_TEMPLATE_FRAMES = 14 * 30;

// "Map of the physical": a constellation of dots joined by fine lines.
const PTS = Array.from({ length: 96 }, (_, i) => {
  const a = rnd(i * 3 + 1) * Math.PI * 2, r = Math.sqrt(rnd(i * 3 + 2));
  return { x: 540 + Math.cos(a) * r * 400, y: 760 + Math.sin(a) * r * 360, d: r };
});
const EDGES: [number, number][] = [];
PTS.forEach((p, i) => PTS.forEach((q, j) => { if (j > i && Math.hypot(p.x - q.x, p.y - q.y) < 135) EDGES.push([i, j]); }));

const CX = 540, Y0 = 740, STEP = 95;
const linkY = (i: number) => Y0 + i * STEP;

export const S2Template: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  // scene windows
  const mapIn = L(t, 0.0, 1.7), fold = P(t, 3.0, 4.6);
  const chainT = (i: number) => 5.0 + i * 0.55;              // links 1..4 land as words land
  const haze = L(t, 8.6, 10.6);                                // links above fade into haze
  const gold = P(t, 11.0, 11.8);
  const mapOp = 1 - L(t, 4.2, 4.8);
  const glow = gold;

  return <AbsoluteFill>
    <Stage glow={glow} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* map of dots + lines, folds into a single link at (CX, Y0) */}
      <g opacity={mapOp}>
        {EDGES.map(([i, j], k) => { const o = Math.min(L(mapIn, PTS[i].d * 0.8, PTS[i].d * 0.8 + 0.25), L(mapIn, PTS[j].d * 0.8, PTS[j].d * 0.8 + 0.25));
          const ax = mixN(PTS[i].x, CX, fold), ay = mixN(PTS[i].y, Y0, fold), bx = mixN(PTS[j].x, CX, fold), by = mixN(PTS[j].y, Y0, fold);
          return <line key={k} x1={ax} y1={ay} x2={bx} y2={by} stroke={C.steel} strokeWidth={1.5} opacity={o * 0.35 * (1 - fold)} />; })}
        {PTS.map((p, i) => { const o = L(mapIn, p.d * 0.8, p.d * 0.8 + 0.25); const x = mixN(p.x, CX, fold), y = mixN(p.y, Y0, fold);
          return <circle key={i} cx={x} cy={y} r={i === 0 ? 7 + 3 * Math.sin(t * 5) : 4} fill={i === 0 ? C.paper : C.steel} opacity={o * (i === 0 ? 1 : 0.85 * (1 - fold))} />; })}
      </g>
      {/* chain: link 0 is the folded map; links 1..4 hang below; links -1..-3 are revealed by the pan up */}
      {[...Array(5).keys()].map((i) => <ChainLink key={i} x={CX} y={linkY(i)} i={i} lit={i === 0 ? L(t, 4.4, 5.0) : P(t, chainT(i), chainT(i) + 0.5)} op={i === 0 ? L(t, 4.4, 4.9) : P(t, chainT(i), chainT(i) + 0.4)} />)}
      {[1, 2, 3].map((k) => { const i = -k; const reveal = P(t, 8.4 + k * 0.45, 8.9 + k * 0.45);
        return <ChainLink key={i} x={CX} y={linkY(i)} i={i} lit={reveal * (1 - 0.25 * k)} op={reveal * (1 - haze * (0.15 + 0.3 * k)) * (1 - gold * 0 )} />; })}
      {/* gold: the Necessary arrives above the chain and holds it */}
      <line x1={CX} y1={350} x2={CX} y2={mixN(350, linkY(-3) - 70, gold)} stroke={C.gold} strokeWidth={4} opacity={gold} />
      <Anchor x={CX} y={350} k={gold} t={t} />
    </svg>

    <SeriesTicks index={1} label="The chain" t={t} />
    <div style={{ opacity: win(t, 0.0, 3.0, 0.15, 0.35), position: "absolute", inset: 0 }}><Caption t={t} text="Where does the *chain* hang?" at={0.05} top={SAFE.top + 1010} size={78} /></div>
    <div style={{ opacity: win(t, 3.0, 4.9, 0.3, 0.3), position: "absolute", inset: 0 }}><Caption t={t} text="Some questions are about *the map itself.*" at={3.1} top={1240} size={74} /></div>
    <div style={{ opacity: win(t, 5.0, 8.4, 0.3, 0.4), position: "absolute", inset: 0 }}><Caption t={t} text="Everything you see is *a link.*" at={5.1} top={1280} size={78} /></div>
    <div style={{ opacity: win(t, 8.5, 10.9, 0.3, 0.4), position: "absolute", inset: 0 }}><Caption t={t} text="Hang it from nothing and you *explain nothing.*" at={8.6} top={1240} size={70} /></div>
    <div style={{ opacity: win(t, 11.0, 12.8, 0.3, 0.4), position: "absolute", inset: 0 }}><Caption t={t} text="Not a link. *The anchor.*" at={11.2} top={1280} size={82} /></div>
    {/* chain word labels */}
    {["oxygen", "stars", "gravity", "laws"].map((w, k) => <div key={w} style={{ position: "absolute", left: CX + 90, top: linkY(k + 1) - 16, fontFamily: mono, fontSize: 26, letterSpacing: 5, color: C.steel, opacity: P(t, chainT(k + 1), chainT(k + 1) + 0.4) * (1 - L(t, 8.4, 9.2)) }}>{w.toUpperCase()}</div>)}
    <SourceTag t={t} a={0.6} b={12.8} text="THE ONE THAT NEEDS NOTHING" />
    <EndCard t={t} a={12.8} title="The One That Needs Nothing" sub="FIVE REELS · 01 THE CHAIN" />
  </AbsoluteFill>;
};
