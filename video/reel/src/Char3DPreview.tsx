import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { Antheon3D, Founder3D } from "./Chars3D";

const sans = loadSans("normal", { weights: ["500", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily;
const NAVY = "#13222c", SLATE = "#203743", DEEP = "#0d171e", GOLD = "#d69a2d";

const Lights: React.FC = () => <>
  <ambientLight intensity={0.85} />
  <directionalLight position={[2.5, 4, 5]} intensity={2.4} />
  <directionalLight position={[-4, 2, -2]} intensity={1.6} color="#35c3c0" />
  <pointLight position={[3, 1, 3]} intensity={6} color="#ffd9a0" />
</>;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${SLATE} 54%, ${DEEP})` }}>
  <AbsoluteFill style={{ background: "radial-gradient(circle at 16% 16%, rgba(214,154,45,0.30), transparent 32%), radial-gradient(circle at 86% 34%, rgba(0,139,139,0.40), transparent 30%)" }} />
  {children}
</AbsoluteFill>;

export const Char3DSheet: React.FC = () => <Bg>
  <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 0.2, 9], fov: 34 }} gl={{ antialias: true }}>
    <Lights />
    {/* Antheon */}
    <Antheon3D pos={[-3.1, 0.15, 0]} scale={1.0} rotY={0.28} lid={0.45} slant={0.35} mouth="smirk" handL={0.05} handR={-0.02} />
    <Antheon3D pos={[-4.3, -1.95, 0]} scale={0.42} rotY={0.12} lid={0.5} mouth="grin" />
    <Antheon3D pos={[-3.1, -1.95, 0]} scale={0.42} rotY={-0.1} lid={0.2} red mouth="smirk" />
    <Antheon3D pos={[-1.9, -1.95, 0]} scale={0.42} lid={0} wide mouth="o" />
    {/* Founder */}
    <Founder3D pos={[2.9, 0.35, 0]} scale={1.15} rotY={-0.25} brow={1} mouth="grin" />
    <Founder3D pos={[1.5, -1.9, 0]} scale={0.5} brow={2} wide mouth="o" sweat />
    <Founder3D pos={[2.9, -1.9, 0]} scale={0.5} brow={-1} browTilt={0.3} mouth="flat" blink={0.4} />
    <Founder3D pos={[4.3, -1.9, 0]} scale={0.5} brow={1} mouth="grin" sweat />
  </ThreeCanvas>
  <div style={{ position: "absolute", left: 60, top: 40, fontFamily: mono, fontSize: 26, letterSpacing: 6, color: GOLD }}>AIOVIX · 3D CHARACTERS BUILT IN CODE · v1</div>
  <div style={{ position: "absolute", left: 80, top: 100, fontFamily: sans, fontWeight: 800, fontSize: 64, color: "#fff" }}>Antheon</div>
  <div style={{ position: "absolute", right: 120, top: 100, fontFamily: sans, fontWeight: 800, fontSize: 64, color: "#fff" }}>The Founder</div>
</Bg>;
