import React, { useMemo } from "react";
import * as THREE from "three";

// Flight Deck crew: Finn (pilot), Ada (navigator), Claire (passenger) + the deck set. Low-poly, flat-shaded, same family as Mini3D.
export const ORANGE = "#3a4b5e", ORANGE_L = "#b9c4cf", ORANGE_D = "#2b3947", RADAR = "#c3ccd6", RADAR_D = "#7b8a99", RADAR_L = "#e9edf1", GOLDC = "#e0bd68", GOLDC_L = "#f0d896", CREAM = "#f1d9bd", NAVY = "#0a0e12", NAVY_L = "#1c2733", AMBER = "#e0bd68", UWGREEN = "#14a800", UWGLOW = "#6ee05a", BONE = "#e9edf1", CORAL = "#d4675b", MINT = "#4fb58e";
const flat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.75} metalness={0.05} {...o} />;
const basic = (c: string) => <meshBasicMaterial color={c} />;

// ---------------- FINN, the Bidder (pilot) ----------------
export const FinnLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; hop?: number; blink?: number; brow?: number; tilt?: number; clip?: number; armR?: number; sit?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, hop = 0, blink = 0, brow = 0, tilt = 0, clip = 0.25, armR = 0, sit = false }) => {
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={[pos[0], pos[1] + hop, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.28 : 0, 0]}>
      {[-0.3, 0.3].map((x, i) => <mesh key={i} position={[x, 0.26, 0]}><boxGeometry args={[0.36, 0.52, 0.4]} />{flat(NAVY_L)}</mesh>)}
      {[-0.3, 0.3].map((x, i) => <mesh key={i} position={[x, 0.05, 0.1]}><boxGeometry args={[0.4, 0.14, 0.56]} />{flat("#1b1b1f")}</mesh>)}
      {/* torso */}
      <mesh position={[0, 0.98, 0]}><boxGeometry args={[1.24, 0.95, 0.9]} />{flat(ORANGE)}</mesh>
      <mesh position={[0, 0.58, 0]}><boxGeometry args={[1.28, 0.1, 0.94]} />{flat(NAVY_L)}</mesh>
      <mesh position={[0, 0.62, 0.46]}><boxGeometry args={[0.3, 0.1, 0.04]} />{flat(BONE, { metalness: 0.4, roughness: 0.45 })}</mesh>
      {/* epaulettes: three gold bars each */}
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.5, 1.5, 0]}>{[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.0 + k * 0.0, -0.18 + k * 0.18]}><boxGeometry args={[0.34, 0.05, 0.1]} />{flat(BONE, { metalness: 0.4, roughness: 0.45 })}</mesh>)}</group>)}
      {/* arms: left holds clipboard, right gestures */}
      <mesh position={[-0.66, 1.02, 0.3]} rotation={[-1.0, 0, 0.25]}><boxGeometry args={[0.26, 0.56, 0.24]} />{flat(ORANGE_D)}</mesh><mesh position={[-0.5, 1.1 + clip * 0.2, 0.62]}><boxGeometry args={[0.2, 0.2, 0.2]} />{flat(ORANGE_L)}</mesh>
      <mesh position={[0.78, 1.0 + armR * 0.3, 0.05]} rotation={[0, 0, -0.35 - armR]}><boxGeometry args={[0.28, 0.5, 0.26]} />{flat(ORANGE_D)}</mesh>
      {/* clipboard */}
      <group position={[-0.28, 1.2 + clip * 0.2, 0.66]} rotation={[-0.15, 0.2, 0.06]} scale={1.25}>
        <mesh><boxGeometry args={[0.5, 0.66, 0.04]} />{flat("#5a3b22")}</mesh>
        <mesh position={[0, -0.02, 0.025]}><boxGeometry args={[0.42, 0.54, 0.01]} />{flat("#f5f0e4")}</mesh>
        {[0.16, 0.06, -0.04, -0.14, -0.24].map((y, i) => <mesh key={i} position={[-0.03 + (i % 2) * 0.02, y, 0.035]}><boxGeometry args={[0.28 - (i % 3) * 0.04, 0.025, 0.005]} />{basic("#7a7468")}</mesh>)}
        <mesh position={[0, 0.3, 0.03]}><boxGeometry args={[0.16, 0.08, 0.04]} />{flat(BONE, { metalness: 0.6, roughness: 0.35 })}</mesh>
      </group>
      {/* head */}
      <group position={[0, 1.98, 0]} rotation={[0, 0, tilt]}>
        <mesh><boxGeometry args={[1.0, 0.78, 0.86]} />{flat(ORANGE_L)}</mesh>
        <mesh position={[0, -0.04, 0.44]}><boxGeometry args={[0.84, 0.36, 0.05]} />{flat("#120a06", { roughness: 0.3 })}</mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.21, -0.04, 0.48]} scale={[1, Math.max(0.1, 1 - blink), 1]}><boxGeometry args={[0.2, 0.15, 0.03]} />{basic("#f9f2e6")}</mesh>)}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.21, 0.17 + brow * 0.03, 0.5]} rotation={[0, 0, sd * -0.32]}><boxGeometry args={[0.3, 0.08, 0.04]} />{basic("#1b0f08")}</mesh>)}
        {/* cap + goggles pushed up */}
        <mesh position={[0, 0.34, -0.02]}><sphereGeometry args={[0.56, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />{flat(NAVY_L)}</mesh>
        <mesh position={[0, 0.36, 0.5]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.9, 0.05, 0.34]} />{flat(NAVY)}</mesh>
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.22, 0.52, 0.5]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.15, 0.15, 0.08, 8]} />{flat(BONE, { metalness: 0.6, roughness: 0.35 })}</mesh><mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.02, 8]} />{flat("#bfe9ff", { emissive: "#7fd4ee", emissiveIntensity: 0.4 })}</mesh></group>)}
        <mesh position={[0, 0.52, 0.5]}><boxGeometry args={[0.2, 0.06, 0.07]} />{flat(BONE)}</mesh>
      </group>
    </group>
  </group>;
};

// ---------------- ADA, the Algorithm (navigator) ----------------
const screenTex = (lines: string[], col = "#6ee05a") => { const c = document.createElement("canvas"); c.width = 256; c.height = 192; const g = c.getContext("2d")!; g.fillStyle = "#04141a"; g.fillRect(0, 0, 256, 192); g.fillStyle = col; g.font = "bold 24px 'Courier New', monospace"; lines.forEach((l, i) => g.fillText(l, 14, 38 + i * 38)); g.strokeStyle = col; g.globalAlpha = 0.4; g.strokeRect(4, 4, 248, 184); return new THREE.CanvasTexture(c); };
export const AdaLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; scan?: number; dish?: number; blink?: number; lines?: string[]; sit?: boolean; armR?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, scan = 0, dish = 0, blink = 0, lines = ["RANK  #14", "REQ 1/2", "READING..."], sit = false, armR = 0 }) => {
  const tex = useMemo(() => screenTex(lines), [lines.join("|")]);
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.26 : 0, 0]}>
      {[-0.25, 0.25].map((x, i) => <mesh key={i} position={[x, 0.3, 0]}><boxGeometry args={[0.22, 0.6, 0.3]} />{flat(RADAR_D)}</mesh>)}
      {[-0.25, 0.25].map((x, i) => <mesh key={i} position={[x, 0.05, 0.08]}><boxGeometry args={[0.3, 0.12, 0.46]} />{flat("#101820")}</mesh>)}
      <mesh position={[0, 0.98, 0]}><boxGeometry args={[0.98, 0.8, 0.74]} />{flat(RADAR)}</mesh>
      {/* chest readout */}
      <mesh position={[0, 0.98, 0.375]}><planeGeometry args={[0.66, 0.5]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 0.58, 0]}><boxGeometry args={[1.0, 0.08, 0.76]} />{flat(UWGREEN, { emissive: UWGREEN, emissiveIntensity: 0.35 })}</mesh>
      {/* arms: thin rods */}
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.62, 1.2, 0]} rotation={[0, 0, sd * (0.12 + (sd > 0 ? armR : 0))]}><mesh position={[0, -0.34, 0]}><boxGeometry args={[0.1, 0.7, 0.1]} />{flat(RADAR_D)}</mesh><mesh position={[0, -0.72, 0]}><boxGeometry args={[0.2, 0.14, 0.16]} />{flat(NAVY_L)}</mesh></group>)}
      {/* head block with scanner slit */}
      <mesh position={[0, 1.7, 0]}><boxGeometry args={[0.96, 0.62, 0.7]} />{flat(RADAR_L)}</mesh>
      <mesh position={[0, 1.7, 0.36]}><boxGeometry args={[0.8, 0.28, 0.04]} />{flat("#05141a", { roughness: 0.3 })}</mesh>
      <mesh position={[scan * 0.28, 1.7, 0.4]} scale={[1, Math.max(0.12, 1 - blink), 1]}><boxGeometry args={[0.3, 0.06, 0.03]} />{flat("#c9ffc0", { emissive: UWGREEN, emissiveIntensity: 1.6 })}</mesh>
      {/* radar dish on top */}
      <mesh position={[0, 2.08, 0]}><boxGeometry args={[0.1, 0.18, 0.1]} />{flat(NAVY_L)}</mesh>
      <group position={[0, 2.26, 0]} rotation={[0, dish, 0]}><mesh rotation={[0.4, 0, 0]}><cylinderGeometry args={[0.34, 0.1, 0.1, 10]} />{flat(BONE, { metalness: 0.4, roughness: 0.45 })}</mesh><mesh position={[0, 0.08, 0.2]}><boxGeometry args={[0.05, 0.05, 0.3]} />{flat(UWGREEN, { emissive: UWGREEN, emissiveIntensity: 0.9 })}</mesh></group>
    </group>
  </group>;
};

// ---------------- CLAIRE, the Client (passenger) ----------------
const paddleTex = (txt: string, bg: string, fg = "#10140f") => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = fg; g.font = "bold 52px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; const w = txt.split(" "); w.forEach((t, i) => g.fillText(t, 128, (w.length === 1 ? 148 : 106) + i * 62)); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 236, 236); return new THREE.CanvasTexture(c); };
export const ClaireLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; blink?: number; paddle?: "none" | "open" | "maybe" | "scroll" | "viewed"; raise?: number; shake?: number; tilt?: number; sit?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, blink = 0, paddle = "none", raise = 0, shake = 0, tilt = 0, sit = false }) => {
  const tOpen = useMemo(() => paddleTex("OPEN", "#4fb58e"), []), tMaybe = useMemo(() => paddleTex("MAYBE", "#e0bd68"), []), tScroll = useMemo(() => paddleTex("SCROLL PAST", "#d4675b", "#fff7f0"), []), tViewed = useMemo(() => paddleTex("VIEWED", "#8aa4be"), []);
  const tex = paddle === "open" ? tOpen : paddle === "maybe" ? tMaybe : paddle === "viewed" ? tViewed : tScroll;
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.22 : 0, 0]}>
      {[-0.18, 0.18].map((x, i) => <mesh key={i} position={[x, 0.32, 0]}><boxGeometry args={[0.24, 0.64, 0.3]} />{flat(NAVY_L)}</mesh>)}
      {[-0.18, 0.18].map((x, i) => <mesh key={i} position={[x, 0.05, 0.08]}><boxGeometry args={[0.28, 0.12, 0.44]} />{flat("#f3efe6")}</mesh>)}
      {/* robot body */}
      <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.92, 1.1, 0.72]} />{flat(GOLDC)}</mesh>
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.98, 0.1, 0.78]} />{flat("#8a7a4a")}</mesh>
      <mesh position={[0, 1.3, 0.37]}><boxGeometry args={[0.5, 0.34, 0.03]} />{flat("#f5f0e4")}</mesh>
      <mesh position={[0, 1.3, 0.395]}><boxGeometry args={[0.3, 0.05, 0.01]} />{basic("#7a7468")}</mesh>
      {/* left arm holds a boarding pass; right arm holds the paddle */}
      <mesh position={[-0.6, 1.2, 0.05]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.2, 0.7, 0.2]} />{flat(GOLDC_L)}</mesh>
      <group position={[0.58, 1.3 + raise * 0.5, 0.1 + raise * 0.3]} rotation={[-raise * 0.3, 0, -0.3 + raise * 0.3 + shake]}>
        <mesh position={[0, -0.28, 0]}><boxGeometry args={[0.2, 0.7, 0.2]} />{flat(GOLDC_L)}</mesh>
        {paddle !== "none" && <group position={[0.42, 0.3, 0.22]} rotation={[0.08, 0, -0.1]}>
          <mesh position={[0, -0.18, 0]}><boxGeometry args={[0.06, 0.6, 0.06]} />{flat("#6a5230")}</mesh>
          <mesh position={[0, 0.34, 0]}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
          <mesh position={[0, 0.34, -0.012]}><boxGeometry args={[0.94, 0.94, 0.02]} />{flat(NAVY_L)}</mesh>
        </group>}
      </group>
      {/* robot head: tired visor eyes, bent antenna, ear discs */}
      <group position={[0, 2.12, 0]} rotation={[0, 0, tilt]}>
        <mesh><boxGeometry args={[1.0, 0.78, 0.74]} />{flat("#e9e2cf")}</mesh>
        <mesh position={[0, -0.02, 0.38]}><boxGeometry args={[0.84, 0.4, 0.05]} />{flat("#120d06", { roughness: 0.3 })}</mesh>
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.22, -0.02, 0.42]}>
          <mesh scale={[1, Math.max(0.1, 1 - blink), 1]}><boxGeometry args={[0.2, 0.16, 0.03]} />{basic("#f9f2e6")}</mesh>
          <mesh position={[0, 0.07, 0.02]}><boxGeometry args={[0.24, 0.09, 0.03]} />{basic("#120d06")}</mesh>
        </group>)}
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.06, 0.24, 0.06]} />{flat("#8a7a4a")}</mesh>
        <mesh position={[0.1, 0.68, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.06, 0.24, 0.06]} />{flat("#8a7a4a")}</mesh>
        <mesh position={[0.2, 0.8, 0]}><icosahedronGeometry args={[0.07, 0]} />{flat(GOLDC_L, { metalness: 0.7, roughness: 0.3 })}</mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.54, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.1, 8]} />{flat(GOLDC_L, { metalness: 0.5, roughness: 0.4 })}</mesh>)}
      </group>
    </group>
  </group>;
};

// ---------------- THE FLIGHT DECK set ----------------
const windowTex = () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#070a0e"); sky.addColorStop(0.5, "#141a21"); sky.addColorStop(0.8, "#26364a"); sky.addColorStop(1, "#5a5a4a"); g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(233,237,241,${0.12 + (i % 5) * 0.08})`; g.fillRect((i * 97) % 1024, (i * 53) % 220, 2, 2); }
  for (let i = 0; i < 9; i++) { const gr = g.createRadialGradient(100 + i * 120, 300 + (i % 3) * 30, 10, 100 + i * 120, 300 + (i % 3) * 30, 190); gr.addColorStop(0, "rgba(120,140,165,0.20)"); gr.addColorStop(1, "rgba(120,140,165,0)"); g.fillStyle = gr; g.fillRect(0, 100, 1024, 400); }
  const glow = g.createLinearGradient(0, 380, 0, 440); glow.addColorStop(0, "rgba(224,189,104,0)"); glow.addColorStop(1, "rgba(224,189,104,0.35)"); g.fillStyle = glow; g.fillRect(0, 380, 1024, 60);
  g.fillStyle = "#06090d"; g.fillRect(0, 430, 1024, 82);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const k = i / 15, y = 438 + k * 64, x = 512 + (r ? 1 : -1) * (30 + k * k * 380); g.fillStyle = "#e0bd68"; g.beginPath(); g.arc(x, y, 2 + k * 4.5, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const k = i / 11; g.fillStyle = "#e9edf1"; g.beginPath(); g.arc(512, 440 + k * 60, 1.5 + k * 3.5, 0, 7); g.fill(); }
  g.fillStyle = "#06090d"; g.fillRect(140, 340, 22, 90); g.fillRect(128, 328, 46, 18); g.fillStyle = "#e0bd68"; g.fillRect(134, 334, 34, 6);
  g.fillStyle = "#06090d"; for (let i = 0; i < 9; i++) g.fillRect(700 + i * 34, 390 - (i % 3) * 16, 28, 50 + (i % 3) * 16);
  return new THREE.CanvasTexture(c); };
const consoleTex = (title: string, col: string) => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#06101a"; g.fillRect(0, 0, 512, 256); g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha = 0.9; g.strokeRect(10, 10, 492, 236); g.fillStyle = col; g.font = "bold 28px 'Courier New', monospace"; g.fillText(title, 28, 56); g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) g.fillRect(28, 90 + i * 30, 120 + ((i * 97) % 280), 8); return new THREE.CanvasTexture(c); };
const Seat: React.FC<{ pos: [number, number, number]; rotY?: number; trim: string; scale?: number }> = ({ pos, rotY = 0, trim, scale = 1 }) => <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
  <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.5, 0.5, 1.4]} />{flat(NAVY_L)}</mesh>
  <mesh position={[0, 1.15, -0.62]}><boxGeometry args={[1.5, 1.4, 0.3]} />{flat(NAVY_L)}</mesh>
  <mesh position={[0, 1.88, -0.62]}><boxGeometry args={[0.9, 0.3, 0.34]} />{flat(NAVY_L)}</mesh>
  <mesh position={[0, 0.5, 0.71]}><boxGeometry args={[1.52, 0.1, 0.06]} />{flat(trim, { emissive: trim, emissiveIntensity: 0.25 })}</mesh>
  <mesh position={[0, 0.0, 0]}><boxGeometry args={[0.5, 0.2, 0.5]} />{flat("#0a0f18")}</mesh>
</group>;
export const DeckSet: React.FC<{ t?: number }> = ({ t = 0 }) => {
  const win = useMemo(windowTex, []), c1 = useMemo(() => consoleTex("RANK", "#6ee05a"), []), c2 = useMemo(() => consoleTex("BID", "#e9edf1"), []), c3 = useMemo(() => consoleTex("PAX", "#e0bd68"), []);
  const leds = useMemo(() => { const p: number[] = []; for (let i = 0; i < 40; i++) p.push(-6 + i * 0.3, 7.2 + (i % 2) * 0.1, -3.2); return new Float32Array(p); }, []);
  return <group>
    {/* floor and edge lights */}
    <mesh position={[0, -0.15, 0]}><boxGeometry args={[18, 0.3, 11]} />{flat("#10151b")}</mesh>
    <mesh position={[0, 0.01, 3.7]}><boxGeometry args={[18, 0.03, 0.12]} />{flat(AMBER, { emissive: AMBER, emissiveIntensity: 0.55 })}</mesh>
    <mesh position={[0, 0.01, -3.2]}><boxGeometry args={[18, 0.03, 0.12]} />{flat(AMBER, { emissive: AMBER, emissiveIntensity: 0.55 })}</mesh>
    {/* the big window with the runway at dusk */}
    <mesh position={[0, 4.4, -6.2]}><planeGeometry args={[22, 11]} /><meshBasicMaterial map={win} toneMapped={false} /></mesh>
    <mesh position={[0, 4.4, -6.15]}><boxGeometry args={[22.6, 0.4, 0.1]} />{flat(NAVY)}</mesh>
    {[-9, -3, 3, 9].map((x, i) => <mesh key={i} position={[x, 4.4, -6.1]}><boxGeometry args={[0.22, 11, 0.12]} />{flat(NAVY)}</mesh>)}
    {/* overhead lights */}
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[leds, 3]} /></bufferGeometry><pointsMaterial color="#e0bd68" size={0.1} sizeAttenuation /></points>
    {/* side consoles */}
    <group position={[-6.2, 0, -2.2]} rotation={[0, 0.5, 0]}><mesh position={[0, 0.7, 0]}><boxGeometry args={[2.6, 1.4, 1.0]} />{flat(NAVY_L)}</mesh><mesh position={[0, 1.55, 0.2]} rotation={[-0.4, 0, 0]}><planeGeometry args={[2.3, 1.15]} /><meshBasicMaterial map={c2} toneMapped={false} /></mesh></group>
    <group position={[6.2, 0, -2.2]} rotation={[0, -0.5, 0]}><mesh position={[0, 0.7, 0]}><boxGeometry args={[2.6, 1.4, 1.0]} />{flat(NAVY_L)}</mesh><mesh position={[0, 1.55, 0.2]} rotation={[-0.4, 0, 0]}><planeGeometry args={[2.3, 1.15]} /><meshBasicMaterial map={c1} toneMapped={false} /></mesh></group>
    <group position={[0, 0, -4.7]}><mesh position={[0, 0.5, 0]}><boxGeometry args={[3.2, 1.0, 0.8]} />{flat(NAVY_L)}</mesh><mesh position={[0, 1.15, 0.1]} rotation={[-0.35, 0, 0]}><planeGeometry args={[2.6, 0.9]} /><meshBasicMaterial map={c3} toneMapped={false} /></mesh></group>
    {/* seats: pilot (left), navigator (right), passenger (back centre, raised) */}
    <Seat pos={[-3.3, 0, 0.3]} rotY={0.25} trim={BONE} />
    <Seat pos={[3.3, 0, 0.3]} rotY={-0.25} trim={UWGREEN} />
    <group position={[0, 0.45, -2.2]}><Seat pos={[0, 0, 0]} trim={GOLDC} scale={1.05} /></group>
    {/* boarding stripes on the floor */}
    {[-1, 0, 1].map((k) => <mesh key={k} position={[k * 1.1, 0.01, 2.6]}><boxGeometry args={[0.5, 0.02, 1.6]} />{flat("#f3efe6", { emissive: "#f3efe6", emissiveIntensity: 0.12 })}</mesh>)}
  </group>;
};
export const DeckLighting: React.FC = () => <>
  <ambientLight intensity={0.9} color="#9fb2c8" />
  <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#e9edf1" />
  <directionalLight position={[5, 4, 4]} intensity={1.0} color="#e0bd68" />
  <pointLight position={[0, 4, 3]} intensity={22} color="#dfe7f0" distance={16} /><pointLight position={[0, 1.4, -4]} intensity={9} color="#e0bd68" distance={10} />
  <fog attach="fog" args={["#0a0e12", 18, 40]} />
</>;
// a glass UI card in the Groundcrew style (dark, thin border, gold small caps, status row)
const cardTex = (head: string, tag: string, lines: { t: string; c?: string }[]) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const g = c.getContext("2d")!;
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  g.fillStyle = "#10151b"; rr(8, 8, 1008, 624, 40); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 3; rr(8, 8, 1008, 624, 40); g.stroke();
  g.fillStyle = "#4fb58e"; g.beginPath(); g.arc(70, 76, 12, 0, 7); g.fill();
  g.fillStyle = "#e9edf1"; g.font = "600 40px Inter, Arial, sans-serif"; g.fillText(head, 100, 90); g.fillStyle = "#a3aebb"; g.font = "28px Inter, Arial, sans-serif"; g.fillText("simulation", 100 + g.measureText(head).width * 0 + 330, 90);
  g.strokeStyle = "rgba(224,189,104,0.7)"; rr(700, 40, 290, 60, 30); g.stroke(); g.fillStyle = "#e0bd68"; g.font = "600 26px Inter, Arial, sans-serif"; g.fillText(tag, 724, 80);
  g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(40, 130, 944, 2);
  lines.forEach((l, i) => { g.fillStyle = l.c || "#c3ccd6"; g.font = (i === 0 ? "600 28px" : "34px") + " Inter, Arial, sans-serif"; g.fillText(l.t, 50, 200 + i * 78); });
  return new THREE.CanvasTexture(c); };
export const GlassCard: React.FC<{ pos: [number, number, number]; rot?: number; w?: number; head: string; tag: string; lines: { t: string; c?: string }[] }> = ({ pos, rot = 0, w = 7, head, tag, lines }) => {
  const tex = useMemo(() => cardTex(head, tag, lines), [head, tag, lines.map((l) => l.t).join("|")]);
  return <mesh position={pos} rotation={[0, rot, 0]}><planeGeometry args={[w, w * 0.625]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>;
};
