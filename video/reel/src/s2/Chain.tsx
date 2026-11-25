import React from "react";
import { C, mixC } from "./theme";

// One chain link seen face-on (even index) or edge-on (odd index). lit 0..1 brightens it.
export const ChainLink: React.FC<{ x: number; y: number; i: number; lit: number; op?: number }> = ({ x, y, i, lit, op = 1 }) => {
  const col = mixC(C.dim, C.paper, lit);
  const glow = lit > 0.05 ? `drop-shadow(0 0 ${6 + lit * 14}px rgba(180,210,255,${0.12 + lit * 0.45}))` : "none";
  const even = ((i % 2) + 2) % 2 === 0;
  return <g opacity={op} style={{ filter: glow }}>
    {even ? <rect x={x - 44} y={y - 70} width={88} height={140} rx={44} fill="none" stroke={col} strokeWidth={8} />
          : <rect x={x - 13} y={y - 58} width={26} height={116} rx={13} fill={col} opacity={0.9} />}
  </g>;
};

// The Necessary: the only gold object in the series.
export const Anchor: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  const pulse = 1 + 0.08 * Math.sin(t * 4);
  return <g opacity={k}>
    {[0, 1, 2].map((r) => { const rr = 36 + ((t * 40 + r * 40) % 120); return <circle key={r} cx={x} cy={y} r={rr} fill="none" stroke={C.gold} strokeWidth={2} opacity={Math.max(0, 0.5 - rr / 260)} />; })}
    <circle cx={x} cy={y} r={22 * pulse} fill={C.goldSoft} style={{ filter: "drop-shadow(0 0 22px rgba(242,193,78,0.9))" }} />
    <circle cx={x} cy={y} r={11} fill="#fff" />
  </g>;
};
