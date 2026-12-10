import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { Buyer, Candle, Defs, Face, Kevin, Shop } from "./SevenX1";

// Designed cover for episode 1. Everything that matters sits inside y 240-1680 (Instagram's 3:4 grid crop).
const font = loadFont("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const EVER = "#0B2D24", LIME = "#DCF56E", CREAM = "#F8F6F0", INK = "#14241e", RED = "#e5584a";

export const SevenX2Cover: React.FC = () => {
  const buyer: Face = { open: 0.75, blink: false, lids: 0, brow: -1, mood: "flat" };
  const kevin: Face = { open: 0, blink: false, lids: 0, brow: 1, mood: "happy" };
  const tag = (txt: string, x: number, y: number, rot: number) => <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, background: CREAM, color: EVER, fontSize: 46, borderRadius: 26, padding: "16px 28px", boxShadow: "0 18px 36px rgba(0,0,0,.4)" }}>{txt}</div>;
  return (
    <AbsoluteFill style={{ background: EVER, fontFamily: font, fontWeight: 700 }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", filter: "blur(6px) brightness(.62)" }}><Defs /><Shop t={0.5} /></svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,22,16,.92) 0%, rgba(4,22,16,.55) 34%, rgba(4,22,16,0) 55%)" }} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Defs />
        <g transform="translate(850 1130) scale(.92)"><Kevin face={kevin} t={0.2} wave={1} /></g>
        <g transform="translate(370 1120) scale(1.5) rotate(-5)"><Buyer face={buyer} /></g>
        <rect y="1590" width="1080" height="330" fill="url(#wood)" /><rect x="-20" y="1560" width="1120" height="62" rx="14" fill="url(#top)" />
        <Candle x={1010} y={1492} s={1.2} />
        <g transform="translate(670 1250) rotate(-8)"><path d="M85 85L200 215" stroke="#3b2416" strokeWidth="48" strokeLinecap="round" /><circle r="128" fill="rgba(190,230,255,.38)" stroke="#f0cb5c" strokeWidth="28" /><path d="M-78 -38Q-48 -92 12 -90" stroke="#fff" strokeWidth="14" fill="none" strokeLinecap="round" /><text y="42" textAnchor="middle" fontFamily={font} fontSize="130" fontWeight="700" fill={INK}>$?</text></g>
      </svg>
      <div style={{ position: "absolute", top: 262, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(6,25,20,.9)", border: "2px solid rgba(255,255,255,.16)", borderRadius: 60, padding: "16px 30px", fontSize: 30 }}><Img src={staticFile("7x-logo.svg")} style={{ height: 38 }} /><span style={{ color: LIME }}>Real Shop · Ep 1</span></div>
      </div>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", color: "#fff", fontSize: 168, lineHeight: 1.12, letterSpacing: -6, textShadow: "0 14px 34px rgba(0,0,0,.55)" }}>
        Where's the<br /><span style={{ display: "inline-block", background: LIME, color: EVER, borderRadius: 30, padding: "0 36px", textShadow: "none", transform: "rotate(-2deg)" }}>price?!</span>
      </div>
      {tag("under it? ✗", 70, 830, -8)}
      {tag("behind it? ✗", 690, 800, 7)}
      <div style={{ position: "absolute", top: 1540, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ background: RED, color: "#fff", fontSize: 54, borderRadius: 24, padding: "18px 40px", transform: "rotate(-2deg)", boxShadow: "0 18px 36px rgba(0,0,0,.4)" }}>Your buyers give up.</div></div>
    </AbsoluteFill>
  );
};
