import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig } from "./Mini3D";
import { OfficeWorld, OfficeLights, Shadowed } from "./FreelanceOffice3D";
import { ScoutLP, SentinelLP, MarshalLP, WardenLP, MentorLP, QuantLP, rr, shell } from "./TradingCrew3D";

// Cover scene for the Trading Crew product page / Gumroad: six robots, each carrying its job (ruler, bell, stop sign, Take/Maybe/Skip clipboard, notebook, bar chart). No order panel, no buy or sell buttons.
const GOLD = "#e0bd68", BONE = "#e9edf1", CORAL = "#d4675b", MINT = "#4fb58e", GRN = "#6ee05a";
const gl = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 } as const;
const flat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.72} metalness={0.05} {...o} />;
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mk = (w: number, h: number, draw: (g: CanvasRenderingContext2D, c: HTMLCanvasElement) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, c); return tex(c); };

type G = { pos: [number, number, number]; rotY?: number; scale?: number };
const Local: React.FC<G & { children: React.ReactNode }> = ({ pos, rotY = 0, scale = 1, children }) => <group position={pos} rotation={[0, rotY, 0]} scale={scale}>{children}</group>;
export const ScoutProp: React.FC<G> = (g) => <Local {...g}><group position={[0.02, 0.6, 0.52]} rotation={[0, 0, 0.12]}><mesh><boxGeometry args={[1.25, 0.17, 0.04]} />{flat("#e8c36a")}</mesh>{Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.58 + i * 0.097, 0.055, 0.025]}><boxGeometry args={[0.012, i % 4 === 0 ? 0.07 : 0.04, 0.01]} /><meshBasicMaterial color="#6a4a1e" /></mesh>)}</group></Local>;
export const SentinelProp: React.FC<G> = (g) => <Local {...g}><group position={[-0.78, 0.74, 0.34]}><mesh position={[0, 0.14, 0]}><coneGeometry args={[0.24, 0.34, 10, 1, true]} />{flat(GOLD, { metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide })}</mesh><mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.07, 8, 6]} />{flat(GOLD, { metalness: 0.6 })}</mesh><mesh position={[0, -0.05, 0]}><sphereGeometry args={[0.07, 8, 6]} />{flat("#8a6a1e", { metalness: 0.5 })}</mesh></group></Local>;
export const MarshalProp: React.FC<G> = (g) => { const t = useMemo(() => mk(256, 256, (c) => { c.fillStyle = "#c0332b"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#fff"; c.lineWidth = 14; c.strokeRect(14, 14, 228, 228); c.fillStyle = "#fff"; c.font = "bold 78px Arial, sans-serif"; c.textAlign = "center"; c.fillText("STOP", 128, 156); }), []);
  return <Local {...g}><group position={[-0.98, 0.55, 0.5]} rotation={[0.08, 0.25, 0.08]}><mesh position={[0, -0.5, 0]}><boxGeometry args={[0.06, 0.9, 0.06]} />{flat("#6a5230")}</mesh><mesh rotation={[Math.PI / 2, Math.PI / 8, 0]}><cylinderGeometry args={[0.44, 0.44, 0.05, 8]} />{flat("#c0332b")}</mesh><mesh position={[0, 0, 0.03]}><planeGeometry args={[0.7, 0.7]} /><meshBasicMaterial map={t} /></mesh></group></Local>; };
export const WardenProp: React.FC<G> = (g) => { const t = useMemo(() => mk(256, 340, (c) => { c.fillStyle = "#f5f0e4"; c.fillRect(0, 0, 256, 340); c.font = "bold 38px Arial, sans-serif"; [["Take", "#2d8a55"], ["Maybe", "#b98a1e"], ["Skip", "#b0272b"]].forEach(([w, col], i) => { const y = 90 + i * 100; c.strokeStyle = col as string; c.lineWidth = 7; c.strokeRect(22, y - 38, 48, 48); if (i === 0) { c.beginPath(); c.moveTo(30, y - 14); c.lineTo(44, y); c.lineTo(66, y - 34); c.stroke(); } c.fillStyle = "#2b2b30"; c.fillText(w as string, 90, y); }); }), []);
  return <Local {...g}><group position={[-0.3, 0.98, 0.7]} rotation={[-0.12, 0.2, 0.06]}><mesh><boxGeometry args={[0.62, 0.8, 0.05]} />{flat("#5a3b22")}</mesh><mesh position={[0, -0.02, 0.03]}><planeGeometry args={[0.54, 0.7]} /><meshBasicMaterial map={t} /></mesh><mesh position={[0, 0.38, 0.04]}><boxGeometry args={[0.2, 0.08, 0.04]} />{flat("#c3ccd6", { metalness: 0.6 })}</mesh></group></Local>; };
export const QuantProp: React.FC<G> = (g) => { const t = useMemo(() => mk(256, 256, (c) => { c.fillStyle = "#0b1a2a"; c.fillRect(0, 0, 256, 256); [90, 150, 70, 200, 120, 170].forEach((h, i) => { c.fillStyle = i === 3 ? GRN : "#9db4d6"; c.fillRect(22 + i * 38, 236 - h, 28, h); }); c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 236); c.lineTo(242, 236); c.stroke(); }), []);
  return <Local {...g}><mesh position={[0, 0.95, 0.405]}><planeGeometry args={[0.82, 0.82]} /><meshBasicMaterial map={t} /></mesh></Local>; };

// ---- dim monitors: chart with one red and one green line, GO card + alerts with verified tick, journal table ----
const dimIt = (g: CanvasRenderingContext2D) => { g.fillStyle = "rgba(10,14,18,0.3)"; g.fillRect(0, 0, 1536, 1152); };
const chartTex = () => mk(1536, 1152, (_g, cv) => { const { c, g } = shell("gold · M15", "levels"); let s = 17; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); let p = 600; for (let i = 0; i < 44; i++) { const o = p, cl = p + (r() - 0.5) * 58, hi = Math.max(o, cl) + r() * 26, lo = Math.min(o, cl) - r() * 26; g.strokeStyle = g.fillStyle = cl >= o ? MINT : CORAL; const x = 90 + i * 31; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 330 + (900 - hi) * 0.8); g.lineTo(x, 330 + (900 - lo) * 0.8); g.stroke(); g.fillRect(x - 9, 330 + (900 - Math.max(o, cl)) * 0.8, 18, Math.max(6, Math.abs(cl - o) * 0.8)); p = cl; }
  g.lineWidth = 6; g.strokeStyle = CORAL; g.beginPath(); g.moveTo(60, 380); g.lineTo(1470, 380); g.stroke(); g.strokeStyle = MINT; g.beginPath(); g.moveTo(60, 800); g.lineTo(1470, 800); g.stroke(); dimIt(g); cv.getContext("2d")!.drawImage(c, 0, 0); });
const stateTex = () => mk(1536, 1152, (_g, cv) => { const { c, g, W } = shell("day state", "Marshal"); g.fillStyle = "rgba(110,224,90,0.16)"; rr(g, 70, 190, W - 140, 300, 40); g.fill(); g.strokeStyle = GRN; g.lineWidth = 6; rr(g, 70, 190, W - 140, 300, 40); g.stroke(); g.font = "800 230px Inter, Arial, sans-serif"; g.fillStyle = GRN; g.fillText("GO", 140, 420);
  g.fillStyle = "#121a22"; rr(g, 70, 540, W - 140, 520, 36); g.fill(); g.font = "700 44px Inter, Arial, sans-serif"; g.fillStyle = BONE; g.fillText("Alerts", 110, 610); [["Above the line", "verified"], ["Below the line", "verified"], ["Session open", "verified"]].forEach(([a, b], i) => { const y = 690 + i * 120; g.fillStyle = "#c3ccd6"; g.font = "500 40px Inter, Arial, sans-serif"; g.fillText(a, 110, y); g.fillStyle = GRN; g.font = "700 40px Inter, Arial, sans-serif"; g.fillText("✓ " + b, W - 420, y); }); dimIt(g); cv.getContext("2d")!.drawImage(c, 0, 0); });
const journalTex = () => mk(1536, 1152, (_g, cv) => { const { c, g, W } = shell("journal", "Mentor"); g.fillStyle = "#121a22"; rr(g, 60, 190, W - 120, 90, 24); g.fill(); g.font = "700 36px Inter, Arial, sans-serif"; g.fillStyle = GOLD; ["Day", "Trade", "Note"].forEach((h, i) => g.fillText(h, 100 + [0, 260, 620][i], 248));
  [["Mon", "skipped", "waited for the close"], ["Tue", "taken", "stop held"], ["Wed", "skipped", "over the day limit"], ["Thu", "taken", "sample logged"], ["Fri", "review", "weekly report"]].forEach((row, i) => { const y = 310 + i * 130; g.fillStyle = i % 2 ? "#10161d" : "#141c24"; rr(g, 60, y, W - 120, 110, 22); g.fill(); row.forEach((t, k) => { g.fillStyle = "#c3ccd6"; g.font = "500 38px Inter, Arial, sans-serif"; g.fillText(t, 100 + [0, 260, 620][k], y + 70); }); }); dimIt(g); cv.getContext("2d")!.drawImage(c, 0, 0); });
const CoverWorld: React.FC = () => { const a = useMemo(chartTex, []), b = useMemo(stateTex, []), cc = useMemo(journalTex, []); return <OfficeWorld texL={a} texC={b} texR={cc} />; };

const S = 1.1; const rowB = (x: number): [number, number, number] => [x, 1.45, -2.4]; const rowF = (x: number): [number, number, number] => [x, 0, 1.2];
export const TradingCover: React.FC = () => <AbsoluteFill style={{ background: "#c4d3e3" }}>
  <ThreeCanvas width={1280} height={720} camera={{ position: [0, 4, 14], fov: 36 }} shadows gl={gl}>
    <OfficeLights /><Rig cam={[0, 4.9, 13.9]} look={[0, 2.5, 0]} fov={36} />
    <CoverWorld />
    <mesh position={[2.8, 0.725, -2.4]} castShadow receiveShadow><boxGeometry args={[10, 1.45, 3.2]} /><meshStandardMaterial color="#8da0b6" flatShading roughness={0.8} /></mesh>
    <Shadowed><ScoutLP pos={rowB(-0.2)} rotY={0.25} scale={S} /></Shadowed><ScoutProp pos={rowB(-0.2)} rotY={0.25} scale={S} />
    <Shadowed><MarshalLP pos={rowB(2.8)} rotY={0.0} scale={S} /></Shadowed><MarshalProp pos={rowB(2.8)} rotY={0.0} scale={S} />
    <Shadowed><WardenLP pos={rowB(5.8)} rotY={-0.2} scale={S} /></Shadowed><WardenProp pos={rowB(5.8)} rotY={-0.2} scale={S} />
    <Shadowed><SentinelLP pos={rowF(-0.2)} rotY={0.25} scale={S} siren={0.9} /></Shadowed><SentinelProp pos={rowF(-0.2)} rotY={0.25} scale={S} />
    <Shadowed><MentorLP pos={rowF(2.8)} rotY={0.0} scale={S} /></Shadowed>
    <Shadowed><QuantLP pos={rowF(5.8)} rotY={-0.2} scale={S} /></Shadowed><QuantProp pos={rowF(5.8)} rotY={-0.2} scale={S} />
  </ThreeCanvas>
</AbsoluteFill>;
