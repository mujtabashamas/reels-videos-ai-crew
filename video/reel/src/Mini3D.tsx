import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

// Low-poly, flat-shaded miniature world: tiny characters on a giant keyboard, huge dark UI panels behind them, a night skyline.
const GOLD = "#d69a2d", GOLD_L = "#f0c25a", TEAL = "#0e6f78", TEAL_D = "#083d44", TEAL_L = "#35c3c0", SKIN = "#f1c7a1", HAIR = "#1a1210", HOOD = "#0a8a8c", JEANS = "#233a5a";
const flat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.75} metalness={0.05} {...o} />;

// ---------------- ANTHEON (low-poly block robot) ----------------
export const AntheonLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; lid?: number; tilt?: number; red?: boolean; hop?: number; hornTwitch?: number; armL?: number; armR?: number; eyeShift?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, lid = 0.35, tilt = 0.28, red = false, hop = 0, hornTwitch = 0, armL = 0, armR = 0, eyeShift = 0 }) => {
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={[pos[0], pos[1] + hop, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
    <group scale={[sxz, sy, sxz]} position={[0, 0.0, 0]}>
      {/* legs */}
      {[-0.36, -0.12, 0.12, 0.36].map((x, i) => <mesh key={i} position={[x, 0.16, 0]}><boxGeometry args={[0.16, 0.34, 0.18]} />{flat(TEAL_D)}</mesh>)}
      {/* body: chunky faceted block */}
      <mesh position={[0, 0.82, 0]}><boxGeometry args={[1.12, 0.96, 0.95]} />{flat(TEAL)}</mesh>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.16, 0.07, 0.99]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
      {/* visor + gold eye */}
      <mesh position={[0, 0.92, 0.49]}><boxGeometry args={[0.86, 0.46, 0.06]} />{flat("#0a131a", { roughness: 0.3 })}</mesh>
      <group position={[eyeShift * 0.1, 0.92, 0.535]}>
        <mesh><boxGeometry args={[0.2, 0.34, 0.03]} />{flat(red ? "#ff6a2a" : GOLD_L, { emissive: red ? "#ff4a10" : GOLD, emissiveIntensity: 0.9 })}</mesh>
        <mesh position={[0, -0.04, 0.02]}><boxGeometry args={[0.04, 0.18, 0.02]} />{flat("#05121a")}</mesh>
        {/* lid: slanted dark block that drops over the top of the eye */}
        <mesh position={[0, 0.17 - (lid * 0.34) / 2, 0.045]} rotation={[0, 0, tilt * 0.35]}><boxGeometry args={[0.24, Math.max(0.01, lid * 0.34), 0.03]} /><meshStandardMaterial color="#0a131a" roughness={0.3} /></mesh>
      </group>
      {/* arms */}
      <mesh position={[-0.7, 0.78 + armL, 0]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.26, 0.18, 0.22]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
      <mesh position={[0.7, 0.78 + armR, 0]} rotation={[0, 0, -0.3]}><boxGeometry args={[0.26, 0.18, 0.22]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
      {/* horns (gold, faceted) */}
      <mesh position={[-0.28, 1.6 + hornTwitch * 0.04, 0]} rotation={[0, 0, 0.35 + hornTwitch * 0.1]}><coneGeometry args={[0.07, 0.3, 4]} />{flat(GOLD, { metalness: 0.6, roughness: 0.35 })}</mesh>
      <mesh position={[0.28, 1.6 + hornTwitch * 0.04, 0]} rotation={[0, 0, -0.35 - hornTwitch * 0.1]}><coneGeometry args={[0.07, 0.3, 4]} />{flat(GOLD, { metalness: 0.6, roughness: 0.35 })}</mesh>
      <mesh position={[0, 1.38, 0]}><boxGeometry args={[0.12, 0.12, 0.12]} />{flat(TEAL_D)}</mesh>
    </group>
  </group>;
};

// ---------------- THE FOUNDER (low-poly, hype) ----------------
export const FounderLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; brow?: number; browTilt?: number; eyeScale?: number; blink?: number; mouth?: "smile" | "grin" | "o" | "flat" | "frown" | "talk"; open?: number; bob?: number; armL?: number; armR?: number; headTilt?: number; lean?: number; sweat?: boolean; look?: number; hood?: string }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, brow = 0, browTilt = 0, eyeScale = 1, blink = 0, mouth = "smile", open = 0, bob = 0, armL = 0.2, armR = -0.2, headTilt = 0, lean = 0, sweat = false, look = 0, hood = HOOD }) => {
  const mouthEl = () => {
    if (mouth === "talk") return <group position={[0, -0.24, 0.47]}><mesh scale={[1, 0.25 + open * 1.9, 1]}><boxGeometry args={[0.2 + open * 0.06, 0.1, 0.04]} /><meshBasicMaterial color="#2a0a0c" /></mesh>{open > 0.35 && <mesh position={[0, 0.045, 0.02]}><boxGeometry args={[0.18, 0.025, 0.02]} /><meshBasicMaterial color="#ffffff" /></mesh>}</group>;
    if (mouth === "grin") return <mesh position={[0, -0.22, 0.46]}><boxGeometry args={[0.3, 0.1, 0.04]} />{flat("#ffffff", { roughness: 0.4 })}</mesh>;
    if (mouth === "o") return <mesh position={[0, -0.24, 0.46]}><cylinderGeometry args={[0.07, 0.07, 0.04, 6]} /><meshBasicMaterial color="#2a0a0c" /></mesh>;
    if (mouth === "flat") return <mesh position={[0, -0.23, 0.47]}><boxGeometry args={[0.22, 0.03, 0.03]} /><meshBasicMaterial color="#3a1510" /></mesh>;
    if (mouth === "frown") return <group position={[0, -0.24, 0.47]}><mesh position={[-0.07, -0.01, 0]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.12, 0.03, 0.03]} /><meshBasicMaterial color="#3a1510" /></mesh><mesh position={[0.07, -0.01, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.12, 0.03, 0.03]} /><meshBasicMaterial color="#3a1510" /></mesh></group>;
    return <group position={[0, -0.22, 0.47]}><mesh position={[-0.08, -0.01, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.13, 0.03, 0.03]} /><meshBasicMaterial color="#3a1510" /></mesh><mesh position={[0.08, -0.01, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.13, 0.03, 0.03]} /><meshBasicMaterial color="#3a1510" /></mesh></group>;
  };
  const eye = (s: number) => <group position={[s * 0.2, 0.06, 0.44]}>
    <mesh scale={[1, Math.max(0.1, (1 - blink) * eyeScale), 1]}><boxGeometry args={[0.15 * eyeScale, 0.17, 0.05]} /><meshBasicMaterial color="#0a0706" /></mesh>
    {blink < 0.5 && <mesh position={[look * 0.02 - 0.025, 0.03, 0.03]}><boxGeometry args={[0.04, 0.04, 0.02]} /><meshBasicMaterial color="#fff" /></mesh>}
  </group>;
  return <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[lean, rotY, 0]} scale={scale}>
    {/* legs */}
    {[-0.17, 0.17].map((x, i) => <mesh key={i} position={[x, 0.3, 0]}><boxGeometry args={[0.28, 0.6, 0.3]} />{flat(JEANS)}</mesh>)}
    {[-0.17, 0.17].map((x, i) => <mesh key={i} position={[x, 0.06, 0.06]}><boxGeometry args={[0.3, 0.14, 0.42]} />{flat("#e8e8e8")}</mesh>)}
    {/* hoodie torso */}
    <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.42, 0.52, 0.86, 8]} />{flat(hood)}</mesh>
    <mesh position={[0, 1.44, -0.05]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.1, 5, 8]} />{flat(TEAL_D)}</mesh>
    <mesh position={[0, 1.02, 0.43]}><boxGeometry args={[0.34, 0.8, 0.12]} />{flat("#f3f3f3")}</mesh><mesh position={[0.24, 1.2, 0.5]}><cylinderGeometry args={[0.07, 0.07, 0.03, 6]} />{flat(GOLD, { metalness: 0.6, roughness: 0.35 })}</mesh>
    {/* arms */}
    {[-1, 1].map((s) => <group key={s} position={[s * 0.55, 1.35, 0]} rotation={[0, 0, s * (0.25 + (s < 0 ? armL : -armR))]}>
      <mesh position={[0, -0.32, 0]}><boxGeometry args={[0.2, 0.7, 0.22]} />{flat(hood)}</mesh>
      <mesh position={[0, -0.72, 0]}><icosahedronGeometry args={[0.13, 0]} />{flat(SKIN)}</mesh>
    </group>)}
    {/* headphones round the neck */}
    <mesh position={[0, 1.42, 0.05]} rotation={[Math.PI / 2.1, 0, 0]}><torusGeometry args={[0.34, 0.04, 5, 10, Math.PI * 1.2]} />{flat("#2a2f33")}</mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.34, 1.34, 0.14]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.12, 8]} />{flat(GOLD, { metalness: 0.6, roughness: 0.35 })}</mesh>)}
    {/* head */}
    <group position={[0, 1.9, 0]} rotation={[0, 0, headTilt]}>
      <mesh scale={[1, 1.05, 0.95]}><icosahedronGeometry args={[0.52, 1]} />{flat(SKIN)}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, -0.02, 0]}><icosahedronGeometry args={[0.1, 0]} />{flat("#d9a67f")}</mesh>)}
      {/* hair: clean swept-back pompadour, faceted */}
      <mesh position={[0, 0.2, -0.1]} scale={[1.03, 0.78, 1.04]}><icosahedronGeometry args={[0.53, 1]} />{flat("#3f2c20")}</mesh>
      <mesh position={[0.04, 0.5, 0.1]} rotation={[-0.25, 0, -0.08]} scale={[0.64, 0.2, 0.58]}><icosahedronGeometry args={[0.5, 0]} />{flat("#5a4030")}</mesh>
      <mesh position={[0.14, 0.44, 0.34]} rotation={[-0.55, 0.1, -0.2]} scale={[0.44, 0.1, 0.22]}><icosahedronGeometry args={[0.5, 0]} />{flat("#6a4c38")}</mesh>
      <mesh position={[-0.46, 0.18, 0.0]}><boxGeometry args={[0.1, 0.36, 0.42]} />{flat("#3f2c20")}</mesh>
      <mesh position={[0.46, 0.18, 0.0]}><boxGeometry args={[0.1, 0.36, 0.42]} />{flat("#3f2c20")}</mesh>
      {eye(-1)}{eye(1)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.2, 0.25 + brow * 0.05, 0.46]} rotation={[0, 0, s * (browTilt) * -1 + 0.0]}><boxGeometry args={[0.2, 0.05, 0.05]} /><meshBasicMaterial color="#0a0706" /></mesh>)}
      <mesh position={[0, -0.05, 0.5]}><boxGeometry args={[0.07, 0.1, 0.07]} />{flat("#d9a67f")}</mesh>
      {mouthEl()}
      {sweat && <mesh position={[0.46, 0.3, 0.2]}><octahedronGeometry args={[0.06, 0]} />{flat("#7fd4ee", { emissive: "#3fb4d8", emissiveIntensity: 0.6 })}</mesh>}
    </group>
  </group>;
};

// ---------------- WORLD: keyboard, UI panels, skyline ----------------
const panelTexture = (title: string, lines: string[], dot = true) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 768; const g = c.getContext("2d")!;
  g.fillStyle = "#12161f"; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = "#1a2030"; g.fillRect(0, 0, 1024, 70);
  if (dot) { g.fillStyle = "#ff5a5f"; g.beginPath(); g.arc(990, 36, 14, 0, 7); g.fill(); }
  g.fillStyle = "#35c3c0"; g.beginPath(); g.arc(46, 36, 9, 0, 7); g.fill();
  g.fillStyle = "#e8edf2"; g.font = "bold 34px 'Courier New', monospace"; g.fillText(title, 74, 48);
  g.font = "30px 'Courier New', monospace";
  lines.forEach((l, i) => { g.fillStyle = l.startsWith(">") ? "#7fd4ee" : l.startsWith("!") ? "#f0c25a" : "#9aa7b4"; g.fillText(l.replace(/^[>!]/, "▸ "), 40, 130 + i * 52); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
};
const Panel: React.FC<{ pos: [number, number, number]; rot?: number; w: number; h: number; title: string; lines: string[] }> = ({ pos, rot = 0, w, h, title, lines }) => {
  const tex = useMemo(() => panelTexture(title, lines), [title, lines]);
  return <mesh position={pos} rotation={[0, rot, 0]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>;
};
const KEYS = Array.from({ length: 7 }, (_, r) => Array.from({ length: 11 }, (_, c) => ({ r, c })).flat()).flat();
export const World: React.FC<{ t: number; panels?: boolean }> = ({ t, panels = true }) => {
  const stars = useMemo(() => { const pts: number[] = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 160; i++) pts.push((rnd() - 0.5) * 40, 2 + rnd() * 14, -16); return new Float32Array(pts); }, []);
  const bokeh = useMemo(() => { const pts: number[] = []; let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) pts.push((rnd() - 0.5) * 34, 0.6 + rnd() * 4.5, -15.5); return new Float32Array(pts); }, []);
  return <group>
    {/* keyboard */}
    {KEYS.map((k, i) => { const x = (k.c - 5) * 1.12, z = (k.r - 3.5) * 1.12 - 0.3, w = (k.c === 10 ? 1.0 : 0.96); return <mesh key={i} position={[x, -0.14, z]}><boxGeometry args={[w, 0.28, 0.96]} />{flat("#2c3a96", { roughness: 0.45 })}</mesh>; })}
    {KEYS.map((k, i) => { const x = (k.c - 5) * 1.12, z = (k.r - 3.5) * 1.12 - 0.3; return <mesh key={i} position={[x, 0.005, z + 0.46]}><boxGeometry args={[0.96, 0.02, 0.04]} />{flat(GOLD, { emissive: GOLD, emissiveIntensity: 0.35 })}</mesh>; })}
    {/* panels */}
    {panels && <>
    <Panel pos={[0, 3.6, -6.5]} rot={0} w={9.5} h={7.1} title="Antheon · Inbox (12 new)" lines={["> Reading 12 messages", "> Drafting 47 follow-ups", "! Sending to: everyone", "> Status: handled", "! Approval: you (probably)"]} />
    <Panel pos={[-5.2, 3.2, -4.6]} rot={0.65} w={6} h={4.5} title="AIOVIX · Review" lines={["> Diff: 9 files, +312 -88", "> Reply drafted, not sent", "! Waiting for approval", "> working · 3:59"]} />
    <Panel pos={[5.2, 3.0, -4.6]} rot={-0.65} w={6} h={4.5} title="Calendar · Today" lines={["> 09:00 call (booked)", "> 09:00 call (booked)", "! 09:00 call (booked)", "> 400 more booked"]} />
    </>}
    {/* skyline */}
    <mesh position={[0, 5, -17]}><planeGeometry args={[60, 22]} /><meshBasicMaterial color="#10175a" /></mesh>
    <points position={[0, 0, 0]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry><pointsMaterial color="#9fb4ff" size={0.06} sizeAttenuation /></points>
    <points position={[0, 0, 0.1]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[bokeh, 3]} /></bufferGeometry><pointsMaterial color="#ffd27a" size={0.28} sizeAttenuation transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((x, i) => <mesh key={i} position={[x, 1.8 + ((i * 7) % 4) * 0.7, -15]}><boxGeometry args={[2.2, 3.6 + ((i * 5) % 3) * 1.2, 0.6]} />{flat("#0c1030")}</mesh>)}
    <points position={[0, 0, 0.2]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[useMemo(() => { const pts: number[] = []; let sd = 23; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) pts.push((r() - 0.5) * 26, 0.4 + r() * 5.2, -14.6); return new Float32Array(pts); }, []), 3]} /></bufferGeometry><pointsMaterial color="#ffd98a" size={0.13} sizeAttenuation transparent opacity={0.9} depthWrite={false} /></points>
    <mesh position={[0, 5, -17.5]}><planeGeometry args={[60, 22]} /><meshBasicMaterial color="#141a5c" transparent opacity={0.55} /></mesh>
  </group>;
};

export const Rig: React.FC<{ cam: [number, number, number]; look: [number, number, number]; fov?: number }> = ({ cam, look, fov = 38 }) => {
  const { camera } = useThree();
  camera.position.set(...cam); camera.lookAt(...look);
  (camera as THREE.PerspectiveCamera).fov = fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

export const Lighting: React.FC<{ warm?: number }> = ({ warm = 1 }) => <>
  <ambientLight intensity={0.95} color="#7f8cff" />
  <directionalLight position={[-4, 5, 5]} intensity={2.2 * warm} color="#ff9a5a" />
  <directionalLight position={[5, 3, 3]} intensity={1.6} color="#35c3c0" />
  <pointLight position={[0, 3, 4]} intensity={26} color="#ffd9a0" distance={14} /><pointLight position={[-3, 1.2, 3]} intensity={14} color="#ff8a4a" distance={9} />
  <fog attach="fog" args={["#0a0d24", 14, 34]} />
</>;

// ---------------- ANTHEON v2: a Claude-style orange block in a cheap teal "wrapper" ----------------
const CLAUDE = "#e4572a", CLAUDE_D = "#c4431d";
const tagTexture = (txt: string, sub: string) => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!; g.fillStyle = "#f7f4ed"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#0d171e"; g.font = "bold 54px 'Courier New', monospace"; g.fillText(txt, 22, 64); g.font = "24px 'Courier New', monospace"; g.fillStyle = "#555"; g.fillText(sub, 22, 104); return new THREE.CanvasTexture(c); };
export const WrappedClaudeLP: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; hop?: number; eye?: "calm" | "smug" | "wide" | "blank" | "plot"; wrapLift?: number; wrapTilt?: number; armL?: number; armR?: number; blink?: number; tagSwing?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, hop = 0, eye = "calm", wrapLift = 0, wrapTilt = 0.03, armL = 0, armR = 0, blink = 0, tagSwing = 0 }) => {
  const tag = useMemo(() => tagTexture("API", "wrapper v1.0"), []);
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  const eyeDims: Record<string, { w: number; h: number; rot: number }> = { calm: { w: 0.1, h: 0.3, rot: 0 }, smug: { w: 0.12, h: 0.16, rot: 0.2 }, wide: { w: 0.14, h: 0.38, rot: 0 }, blank: { w: 0.1, h: 0.22, rot: 0 }, plot: { w: 0.12, h: 0.28, rot: 0.38 } };
  const e = eyeDims[eye];
  return <group position={[pos[0], pos[1] + hop, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
    <group scale={[sxz, sy, sxz]}>
      {/* the actual Claude-style block underneath */}
      {[-0.36, -0.12, 0.12, 0.36].map((x, i) => <mesh key={i} position={[x, 0.17, 0]}><boxGeometry args={[0.16, 0.36, 0.18]} />{flat(CLAUDE)}</mesh>)}
      <mesh position={[0, 0.86, 0]}><boxGeometry args={[1.12, 1.0, 0.96]} />{flat(CLAUDE)}</mesh>
      <mesh position={[-0.7, 0.8 + armL, 0]}><boxGeometry args={[0.24, 0.2, 0.22]} />{flat(CLAUDE_D)}</mesh>
      <mesh position={[0.7, 0.8 + armR, 0]}><boxGeometry args={[0.24, 0.2, 0.22]} />{flat(CLAUDE_D)}</mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.26, 0.98, 0.49]} rotation={[0, 0, sd * e.rot]} scale={[1, Math.max(0.1, 1 - blink), 1]}><boxGeometry args={[e.w, e.h, 0.03]} /><meshBasicMaterial color="#0a0706" /></mesh>)}
      {/* the wrapper: a thin, slightly crooked teal shell with an eye window, a name tag and an API label */}
      <group position={[0, wrapLift, 0]} rotation={[0, 0, wrapTilt]}>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.26, 0.5, 1.1]} />{flat(TEAL)}</mesh>
        <mesh position={[0, 1.42, 0]}><boxGeometry args={[1.26, 0.22, 1.1]} />{flat(TEAL_D)}</mesh>
        <mesh position={[-0.62, 0.98, 0]}><boxGeometry args={[0.1, 0.7, 1.1]} />{flat(TEAL)}</mesh>
        <mesh position={[0.62, 0.98, 0]}><boxGeometry args={[0.1, 0.7, 1.1]} />{flat(TEAL)}</mesh>
        <mesh position={[0, 0.98, -0.52]}><boxGeometry args={[1.26, 0.7, 0.1]} />{flat(TEAL_D)}</mesh>
        <mesh position={[0, 0.74, 0.53]}><boxGeometry args={[1.26, 0.06, 0.1]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
        <mesh position={[0.16, 0.4, 0.57]}><boxGeometry args={[0.46, 0.14, 0.03]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
        {[-0.14, -0.06, 0.02, 0.1, 0.18].map((x, i) => <mesh key={i} position={[0.16 + x * 0.9, 0.4, 0.585]}><boxGeometry args={[0.03, 0.06, 0.01]} />{flat("#0d171e")}</mesh>)}
        {/* hanging API tag */}
        <group position={[-0.46, 0.5, 0.58]} rotation={[0, 0, 0.15 + tagSwing]}><mesh position={[0, -0.06, 0]}><boxGeometry args={[0.02, 0.12, 0.01]} />{flat("#ddd")}</mesh><mesh position={[0, -0.2, 0]}><planeGeometry args={[0.32, 0.16]} /><meshBasicMaterial map={tag} /></mesh></group>
        {/* a little zip pull */}
        <mesh position={[0.5, 0.62, 0.56]}><boxGeometry args={[0.05, 0.14, 0.03]} />{flat(GOLD, { metalness: 0.5, roughness: 0.4 })}</mesh>
      </group>
    </group>
  </group>;
};
