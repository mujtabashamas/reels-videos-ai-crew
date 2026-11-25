import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { staticFile } from "remotion";
import { FounderLP, Lighting, Rig } from "./Mini3D";
import { FinnLP, AdaLP, ClaireLP, DeckSet, DeckLighting, GlassCard, AMBER } from "./FlightDeck3D";
const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const GOLD = "#e0bd68", BONE = "#e9edf1";

// 1) lineup: all four, landscape, name plates
export const FlightLineup: React.FC = () => <AbsoluteFill style={{ background: "#0a0e12" }}>
  <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 2, 12], fov: 32 }} gl={{ antialias: true }}>
    <DeckLighting /><Rig cam={[0, 2.3, 13.5]} look={[0, 1.55, 0]} fov={32} />
    <DeckSet />
    <FinnLP pos={[-4.6, 0, 1.4]} rotY={0.25} scale={1.05} />
    <AdaLP pos={[-1.6, 0, 1.4]} rotY={0.12} scale={1.0} scan={0.5} dish={0.8} />
    <ClaireLP pos={[1.5, 0, 1.4]} rotY={-0.12} paddle="maybe" raise={0.9} />
    <FounderLP pos={[4.5, 0, 1.4]} rotY={-0.3} hood="#1c2733" mouth="smile" />
  </ThreeCanvas>
  {[["FINN", "THE BIDDER · PILOT", 258], ["ADA", "THE ALGORITHM · NAVIGATOR", 592], ["CLAIRE", "THE CLIENT · PASSENGER", 935], ["THE FREELANCER", "YOU", 1280]].map(([n, s, x]) => <div key={n as string} style={{ position: "absolute", left: (x as number) - 170, width: 340, bottom: 80, textAlign: "center", fontFamily: sans }}>
    <div style={{ fontWeight: 700, fontSize: 30, letterSpacing: 5, color: BONE }}>{n}</div><div style={{ fontWeight: 500, fontSize: 15, letterSpacing: 3, color: GOLD, marginTop: 6 }}>{s}</div></div>)}
  <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 9, color: BONE }}>GROUNDCREW</div><div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 52, color: GOLD }}>Flight Deck</div><img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 30, left: 60, width: 74, height: 74, borderRadius: 18 }} />
</AbsoluteFill>;

// 2) set shot in Reel format: the deck with everyone in place
export const FlightSet: React.FC = () => <AbsoluteFill style={{ background: "#0a0e12" }}>
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 4, 14], fov: 36 }} gl={{ antialias: true }}>
    <DeckLighting /><Rig cam={[0, 7.0, 17]} look={[0, 2.3, -0.8]} fov={40} />
    <DeckSet />
    <GlassCard pos={[0, 5.9, -5.9]} w={6.6} head="proposal-check" tag="Three readers." lines={[{ t: "THE REQUEST" }, { t: "\u201cDear Hiring Manager, I am a passionate expert\u2026\u201d", c: "#e9edf1" }, { t: "RANK  #14", c: "#6ee05a" }, { t: "Scroll past.", c: "#d4675b" }]} />
    <FinnLP pos={[-2.6, 0.3, 0.6]} rotY={0.5} sit />
    <AdaLP pos={[2.6, 0.3, 0.6]} rotY={-0.5} sit scan={-0.4} dish={1.4} />
    <ClaireLP pos={[0, 0.5, -2.1]} sit paddle="scroll" raise={0.95} />
    <FounderLP pos={[0.1, 0, 4.4]} rotY={0} scale={0.9} hood="#1c2733" mouth="grin" />
  </ThreeCanvas>
  <div style={{ position: "absolute", left: 60, right: 60, bottom: 210, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: BONE, textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>Scroll <span style={{ fontFamily: serifI, fontWeight: 400, color: GOLD, fontSize: 66 }}>past.</span></div>
</AbsoluteFill>;
