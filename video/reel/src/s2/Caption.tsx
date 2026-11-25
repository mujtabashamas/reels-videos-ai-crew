import React from "react";
import { C, P, sans, serifI } from "./theme";

// Word-timed statement. "*text*" marks the emphasised words (italic serif, bright). Gold is NEVER used here:
// gold belongs to the Necessary only. Left-aligned block in the lower third, inside the safe zone.
export const Caption: React.FC<{ text: string; t: number; at: number; size?: number; times?: number[]; top?: number }> = ({ text, t, at, size = 84, times, top = 1250 }) => {
  const tokens: { w: string; e: boolean }[] = [];
  text.split("*").forEach((seg, i) => seg.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, e: i % 2 === 1 })));
  return <div style={{ position: "absolute", left: 90, width: 900, top, display: "flex", flexWrap: "wrap", columnGap: size * 0.26, rowGap: size * 0.04, fontSize: size, lineHeight: 1.08 }}>
    {tokens.map((k, i) => {
      const st = times ? times[i] : at + i * 0.13, p = P(t, st, st + 0.55);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 34}px)`, filter: `blur(${(1 - p) * 10}px)`,
        fontFamily: k.e ? serifI : sans, fontWeight: k.e ? 400 : 700, fontStyle: k.e ? "italic" : "normal", fontSize: k.e ? size * 1.14 : size, color: k.e ? "#ffffff" : C.paper, letterSpacing: k.e ? 0 : -1 }}>{k.w}</span>;
    })}
  </div>;
};
