import React from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { FounderLP, Rig } from "./Mini3D";
import { FinnLP, AdaLP, ClaireLP } from "./FlightDeck3D";
import { OfficeWorld, OfficeLights, Shadowed } from "./FreelanceOffice3D";
const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const GOLD = "#e0bd68", BONE = "#e9edf1";
const gl = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 } as const;

export const OfficeLineup: React.FC = () => <AbsoluteFill style={{ background: "#0a0e12" }}>
  <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 2.6, 13], fov: 34 }} shadows gl={gl}>
    <OfficeLights /><Rig cam={[0, 3.6, 17.5]} look={[0, 2.5, -0.2]} fov={36} />
    <OfficeWorld />
    <Shadowed><FinnLP pos={[-4.4, 0, 1.6]} rotY={0.3} scale={1.05} /></Shadowed>
    <Shadowed><AdaLP pos={[-1.5, 0, 1.6]} rotY={0.12} scan={0.5} dish={0.8} /></Shadowed>
    <Shadowed><ClaireLP pos={[1.5, 0, 1.6]} rotY={-0.12} paddle="maybe" raise={0.9} /></Shadowed>
    <Shadowed><FounderLP pos={[4.5, 0, 1.6]} rotY={-0.3} hood="#1c2733" mouth="smile" /></Shadowed>
  </ThreeCanvas>
  {[["FINN", "THE BIDDER", 330], ["ADA", "THE ALGORITHM", 660], ["CLAIRE", "THE CLIENT", 990], ["THE FREELANCER", "YOU", 1320]].map(([n, s, x]) => <div key={n as string} style={{ position: "absolute", left: (x as number) - 170, width: 340, bottom: 64, textAlign: "center", fontFamily: sans }}><div style={{ fontWeight: 700, fontSize: 30, letterSpacing: 5, color: BONE, textShadow: "0 2px 12px #000" }}>{n}</div><div style={{ fontWeight: 500, fontSize: 15, letterSpacing: 3, color: GOLD, marginTop: 6, textShadow: "0 2px 10px #000" }}>{s}</div></div>)}
  <div style={{ position: "absolute", top: 34, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 9, color: BONE, textShadow: "0 2px 12px #000" }}>GROUNDCREW</div>
  <div style={{ position: "absolute", top: 68, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 50, color: GOLD, textShadow: "0 2px 12px #000" }}>Flight Deck</div>
  <img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 28, left: 56, width: 70, height: 70, borderRadius: 16 }} />
</AbsoluteFill>;

export const OfficeSet: React.FC = () => <AbsoluteFill style={{ background: "#0a0e12" }}>
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 7, 17], fov: 40 }} shadows gl={gl}>
    <OfficeLights /><Rig cam={[0, 5.4, 15.2]} look={[0, 2.0, -0.4]} fov={42} />
    <OfficeWorld />
    <Shadowed><FinnLP pos={[-2.35, 0, 0.5]} rotY={0.5} /></Shadowed>
    <Shadowed><AdaLP pos={[2.35, 0, 0.5]} rotY={-0.5} scan={-0.4} dish={1.4} /></Shadowed>
    <Shadowed><group position={[0, 0.7, -2.2]}><mesh position={[0, 0.2, 0]}><boxGeometry args={[2.6, 0.5, 1.8]} /><meshStandardMaterial color="#3a4b5e" flatShading /></mesh><mesh position={[0, 0.7, 0]}><boxGeometry args={[2.4, 0.5, 1.6]} /><meshStandardMaterial color="#5a6f85" flatShading /></mesh><ClaireLP pos={[0, 0.95, 0]} paddle="scroll" raise={0.95} /></group></Shadowed>
    <Shadowed><FounderLP pos={[0.1, 0, 3.1]} scale={0.88} hood="#1c2733" mouth="grin" sweat /></Shadowed>
  </ThreeCanvas>
  <div style={{ position: "absolute", left: 60, right: 60, bottom: 150, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: BONE, textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>Scroll <span style={{ fontFamily: serifI, fontWeight: 400, color: GOLD, fontSize: 66 }}>past.</span></div>
</AbsoluteFill>;

// Gumroad cover scene: the three agents pushed to the right half so the left stays clear for the title.
export const GumroadScene: React.FC = () => <AbsoluteFill style={{ background: "#c4d3e3" }}>
  <ThreeCanvas width={1280} height={720} camera={{ position: [0, 2.6, 13], fov: 34 }} shadows gl={gl}>
    <OfficeLights /><Rig cam={[-2.0, 3.4, 18]} look={[-2.0, 1.9, 0]} fov={36} />
    <OfficeWorld />
    <Shadowed><FinnLP pos={[-0.4, 0, 1.6]} rotY={0.3} scale={1.35} /></Shadowed>
    <Shadowed><AdaLP pos={[2.2, 0, 1.6]} rotY={0.1} scan={0.5} dish={0.8} scale={1.35} /></Shadowed>
    <Shadowed><ClaireLP pos={[4.8, 0, 1.6]} rotY={-0.25} paddle="open" raise={0.9} scale={1.35} /></Shadowed>
  </ThreeCanvas>
</AbsoluteFill>;
