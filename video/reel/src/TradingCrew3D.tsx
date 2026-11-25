import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { FounderLP, Rig } from "./Mini3D";
import { OfficeWorld, OfficeLights, Shadowed } from "./FreelanceOffice3D";

// Trading Desk Crew: six faceted robot agents in the same family as Finn / Ada / Claire, one persona each. The human is the same FounderLP as the Freelance Crew skit.
const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const GOLD = "#e0bd68", BONE = "#e9edf1";
const gl = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 } as const;
const flat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.72} metalness={0.05} {...o} />;
const basic = (c: string) => <meshBasicMaterial color={c} />;
const glow = (c: string, i = 1.4) => flat(c, { emissive: c, emissiveIntensity: i });

type BaseP = { pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; blink?: number; brow?: number; tilt?: number };
// shared robot: legs, body, arms, head with a dark visor and two eyes; accessories are passed as children (body-space for `body`, head-space for `headAcc`)
const Bot: React.FC<BaseP & { body: string; bodyH?: number; bodyW?: number; head: string; eyeW?: number; eyeH?: number; eyeCol?: string; lidTilt?: number; browRaise?: [number, number]; arm?: string; legs?: string; headAcc?: React.ReactNode; children?: React.ReactNode }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, blink = 0, brow = 0, tilt = 0, body, bodyH = 0.95, bodyW = 0.98, head, eyeW = 0.2, eyeH = 0.15, eyeCol = "#f9f2e6", lidTilt = 0.3, browRaise = [0, 0], arm, legs = "#1b2430", headAcc, children }) => {
  const sy = 1 + squash, sxz = 1 - squash * 0.5; const by = 0.42 + bodyH / 2;
  return <group position={pos} rotation={[0, rotY, tilt]} scale={scale}><group scale={[sxz, sy, sxz]}>
    {[-0.24, 0.24].map((x, i) => <mesh key={i} position={[x, 0.24, 0]}><boxGeometry args={[0.28, 0.5, 0.34]} />{flat(legs)}</mesh>)}
    {[-0.24, 0.24].map((x, i) => <mesh key={i} position={[x, 0.04, 0.08]}><boxGeometry args={[0.34, 0.12, 0.5]} />{flat("#101820")}</mesh>)}
    <mesh position={[0, by, 0]}><boxGeometry args={[bodyW, bodyH, 0.74]} />{flat(body)}</mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (bodyW / 2 + 0.14), by + 0.08, 0.04]} rotation={[0, 0, sd * 0.3]}><boxGeometry args={[0.26, 0.56, 0.26]} />{flat(arm || body)}</mesh>)}
    {children}
    <group position={[0, by + bodyH / 2 + 0.44, 0]}>
      <mesh><boxGeometry args={[1.02, 0.78, 0.76]} />{flat(head)}</mesh>
      <mesh position={[0, -0.04, 0.39]}><boxGeometry args={[0.86, 0.4, 0.05]} />{flat("#120d06", { roughness: 0.3 })}</mesh>
      {[-1, 1].map((sd, k) => <group key={sd}>
        <mesh position={[sd * 0.22, -0.04, 0.43]} scale={[1, Math.max(0.1, 1 - blink), 1]}><boxGeometry args={[eyeW, eyeH, 0.03]} />{basic(eyeCol)}</mesh>
        <mesh position={[sd * 0.22, 0.17 + browRaise[k] * 0.06 + brow * 0.03, 0.44]} rotation={[0, 0, sd * -lidTilt]}><boxGeometry args={[0.3, 0.07, 0.04]} />{basic("#1b0f08")}</mesh></group>)}
      {headAcc}
    </group>
  </group></group>;
};

// ---- SCOUT: over-excited cartographer (explorer hat, rolled map, pen) ----
export const ScoutLP: React.FC<BaseP> = (p) => <Bot {...p} body="#c99a5b" head="#e8d9b8" eyeW={0.24} eyeH={0.22} lidTilt={-0.15} browRaise={[2, 2]} arm="#a87a3f"
  headAcc={<><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.7, 0.7, 0.05, 10]} />{flat("#a87a3f")}</mesh><mesh position={[0, 0.58, 0]}><cylinderGeometry args={[0.38, 0.44, 0.34, 10]} />{flat("#b58b4a")}</mesh><mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.45, 0.45, 0.08, 10]} />{flat("#5a3b22")}</mesh></>}>
  <mesh position={[-0.62, 1.0, 0.36]} rotation={[0, 0, Math.PI / 2 - 0.3]}><cylinderGeometry args={[0.13, 0.13, 0.9, 8]} />{flat("#f3ead2")}</mesh>
  <mesh position={[-0.62, 1.0, 0.36]} rotation={[0, 0, Math.PI / 2 - 0.3]}><cylinderGeometry args={[0.135, 0.135, 0.06, 8]} />{flat("#b0402e")}</mesh>
  <mesh position={[0.1, 1.02, 0.4]}><boxGeometry args={[0.5, 0.3, 0.04]} />{flat("#f3ead2")}</mesh><mesh position={[0.1, 1.02, 0.43]}><boxGeometry args={[0.36, 0.03, 0.01]} />{basic("#b0402e")}</mesh>
</Bot>;

// ---- SENTINEL: jumpy night watchman (siren light, badge, lantern) ----
export const SentinelLP: React.FC<BaseP & { siren?: number }> = ({ siren = 1, ...p }) => <Bot {...p} body="#2f4a74" head="#c9d3e0" eyeW={0.2} eyeH={0.24} lidTilt={-0.05} browRaise={[3, 3]} arm="#243a5c"
  headAcc={<><mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.3, 0.36, 0.1, 8]} />{flat("#101820")}</mesh><mesh position={[0, 0.57, 0]}><sphereGeometry args={[0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />{glow("#ffb020", 0.6 + 1.6 * siren)}</mesh></>}>
  <mesh position={[0.28, 1.12, 0.38]} rotation={[0, 0, 0.2]}><cylinderGeometry args={[0.13, 0.13, 0.04, 5]} />{flat(GOLD, { metalness: 0.5 })}</mesh>
  <mesh position={[0.74, 0.78, 0.3]}><boxGeometry args={[0.3, 0.38, 0.26]} />{flat("#101820")}</mesh><mesh position={[0.74, 0.78, 0.3]}><boxGeometry args={[0.2, 0.28, 0.27]} />{glow("#ffc24a", 1.1)}</mesh>
</Bot>;

// ---- MARSHAL: stern referee (stripes, flat cap, whistle, red card) ----
export const MarshalLP: React.FC<BaseP & { card?: number }> = ({ card = 0, ...p }) => <Bot {...p} body="#f1f1ee" head="#d8dde3" eyeW={0.2} eyeH={0.1} lidTilt={0.5} browRaise={[0, 0]} arm="#1d1d20"
  headAcc={<><mesh position={[0, 0.44, 0]}><cylinderGeometry args={[0.52, 0.52, 0.14, 10]} />{flat("#16161a")}</mesh><mesh position={[0, 0.34, 0.5]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.8, 0.04, 0.3]} />{flat("#16161a")}</mesh></>}>
  {[0.58, 0.9, 1.22].map((y, i) => <mesh key={i} position={[0, y, 0]}><boxGeometry args={[1.0, 0.14, 0.76]} />{flat("#16161a")}</mesh>)}
  <mesh position={[0.1, 1.0, 0.4]}><cylinderGeometry args={[0.1, 0.1, 0.1, 8]} />{flat(GOLD, { metalness: 0.6 })}</mesh><mesh position={[0.18, 1.0, 0.4]}><boxGeometry args={[0.16, 0.08, 0.1]} />{flat(GOLD, { metalness: 0.6 })}</mesh>
  <group position={[0.84 - card * 0.1, 1.12 + card * 0.75, 0.3 + card * 0.2]} rotation={[0, 0, -0.2 * (1 - card)]} scale={1 + card * 1.6}><mesh><boxGeometry args={[0.24, 0.34, 0.03]} />{flat("#d4332b", { emissive: "#d4332b", emissiveIntensity: card * 0.5 })}</mesh></group>
</Bot>;

// ---- WARDEN: suspicious inspector (trench coat, fedora, monocle, magnifier, SKIP stamp) ----
export const WardenLP: React.FC<BaseP> = (p) => <Bot {...p} body="#6e5c44" bodyH={1.15} head="#d9cdb6" eyeW={0.2} eyeH={0.07} lidTilt={0.35} browRaise={[4, -1]} arm="#58472f"
  headAcc={<><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.72, 0.72, 0.05, 10]} />{flat("#2b2b30")}</mesh><mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.38, 0.46, 0.3, 10]} />{flat("#2b2b30")}</mesh><mesh position={[0, 0.44, 0]}><cylinderGeometry args={[0.47, 0.47, 0.07, 10]} />{flat("#8a2a24")}</mesh>
    <mesh position={[0.22, -0.04, 0.46]} rotation={[0, 0, 0]}><torusGeometry args={[0.17, 0.02, 5, 10]} />{flat(GOLD, { metalness: 0.6 })}</mesh></>}>
  <mesh position={[-0.2, 1.0, 0.37]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.16, 0.8, 0.04]} />{flat("#3f3322")}</mesh><mesh position={[0.2, 1.0, 0.37]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.16, 0.8, 0.04]} />{flat("#3f3322")}</mesh>
  <mesh position={[0, 0.74, 0.38]}><boxGeometry args={[1.0, 0.08, 0.04]} />{flat("#2b2b30")}</mesh>
  <group position={[0.86, 1.0, 0.4]} rotation={[0, 0, 0.5]}><mesh position={[0, -0.25, 0]}><boxGeometry args={[0.05, 0.5, 0.05]} />{flat("#3f3322")}</mesh><mesh position={[0, 0.1, 0]}><torusGeometry args={[0.2, 0.035, 5, 12]} />{flat(GOLD, { metalness: 0.6 })}</mesh><mesh position={[0, 0.1, -0.01]}><circleGeometry args={[0.18, 12]} /><meshBasicMaterial color="#bfe9ff" transparent opacity={0.45} /></mesh></group>
  <mesh position={[-0.86, 0.82, 0.3]}><boxGeometry args={[0.3, 0.2, 0.3]} />{flat("#b0272b")}</mesh>
</Bot>;

// ---- MENTOR: gentle therapist (green cardigan, round glasses, notebook) ----
export const MentorLP: React.FC<BaseP> = (p) => <Bot {...p} body="#7fb08a" head="#eee6d2" eyeW={0.18} eyeH={0.12} lidTilt={-0.35} browRaise={[1, 1]} arm="#6a9a75"
  headAcc={<>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.22, -0.04, 0.46]}><torusGeometry args={[0.15, 0.018, 5, 12]} />{flat("#8a6a3a")}</mesh>)}<mesh position={[0, -0.03, 0.46]}><boxGeometry args={[0.12, 0.02, 0.02]} />{flat("#8a6a3a")}</mesh></>}>
  {[0.7, 0.95, 1.2].map((y, i) => <mesh key={i} position={[0, y, 0.38]}><cylinderGeometry args={[0.05, 0.05, 0.03, 6]} />{flat("#f3ead2")}</mesh>)}
  <mesh position={[0, 0.95, 0.37]}><boxGeometry args={[0.04, 0.8, 0.03]} />{flat("#5d8a68")}</mesh>
  <group position={[-0.62, 0.92, 0.46]} rotation={[-0.2, 0.3, 0.1]}><mesh><boxGeometry args={[0.4, 0.5, 0.06]} />{flat("#f3ead2")}</mesh><mesh position={[-0.2, 0, 0]}><boxGeometry args={[0.05, 0.5, 0.08]} />{flat("#8a4b32")}</mesh>{[0.12, 0.02, -0.08, -0.18].map((y, i) => <mesh key={i} position={[0.02, y, 0.04]}><boxGeometry args={[0.24, 0.02, 0.01]} />{basic("#7a7468")}</mesh>)}</group>
</Bot>;

// ---- QUANT: deadpan nerd (graph-paper shirt, thick glasses, bow tie, n = 7) ----
const gridTex = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#b9cbe6"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(40,70,120,.45)"; g.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } g.fillStyle = "#0b1a2a"; g.fillRect(64, 70, 128, 78); g.fillStyle = "#6ee05a"; g.font = "bold 44px 'Courier New', monospace"; g.fillText("n=7", 78, 124); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const QuantLP: React.FC<BaseP> = (p) => { const tex = useMemo(gridTex, []); return <Bot {...p} body="#9db4d6" head="#dfe6f0" eyeW={0.16} eyeH={0.14} lidTilt={0.05} browRaise={[0, 0]} arm="#7f9ac2"
  headAcc={<>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.22, -0.04, 0.46]}><boxGeometry args={[0.3, 0.26, 0.03]} />{flat("#16161a")}</mesh>)}{[-1, 1].map((sd) => <mesh key={"l" + sd} position={[sd * 0.22, -0.04, 0.475]}><boxGeometry args={[0.24, 0.2, 0.01]} /><meshBasicMaterial color="#bfe9ff" transparent opacity={0.4} /></mesh>)}<mesh position={[0, -0.04, 0.46]}><boxGeometry args={[0.14, 0.03, 0.03]} />{flat("#16161a")}</mesh></>}>
  <mesh position={[0, 0.95, 0.375]}><planeGeometry args={[0.84, 0.84]} /><meshBasicMaterial map={tex} /></mesh>
  <mesh position={[0, 1.38, 0.4]}><boxGeometry args={[0.1, 0.1, 0.08]} />{flat("#b0272b")}</mesh>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.12, 1.38, 0.4]} rotation={[0, 0, sd * Math.PI / 2]}><coneGeometry args={[0.1, 0.18, 4]} />{flat("#b0272b")}</mesh>)}
  <mesh position={[-0.34, 1.12, 0.4]}><boxGeometry args={[0.22, 0.2, 0.04]} />{flat("#f3ead2")}</mesh>{[-0.38, -0.32, -0.26].map((x, i) => <mesh key={i} position={[x, 1.26, 0.4]}><boxGeometry args={[0.03, 0.14, 0.03]} />{flat(["#b0272b", "#2f4a74", "#2d6a4f"][i])}</mesh>)}
</Bot>; };

// ---- trading screens (generic candles, risk state, journal): no platform logo ----
export const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
export const shell = (title: string, tag: string) => { const W = 1536, H = 1152, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; g.fillStyle = "#0d1218"; rr(g, 6, 6, W - 12, H - 12, 44); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 4; rr(g, 6, 6, W - 12, H - 12, 44); g.stroke(); g.fillStyle = "#4fb58e"; g.beginPath(); g.arc(70, 78, 14, 0, 7); g.fill(); g.fillStyle = BONE; g.font = "600 46px Inter, Arial, sans-serif"; g.fillText(title, 102, 94); g.font = "600 30px Inter, Arial, sans-serif"; const w2 = g.measureText(tag).width + 56; g.strokeStyle = "rgba(224,189,104,0.75)"; g.lineWidth = 3; rr(g, W - w2 - 50, 46, w2, 64, 32); g.stroke(); g.fillStyle = GOLD; g.fillText(tag, W - w2 - 22, 90); g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(50, 140, W - 100, 3); return { c, g, W, H }; };
export const fin = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const candlesTex = () => { const { c, g } = shell("gold · M15", "Scout's lines"); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); let p = 620; for (let i = 0; i < 44; i++) { const o = p, cl = p + (r() - 0.52) * 60, hi = Math.max(o, cl) + r() * 28, lo = Math.min(o, cl) - r() * 28; const up = cl >= o; g.strokeStyle = g.fillStyle = up ? "#4fb58e" : "#d4675b"; const x = 90 + i * 31; g.beginPath(); g.moveTo(x, 200 + (900 - hi) * 0.62); g.lineTo(x, 200 + (900 - lo) * 0.62); g.lineWidth = 3; g.stroke(); g.fillRect(x - 9, 200 + (900 - Math.max(o, cl)) * 0.62, 18, Math.max(6, Math.abs(cl - o) * 0.62)); p = cl; }
  [[330, "#e0bd68"], [520, "#6ee05a"], [700, "#c3ccd6"]].forEach(([y, col]) => { g.strokeStyle = col as string; g.setLineDash([16, 12]); g.lineWidth = 4; g.beginPath(); g.moveTo(60, y as number); g.lineTo(1470, y as number); g.stroke(); }); g.setLineDash([]); return fin(c); };
const riskTex = () => { const { c, g, W } = shell("day status", "Marshal"); g.fillStyle = "rgba(212,103,91,0.18)"; rr(g, 70, 200, W - 140, 330, 40); g.fill(); g.strokeStyle = "#d4675b"; g.lineWidth = 6; rr(g, 70, 200, W - 140, 330, 40); g.stroke(); g.fillStyle = "#d4675b"; g.font = "800 220px Inter, Arial, sans-serif"; g.fillText("STOP", 130, 440);
  [["Losses in a row", "2"], ["Day limit used", "70%"], ["Cool-down", "60 min"]].forEach(([k, v], i) => { const y = 600 + i * 150; g.fillStyle = "#121a22"; rr(g, 70, y, W - 140, 120, 28); g.fill(); g.fillStyle = "#a3aebb"; g.font = "500 44px Inter, Arial, sans-serif"; g.fillText(k, 110, y + 76); g.fillStyle = BONE; g.font = "800 56px Inter, Arial, sans-serif"; const w = g.measureText(v).width; g.fillText(v, W - 110 - w, y + 80); }); return fin(c); };
const journalTex = () => { const { c, g, W } = shell("journal", "Mentor"); [["Mon", "Skipped a setup. Waited for the close."], ["Tue", "Moved a stop. Noted, kindly."], ["Wed", "Third trade, to make it back."], ["Wed", "One trade not taken."]].forEach(([d, t], i) => { const y = 200 + i * 200; g.fillStyle = "#121a22"; rr(g, 60, y, W - 120, 170, 30); g.fill(); g.fillStyle = GOLD; g.font = "700 40px Inter, Arial, sans-serif"; g.fillText(d, 100, y + 70); g.fillStyle = "#c3ccd6"; g.font = "500 40px Inter, Arial, sans-serif"; g.fillText(t, 100, y + 130); }); return fin(c); };
export const TradingWorld: React.FC = () => { const L = useMemo(candlesTex, []), C = useMemo(riskTex, []), R = useMemo(journalTex, []); return <OfficeWorld texL={L} texC={C} texR={R} />; };

const CREW: [string, string, string][] = [["SCOUT", "chart lines", "#d9a066"], ["SENTINEL", "alerts", "#ffb020"], ["MARSHAL", "day risk", "#e9edf1"], ["WARDEN", "red-teams the trade", "#c9a46a"], ["MENTOR", "journal", "#7fb08a"], ["QUANT", "measures claims", "#9db4d6"], ["YOU", "the trader", "#e0bd68"]];
export const TradingLineup: React.FC = () => <AbsoluteFill style={{ background: "#0a0e12" }}>
  <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 2.6, 13], fov: 34 }} shadows gl={gl}>
    <OfficeLights /><Rig cam={[0, 3.4, 21]} look={[0, 2.2, 0]} fov={36} />
    <TradingWorld />
    <Shadowed><ScoutLP pos={[-8, 0, 1.6]} rotY={0.28} scale={1.15} /></Shadowed>
    <Shadowed><SentinelLP pos={[-5.33, 0, 1.6]} rotY={0.2} scale={1.15} /></Shadowed>
    <Shadowed><MarshalLP pos={[-2.67, 0, 1.6]} rotY={0.1} scale={1.15} /></Shadowed>
    <Shadowed><WardenLP pos={[0, 0, 1.6]} rotY={-0.05} scale={1.15} /></Shadowed>
    <Shadowed><MentorLP pos={[2.67, 0, 1.6]} rotY={-0.15} scale={1.15} /></Shadowed>
    <Shadowed><QuantLP pos={[5.33, 0, 1.6]} rotY={-0.22} scale={1.15} /></Shadowed>
    <Shadowed><FounderLP pos={[8, 0, 1.6]} rotY={-0.3} scale={1.08} hood="#1c2733" mouth="smile" /></Shadowed>
  </ThreeCanvas>
  {CREW.map(([n, s, col], i) => <div key={n} style={{ position: "absolute", left: 960 + (-8 + i * 2.667) * 85.6 - 110, width: 220, bottom: 34, textAlign: "center", fontFamily: sans, background: "rgba(10,14,18,0.78)", borderRadius: 18, padding: "10px 6px 12px" }}><div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 4, color: BONE, textShadow: "0 2px 10px #000" }}>{n}</div><div style={{ fontWeight: 600, fontSize: 21, color: col, textShadow: "0 2px 10px #000", marginTop: 2 }}>{s}</div></div>)}
  <div style={{ position: "absolute", top: 30, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 9, color: BONE, textShadow: "0 2px 12px #000" }}>GROUNDCREW</div>
  <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 52, color: GOLD, textShadow: "0 2px 12px #000" }}>Trading Desk Crew</div>
  <img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 28, left: 56, width: 70, height: 70, borderRadius: 16 }} />
</AbsoluteFill>;
