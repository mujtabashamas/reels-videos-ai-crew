import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, rnd } from "./theme";

// Background for every Series 2 Reel: ink gradient, faint blueprint grid, slow drifting specks, vignette.
export const Stage: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const f = useCurrentFrame(), t = f / 30;
  const specks = Array.from({ length: 36 }, (_, i) => ({ x: rnd(i) * 1080, y0: rnd(i + 50) * 2100, s: 0.6 + rnd(i + 9) * 1.8, v: 8 + rnd(i + 20) * 22 }));
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.ink2} 0%, ${C.ink} 72%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="g" width={90} height={90} patternUnits="userSpaceOnUse"><path d="M90 0H0V90" fill="none" stroke={C.steel} strokeWidth={1} opacity={0.07} /></pattern>
        <radialGradient id="gm" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="gmask"><rect width={1080} height={1920} fill="url(#gm)" /></mask>
        <radialGradient id="gold" cx="50%" cy="18%" r="45%"><stop offset="0" stopColor={C.gold} stopOpacity={0.22 * glow} /><stop offset="1" stopColor={C.gold} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#g)" mask="url(#gmask)" />
      <rect width={1080} height={1920} fill="url(#gold)" />
      {specks.map((s, i) => <circle key={i} cx={s.x} cy={(s.y0 - t * s.v + 2100 * 10) % 2100 - 90} r={s.s} fill={C.steel} opacity={0.35} />)}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>;
};
