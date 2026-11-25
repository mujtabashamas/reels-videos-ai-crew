import React from "react";
import { C, mono, sans, L } from "./theme";

// Series ticks (which Reel of five) + small mono label, top-left inside the safe zone.
export const SeriesTicks: React.FC<{ index: number; total?: number; label: string; t: number }> = ({ index, total = 5, label, t }) => {
  const o = L(t, 0.2, 0.9);
  return <div style={{ position: "absolute", left: 90, top: 236, opacity: o }}>
    <div style={{ display: "flex", gap: 10 }}>
      {Array.from({ length: total }, (_, i) => <div key={i} style={{ width: 54, height: 4, borderRadius: 2, background: i === index - 1 ? C.paper : C.dim }} />)}
    </div>
    <div style={{ marginTop: 16, fontFamily: mono, fontSize: 24, letterSpacing: 5, color: C.steel }}>{String(index).padStart(2, "0")} · {label.toUpperCase()}</div>
  </div>;
};

export const SourceTag: React.FC<{ text: string; t: number; a: number; b: number }> = ({ text, t, a, b }) => {
  const o = Math.min(L(t, a, a + 0.5), 1 - L(t, b - 0.4, b));
  return <div style={{ position: "absolute", left: 90, top: 1560, fontFamily: mono, fontSize: 22, letterSpacing: 3, color: C.steel, opacity: o * 0.8 }}>{text}</div>;
};

export const EndCard: React.FC<{ t: number; a: number; title: string; sub: string }> = ({ t, a, title, sub }) => {
  const o = L(t, a, a + 0.6);
  return <div style={{ position: "absolute", inset: 0, opacity: o, background: `rgba(7,11,20,${o})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
    <div style={{ width: 14, height: 14, borderRadius: 7, background: C.gold, boxShadow: `0 0 40px 12px rgba(242,193,78,0.5)` }} />
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 56, color: C.paper, letterSpacing: 2, textAlign: "center", lineHeight: 1.15 }}>{title}</div>
    <div style={{ fontFamily: mono, fontSize: 26, letterSpacing: 6, color: C.steel }}>{sub}</div>
  </div>;
};
