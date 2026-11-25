import React, { useMemo } from "react";
import * as THREE from "three";
import { Shadowed } from "./FlightDeckHQ";

// The freelancer's office, Antheon style: tiny faceted characters on a giant desk, huge dark screens behind, night skyline with bokeh. Groundcrew palette.
const flat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.72} metalness={0.05} {...o} />;
const GOLD = "#e0bd68", BONE = "#e9edf1", SLATE = "#141a21", PANEL = "#1c2733", INK = "#0a0e12", UW = "#14a800", UWG = "#6ee05a", CORAL = "#d4675b", MINT = "#4fb58e";

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
type Row = { t: string; c?: string; s?: number; b?: boolean };
const screenTex = (title: string, tag: string, rows: Row[], accent = MINT) => { const W = 1536, H = 1152, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = "#0d1218"; rr(g, 6, 6, W - 12, H - 12, 44); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 4; rr(g, 6, 6, W - 12, H - 12, 44); g.stroke();
  g.fillStyle = accent; g.beginPath(); g.arc(70, 78, 14, 0, 7); g.fill(); g.fillStyle = BONE; g.font = "600 46px Inter, Arial, sans-serif"; g.fillText(title, 102, 94);
  if (tag) { const tw = g.measureText(tag).width; g.font = "600 30px Inter, Arial, sans-serif"; const w2 = g.measureText(tag).width + 56; g.strokeStyle = "rgba(224,189,104,0.75)"; g.lineWidth = 3; rr(g, W - w2 - 50, 46, w2, 64, 32); g.stroke(); g.fillStyle = GOLD; g.fillText(tag, W - w2 - 22, 90); void tw; }
  g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(50, 140, W - 100, 3);
  let y = 230; rows.forEach((r) => { g.fillStyle = r.c || "#c3ccd6"; g.font = `${r.b ? "700" : "500"} ${r.s || 44}px Inter, Arial, sans-serif`; g.fillText(r.t, 62, y); y += (r.s || 44) * 1.75; });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const jobsTex = () => { const W = 1536, H = 1152, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = "#0d1218"; rr(g, 6, 6, W - 12, H - 12, 44); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 4; rr(g, 6, 6, W - 12, H - 12, 44); g.stroke();
  g.fillStyle = UW; g.beginPath(); g.arc(70, 78, 14, 0, 7); g.fill(); g.fillStyle = BONE; g.font = "600 46px Inter, Arial, sans-serif"; g.fillText("job feed", 102, 94); g.fillStyle = "#a3aebb"; g.font = "500 34px Inter, Arial, sans-serif"; g.fillText("best matches", 330, 94);
  g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(50, 140, W - 100, 3);
  const jobs = [["AI agent developer", "WhatsApp support bot · fixed $1,500", "14 proposals"], ["Voice agent for clinic", "Hourly $40-60 · 5 hrs/week", "27 proposals"], ["Refund automation", "Fixed $900 · 1 week", "9 proposals"], ["Document search agent", "Fixed $2,400 · 3 weeks", "31 proposals"]];
  jobs.forEach(([a, b, n], i) => { const y = 180 + i * 228; g.fillStyle = "#121a22"; rr(g, 48, y, W - 96, 200, 28); g.fill(); g.strokeStyle = "rgba(233,237,241,0.14)"; g.lineWidth = 3; rr(g, 48, y, W - 96, 200, 28); g.stroke();
    g.fillStyle = BONE; g.font = "700 46px Inter, Arial, sans-serif"; g.fillText(a, 90, y + 70); g.fillStyle = "#a3aebb"; g.font = "500 34px Inter, Arial, sans-serif"; g.fillText(b, 90, y + 122); g.fillStyle = "#6f7e8d"; g.font = "500 30px Inter, Arial, sans-serif"; g.fillText(n, 90, y + 168);
    g.fillStyle = UW; rr(g, W - 330, y + 62, 220, 76, 38); g.fill(); g.fillStyle = "#061a02"; g.font = "700 34px Inter, Arial, sans-serif"; g.fillText("Apply", W - 270, y + 112); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const Screen: React.FC<{ pos: [number, number, number]; rot?: number; w: number; h: number; tex: THREE.Texture }> = ({ pos, rot = 0, w, h, tex }) => <group position={pos} rotation={[0, rot, 0]}>
  <mesh position={[0, 0, -0.08]}>{<boxGeometry args={[w + 0.3, h + 0.3, 0.12]} />}{flat("#0f141a")}</mesh>
  <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  <mesh position={[0, -h / 2 - 0.55, -0.1]}><boxGeometry args={[0.5, 1.0, 0.3]} />{flat("#0f141a")}</mesh>
  <mesh position={[0, -h / 2 - 1.1, 0.2]}><boxGeometry args={[2.2, 0.16, 1.2]} />{flat("#0f141a")}</mesh>
</group>;

const KEYS = Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, c) => ({ r, c }))).flat();
export const OfficeWorld: React.FC<{ texL?: THREE.Texture; texC?: THREE.Texture; texR?: THREE.Texture }> = ({ texL, texC, texR }) => {
  const jobs = useMemo(jobsTex, []);
  const proposal = useMemo(() => screenTex("proposal.doc", "draft", [{ t: "Dear Hiring Manager,", c: BONE, s: 52, b: true }, { t: "I am a passionate, results-driven", c: BONE }, { t: "expert with 10 years of experience", c: BONE }, { t: "in a wide range of…", c: BONE }, { t: " ", s: 30 }, { t: "Looking forward to hearing from you.", c: "#8c99a6", s: 38 }]), []);
  const rank = useMemo(() => screenTex("rank-check", "three readers", [{ t: "SEARCH: AI agent developer", c: "#a3aebb", s: 38 }, { t: "YOUR ROW", c: "#a3aebb", s: 38 }, { t: " ", s: 70 }, { t: "#14", c: UWG, s: 150, b: true }, { t: "client opened: 0", c: CORAL, s: 42 }, { t: "verdict: scroll past", c: CORAL, s: 42 }], UW), []);
  const stars = useMemo(() => { const pts: number[] = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 140; i++) pts.push((rnd() - 0.5) * 44, 3 + rnd() * 15, -17); return new Float32Array(pts); }, []);
  const bokeh = useMemo(() => { const pts: number[] = []; let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 80; i++) pts.push((rnd() - 0.5) * 38, 0.8 + rnd() * 5, -16.5); return new Float32Array(pts); }, []);
  const city = useMemo(() => { const pts: number[] = []; let s = 23; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 240; i++) pts.push((r() - 0.5) * 30, 0.5 + r() * 5.2, -15.6); return new Float32Array(pts); }, []);
  return <group>
    {/* desk and a wooden edge */}
    <mesh position={[0, -0.52, 1]} receiveShadow>{<boxGeometry args={[44, 0.5, 22]} />}{flat("#d8c7aa")}</mesh>
    <mesh position={[0, -0.26, 12.1]}>{<boxGeometry args={[44, 0.3, 0.3]} />}{flat(GOLD, { emissive: GOLD, emissiveIntensity: 0.25 })}</mesh>
    {/* giant keyboard */}
    <mesh position={[0, -0.28, -0.4]}>{<boxGeometry args={[14.6, 0.3, 7.6]} />}{flat("#c9d2dc")}</mesh>
    {KEYS.map((k, i) => { const x = (k.c - 5.5) * 1.2, z = (k.r - 3) * 1.2 - 0.2; return <mesh key={i} position={[x, -0.08, z]}>{<boxGeometry args={[1.02, 0.26, 1.02]} />}{flat(i % 17 === 5 ? "#dfe6ee" : "#f2f5f8", { roughness: 0.5 })}</mesh>; })}
    {KEYS.map((k, i) => { const x = (k.c - 5.5) * 1.2, z = (k.r - 3) * 1.2 - 0.2; return i % 11 === 3 ? <mesh key={"g" + i} position={[x, 0.06, z + 0.5]}>{<boxGeometry args={[1.0, 0.02, 0.05]} />}{flat(GOLD, { emissive: GOLD, emissiveIntensity: 0.4 })}</mesh> : null; })}
    {/* three huge screens */}
    <Screen pos={[0, 4.9, -7.2]} w={8.4} h={6.3} tex={texC ?? proposal} />
    <Screen pos={[-8.6, 4.0, -5.4]} rot={0.62} w={7.2} h={5.4} tex={texL ?? jobs} />
    <Screen pos={[8.6, 4.0, -5.4]} rot={-0.62} w={7.2} h={5.4} tex={texR ?? rank} />
    {/* desk props: mug with steam, lamp, plant, sticky notes, paper plane, headphones */}
    <group position={[9.2, 0, 3.2]}><mesh position={[0, 0.6, 0]}>{<cylinderGeometry args={[0.9, 0.8, 1.2, 8]} />}{flat("#e9edf1")}</mesh><mesh position={[0, 1.18, 0]}>{<cylinderGeometry args={[0.78, 0.78, 0.06, 8]} />}{flat("#3a2418")}</mesh><mesh position={[1.0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>{<torusGeometry args={[0.4, 0.12, 4, 8]} />}{flat("#e9edf1")}</mesh><mesh position={[0, 0.7, 0.9]}>{<boxGeometry args={[0.5, 0.3, 0.02]} />}{flat(GOLD)}</mesh>{[0, 1, 2].map((k) => <mesh key={k} position={[-0.2 + k * 0.2, 1.9 + k * 0.3, 0]}>{<boxGeometry args={[0.16, 0.5, 0.16]} />}<meshBasicMaterial color="#e9edf1" transparent opacity={0.22 - k * 0.05} /></mesh>)}</group>
    <group position={[-9.6, 0, 3.0]}><mesh position={[0, 0.15, 0]}>{<cylinderGeometry args={[0.9, 1.0, 0.3, 8]} />}{flat("#0f141a")}</mesh><mesh position={[0, 1.6, 0]}>{<cylinderGeometry args={[0.1, 0.1, 2.8, 6]} />}{flat("#3a4b5e")}</mesh><mesh position={[0.5, 3.0, 0]} rotation={[0, 0, -0.5]}>{<coneGeometry args={[0.9, 0.9, 8, 1, true]} />}{flat(GOLD, { side: THREE.DoubleSide })}</mesh><pointLight position={[0.6, 2.7, 0.3]} intensity={10} color="#ffd9a0" distance={9} /></group>
    <group position={[-11.5, 0, -1.2]}><mesh position={[0, 0.5, 0]}>{<cylinderGeometry args={[0.8, 0.6, 1.0, 7]} />}{flat("#8a5a3a")}</mesh>{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.26) * 0.5, 1.5 + (k % 2) * 0.3, Math.sin(k * 1.26) * 0.5]} rotation={[0.4, k, 0.5]}>{<coneGeometry args={[0.28, 1.3, 4]} />}{flat(k % 2 ? "#3f8f5f" : "#4fb58e")}</mesh>)}</group>
    {[[-5.8, 4.1, 0.3, "#f0d896"], [-4.9, 4.4, -0.2, "#9fd8ff"], [5.4, 4.2, 0.2, "#f0d896"]].map(([x, z, r, col], i) => <mesh key={i} position={[x as number, 0.08, z as number]} rotation={[-Math.PI / 2, 0, r as number]}>{<planeGeometry args={[1.5, 1.5]} />}<meshStandardMaterial color={col as string} roughness={0.9} /></mesh>)}
    <group position={[6.2, 0.55, 4.6]} rotation={[0, 0.5, 0]}><mesh>{<coneGeometry args={[0.5, 2.0, 3]} />}{flat(BONE)}</mesh><mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>{<boxGeometry args={[0.05, 1.6, 0.8]} />}{flat("#c3ccd6")}</mesh></group>
    {/* night skyline through the office window */}
    <mesh position={[0, 6, -18]}><planeGeometry args={[70, 26]} /><meshBasicMaterial color="#c4d3e3" /></mesh>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry><pointsMaterial color="#ffffff" size={0.0} sizeAttenuation /></points>
    <points position={[0, 0, 0.1]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[bokeh, 3]} /></bufferGeometry><pointsMaterial color="#ffffff" size={0.4} sizeAttenuation transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    {[-14, -11, -8, -5, -2, 1, 4, 7, 10, 13].map((x, i) => <mesh key={i} position={[x, 1.8 + ((i * 7) % 4) * 0.7, -16]}>{<boxGeometry args={[2.4, 3.6 + ((i * 5) % 3) * 1.4, 0.6]} />}{flat("#aebfd2")}</mesh>)}
    <points position={[0, 0, 0.2]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[city, 3]} /></bufferGeometry><pointsMaterial color="#ffffff" size={0.12} sizeAttenuation transparent opacity={0.5} depthWrite={false} /></points>
  </group>;
};
export const OfficeLights: React.FC = () => <>
  <ambientLight intensity={1.25} color="#dfe8f3" />
  <directionalLight position={[-6, 9, 7]} intensity={1.7} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={12} shadow-camera-bottom={-8} shadow-camera-near={1} shadow-camera-far={40} shadow-bias={-0.0005} shadow-normalBias={0.03} />
  <directionalLight position={[7, 4, 4]} intensity={0.7} color="#cfe4ff" />
  <pointLight position={[0, 3.5, 5]} intensity={8} color="#fff1dc" distance={16} /><pointLight position={[-3.5, 1.2, 3]} intensity={4} color="#ffd9a0" distance={9} />
  <fog attach="fog" args={["#c4d3e3", 22, 48]} />
</>;
export { Shadowed };
