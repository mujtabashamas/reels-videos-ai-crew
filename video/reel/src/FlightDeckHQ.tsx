import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox, ContactShadows } from "@react-three/drei";

// Flight Deck crew, high-quality pass: rounded smooth-shaded forms, glossy "vinyl toy" materials, real shadows.
export const C = { STEEL: "#3a4b5e", STEEL_D: "#222f3d", SLATE: "#141a21", INK: "#0a0e12", PANEL: "#1c2733", BONE: "#e9edf1", MUTED: "#c3ccd6", GOLD: "#e0bd68", GOLD_L: "#f0d896", GOLD_D: "#b8963f", SKIN: "#f0cfae", SKIN_D: "#e2b78f", UW: "#14a800", UWG: "#6ee05a", CORAL: "#d4675b", MINT: "#4fb58e", HAIR: "#3a2a22", HAIR_L: "#5a4232" };
const M = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => <meshPhysicalMaterial color={c} roughness={0.52} metalness={0.04} clearcoat={0.35} clearcoatRoughness={0.45} {...o} />;
const GLASS = (c = "#05090d") => <meshPhysicalMaterial color={c} roughness={0.12} metalness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
const EM = (c: string, i = 1.4) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} toneMapped={false} />;
const RB: React.FC<{ a: [number, number, number]; r?: number; p?: [number, number, number]; rot?: [number, number, number]; children: React.ReactNode }> = ({ a, r = 0.12, p = [0, 0, 0], rot = [0, 0, 0], children }) => <RoundedBox args={a} radius={r} smoothness={5} position={p} rotation={rot}>{children}</RoundedBox>;
const Ball: React.FC<{ r: number; p?: [number, number, number]; s?: [number, number, number]; children: React.ReactNode }> = ({ r, p = [0, 0, 0], s = [1, 1, 1], children }) => <mesh position={p} scale={s}><sphereGeometry args={[r, 40, 28]} />{children}</mesh>;
const Cyl: React.FC<{ r1: number; r2?: number; h: number; p?: [number, number, number]; rot?: [number, number, number]; seg?: number; children: React.ReactNode }> = ({ r1, r2, h, p = [0, 0, 0], rot = [0, 0, 0], seg = 32, children }) => <mesh position={p} rotation={rot}><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} />{children}</mesh>;
export const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => { const ref = useRef<THREE.Group>(null); useLayoutEffect(() => { ref.current?.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }); return <group ref={ref}>{children}</group>; };

// ---------------- FINN, the Bidder (pilot) ----------------
export const FinnHQ: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; hop?: number; blink?: number; brow?: number; tilt?: number; clip?: number; armR?: number; sit?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, hop = 0, blink = 0, brow = 0, tilt = 0, clip = 0.25, armR = 0, sit = false }) => {
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={[pos[0], pos[1] + hop, pos[2]]} rotation={[0, rotY, 0]} scale={scale}><Shadowed>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.28 : 0, 0]}>
      {[-0.3, 0.3].map((x, i) => <RB key={i} a={[0.38, 0.56, 0.42]} r={0.12} p={[x, 0.27, 0]}>{M(C.STEEL_D)}</RB>)}
      {[-0.3, 0.3].map((x, i) => <RB key={i} a={[0.42, 0.16, 0.6]} r={0.07} p={[x, 0.07, 0.1]}>{M("#14181e", { roughness: 0.35 })}</RB>)}
      <RB a={[1.26, 1.0, 0.92]} r={0.28} p={[0, 1.0, 0]}>{M(C.STEEL)}</RB>
      <RB a={[1.3, 0.12, 0.96]} r={0.05} p={[0, 0.58, 0]}>{M(C.PANEL)}</RB>
      <RB a={[0.34, 0.1, 0.05]} r={0.02} p={[0, 0.62, 0.47]}>{M(C.BONE, { metalness: 0.5, roughness: 0.3 })}</RB>
      {/* shirt front + tie */}
      <RB a={[0.4, 0.78, 0.06]} r={0.03} p={[0, 1.02, 0.46]}>{M(C.BONE)}</RB><RB a={[0.1, 0.5, 0.05]} r={0.03} p={[0, 0.98, 0.5]}>{M(C.GOLD_D)}</RB>
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.52, 1.5, 0]}>{[0, 1, 2].map((k) => <RB key={k} a={[0.34, 0.05, 0.1]} r={0.02} p={[0, 0.0, -0.18 + k * 0.18]}>{M(C.BONE, { metalness: 0.4, roughness: 0.35 })}</RB>)}</group>)}
      <RB a={[0.3, 0.55, 0.28]} r={0.12} p={[-0.8, 1.0, 0.05]} rot={[0, 0, 0.35]}>{M(C.STEEL_D)}</RB><Ball r={0.17} p={[-0.9, 0.74, 0.12]}>{M(C.BONE)}</Ball>
      <RB a={[0.3, 0.55, 0.28]} r={0.12} p={[0.8, 1.0 + armR * 0.3, 0.05]} rot={[0, 0, -0.35 - armR]}>{M(C.STEEL_D)}</RB><Ball r={0.17} p={[0.9 + armR * 0.1, 0.74 + armR * 0.4, 0.12]}>{M(C.BONE)}</Ball>
      {/* clipboard */}
      <group position={[-0.8, 1.05 + clip * 0.4, 0.4]} rotation={[-0.35, 0.25, 0.1]}>
        <RB a={[0.5, 0.66, 0.05]} r={0.03}>{M("#4a3623")}</RB>
        <RB a={[0.42, 0.54, 0.02]} r={0.01} p={[0, -0.02, 0.03]}>{M("#f5f0e4", { clearcoat: 0 })}</RB>
        {[0.16, 0.06, -0.04, -0.14, -0.24].map((y, i) => <mesh key={i} position={[-0.03 + (i % 2) * 0.02, y, 0.045]}><boxGeometry args={[0.28 - (i % 3) * 0.04, 0.02, 0.004]} /><meshBasicMaterial color="#8a8478" /></mesh>)}
        <RB a={[0.17, 0.09, 0.05]} r={0.03} p={[0, 0.3, 0.035]}>{M(C.BONE, { metalness: 0.6, roughness: 0.3 })}</RB>
      </group>
      {/* head */}
      <group position={[0, 2.0, 0]} rotation={[0, 0, tilt]}>
        <RB a={[1.04, 0.84, 0.9]} r={0.32} >{M(C.MUTED)}</RB>
        <RB a={[0.88, 0.4, 0.06]} r={0.16} p={[0, -0.04, 0.45]}>{GLASS("#0b1016")}</RB>
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.22, -0.04, 0.5]} scale={[1, Math.max(0.1, 1 - blink), 1]}><RB a={[0.22, 0.17, 0.03]} r={0.07}>{<meshBasicMaterial color="#f4efe6" />}</RB><mesh position={[0.02 * -sd, 0, 0.02]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#10151b" /></mesh></group>)}
        {[-1, 1].map((sd) => <RB key={sd} a={[0.3, 0.075, 0.05]} r={0.03} p={[sd * 0.22, 0.19 + brow * 0.03, 0.5]} rot={[0, 0, sd * -0.3]}>{M("#10151b", { clearcoat: 0 })}</RB>)}
        <Ball r={0.585} p={[0, 0.36, -0.02]} s={[1, 0.78, 0.92]}>{M(C.STEEL_D)}</Ball>
        <RB a={[0.94, 0.05, 0.36]} r={0.02} p={[0, 0.34, 0.5]} rot={[0.25, 0, 0]}>{M(C.INK)}</RB>
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.23, 0.55, 0.5]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.04, 14, 28]} />{M(C.BONE, { metalness: 0.7, roughness: 0.25 })}</mesh><mesh position={[0, 0, 0.01]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.135, 0.135, 0.03, 24]} /><meshPhysicalMaterial color="#cfe9ff" roughness={0.05} clearcoat={1} transmission={0} metalness={0.2} /></mesh></group>)}
        <RB a={[0.22, 0.06, 0.08]} r={0.03} p={[0, 0.55, 0.5]}>{M(C.BONE)}</RB>
      </group>
    </group>
  </Shadowed></group>;
};

// ---------------- ADA, the Algorithm (navigator; the Upwork-green hint) ----------------
const screenTex = (lines: string[]) => { const c = document.createElement("canvas"); c.width = 384; c.height = 288; const g = c.getContext("2d")!; g.fillStyle = "#04120a"; g.fillRect(0, 0, 384, 288); g.fillStyle = "#6ee05a"; g.font = "bold 34px 'Courier New', monospace"; lines.forEach((l, i) => g.fillText(l, 20, 60 + i * 56)); g.strokeStyle = "#14a800"; g.lineWidth = 4; g.strokeRect(6, 6, 372, 276); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
export const AdaHQ: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; scan?: number; dish?: number; blink?: number; lines?: string[]; sit?: boolean; armR?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, scan = 0, dish = 0, blink = 0, lines = ["RANK  #14", "REQ  1/2", "READING..."], sit = false, armR = 0 }) => {
  const tex = useMemo(() => screenTex(lines), [lines.join("|")]);
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  return <group position={pos} rotation={[0, rotY, 0]} scale={scale}><Shadowed>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.26 : 0, 0]}>
      {[-0.26, 0.26].map((x, i) => <RB key={i} a={[0.24, 0.62, 0.32]} r={0.1} p={[x, 0.31, 0]}>{M("#6f7e8d")}</RB>)}
      {[-0.26, 0.26].map((x, i) => <RB key={i} a={[0.32, 0.13, 0.48]} r={0.06} p={[x, 0.06, 0.08]}>{M("#14181e", { roughness: 0.35 })}</RB>)}
      <RB a={[1.02, 0.86, 0.78]} r={0.22} p={[0, 1.0, 0]}>{M(C.MUTED)}</RB>
      <mesh position={[0, 1.0, 0.395]}><planeGeometry args={[0.7, 0.52]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <RB a={[0.78, 0.58, 0.02]} r={0.04} p={[0, 1.0, 0.385]}>{M(C.INK)}</RB>
      <RB a={[1.06, 0.09, 0.82]} r={0.04} p={[0, 0.6, 0]}>{EM(C.UW, 0.5)}</RB>
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.66, 1.22, 0]} rotation={[0, 0, sd * (0.12 + (sd > 0 ? armR : 0))]}><Cyl r1={0.055} h={0.66} p={[0, -0.33, 0]}>{M("#6f7e8d")}</Cyl><Ball r={0.11} p={[0, -0.04, 0]}>{M(C.BONE)}</Ball><RB a={[0.22, 0.15, 0.18]} r={0.06} p={[0, -0.72, 0]}>{M(C.PANEL)}</RB></group>)}
      {/* head */}
      <RB a={[1.0, 0.66, 0.74]} r={0.24} p={[0, 1.72, 0]}>{M(C.BONE)}</RB>
      <RB a={[0.84, 0.32, 0.05]} r={0.12} p={[0, 1.72, 0.37]}>{GLASS("#04100a")}</RB>
      <mesh position={[scan * 0.28, 1.72, 0.405]} rotation={[0, 0, Math.PI / 2]} scale={[Math.max(0.12, 1 - blink), 1, 1]}><capsuleGeometry args={[0.028, 0.26, 6, 12]} />{EM(C.UWG, 2.2)}</mesh>
      <mesh position={[scan * 0.28, 1.72, 0.4]}><planeGeometry args={[0.5, 0.18]} /><meshBasicMaterial color={C.UW} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <Cyl r1={0.05} h={0.2} p={[0, 2.14, 0]}>{M(C.PANEL)}</Cyl>
      <group position={[0, 2.3, 0]} rotation={[0, dish, 0]}><mesh rotation={[0.45, 0, 0]}><cylinderGeometry args={[0.36, 0.08, 0.1, 36]} />{M(C.BONE, { metalness: 0.5, roughness: 0.3 })}</mesh><Cyl r1={0.03} h={0.34} p={[0, 0.12, 0.2]} rot={[Math.PI / 2, 0, 0]}>{EM(C.UW, 1)}</Cyl></group>
    </group>
  </Shadowed></group>;
};

// ---------------- CLAIRE, the Client (passenger): redesigned ----------------
const paddleTex = (txt: string, bg: string, fg = "#10140f") => { const c = document.createElement("canvas"); c.width = 384; c.height = 384; const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, 384, 384); g.fillStyle = fg; g.font = "bold 78px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; const w = txt.split(" "); w.forEach((t, i) => g.fillText(t, 192, (w.length === 1 ? 222 : 160) + i * 92)); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(16, 16, 352, 352); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
export const ClaireHQ: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; squash?: number; blink?: number; paddle?: "none" | "open" | "maybe" | "scroll"; raise?: number; shake?: number; tilt?: number; sit?: boolean; gaze?: number; smile?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, squash = 0, blink = 0, paddle = "none", raise = 0, shake = 0, tilt = 0, sit = false, gaze = 0, smile = 0.4 }) => {
  const tOpen = useMemo(() => paddleTex("OPEN", "#4fb58e"), []), tMaybe = useMemo(() => paddleTex("MAYBE", "#e0bd68"), []), tScroll = useMemo(() => paddleTex("SCROLL PAST", "#d4675b", "#fff7f0"), []);
  const tex = paddle === "open" ? tOpen : paddle === "maybe" ? tMaybe : tScroll;
  const sy = 1 + squash, sxz = 1 - squash * 0.5;
  const coat = useMemo(() => new THREE.LatheGeometry([[0.24, 0], [0.34, 0.1], [0.4, 0.45], [0.37, 0.85], [0.31, 1.2], [0.25, 1.42], [0.0, 1.48]].map(([x, y]) => new THREE.Vector2(x, y)), 40), []);
  return <group position={pos} rotation={[0, rotY, 0]} scale={scale}><Shadowed>
    <group scale={[sxz, sy, sxz]} position={[0, sit ? 0.22 : 0, 0]}>
      {[-0.16, 0.16].map((x, i) => <RB key={i} a={[0.2, 0.7, 0.24]} r={0.09} p={[x, 0.36, 0]}>{M("#2a3441")}</RB>)}
      {[-0.16, 0.16].map((x, i) => <RB key={i} a={[0.27, 0.13, 0.42]} r={0.06} p={[x, 0.07, 0.08]}>{M("#f3efe6", { roughness: 0.4 })}</RB>)}
      {/* tailored A-line coat */}
      <mesh geometry={coat} position={[0, 0.58, 0]}>{M(C.GOLD, { roughness: 0.62, clearcoat: 0.15 })}</mesh>
      <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.385, 0.045, 14, 36]} />{M(C.GOLD_D, { roughness: 0.5 })}</mesh>
      <RB a={[0.14, 0.1, 0.04]} r={0.03} p={[0, 1.12, 0.41]}>{M(C.GOLD_L, { metalness: 0.8, roughness: 0.25 })}</RB>
      {[1.34, 1.56, 1.78].map((y, i) => <Ball key={i} r={0.03} p={[0, y, 0.37 - i * 0.04]}>{M(C.GOLD_L, { metalness: 0.8, roughness: 0.25 })}</Ball>)}
      <RB a={[0.18, 0.12, 0.03]} r={0.02} p={[0.17, 1.66, 0.33]} rot={[0, 0.3, 0]}>{M(C.BONE, { clearcoat: 0 })}</RB>
      <mesh position={[0, 2.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.085, 18, 36]} />{M(C.BONE, { roughness: 0.75, clearcoat: 0 })}</mesh>
      {/* left hand holds the boarding pass */}
      <RB a={[0.2, 0.62, 0.22]} r={0.1} p={[-0.6, 1.4, 0.06]} rot={[0, 0, 0.28]}>{M(C.GOLD, { roughness: 0.62 })}</RB><Ball r={0.115} p={[-0.7, 1.1, 0.14]}>{M(C.SKIN)}</Ball>
      <RB a={[0.17, 0.24, 0.015]} r={0.01} p={[-0.7, 1.16, 0.26]} rot={[0.1, 0, 0.15]}>{M(C.BONE, { clearcoat: 0 })}</RB>
      {/* right arm raises the paddle */}
      <group position={[0.58, 1.62 + raise * 0.45, 0.1 + raise * 0.3]} rotation={[-raise * 0.3, 0, -0.34 + raise * 0.3 + shake]}>
        <RB a={[0.2, 0.62, 0.22]} r={0.1} p={[0, -0.3, 0]}>{M(C.GOLD, { roughness: 0.62 })}</RB><Ball r={0.115} p={[0, -0.64, 0]}>{M(C.SKIN)}</Ball>
        {paddle !== "none" && <group position={[0.34, 0.28, 0.22]} rotation={[0.06, 0, -0.1]}>
          <Cyl r1={0.03} h={0.62} p={[0, -0.14, 0]}>{M("#6a5230")}</Cyl>
          <RB a={[0.96, 0.96, 0.05]} r={0.06} p={[0, 0.4, -0.01]}>{M(C.PANEL)}</RB>
          <mesh position={[0, 0.4, 0.02]}><planeGeometry args={[0.88, 0.88]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>}
      </group>
      {/* head */}
      <group position={[0, 2.5, 0]} rotation={[0, gaze * 0.2, tilt]}>
        <Ball r={0.52} s={[0.96, 1.04, 0.96]}>{M(C.SKIN, { roughness: 0.6, clearcoat: 0.15 })}</Ball>
        {/* bob hair: volume + side curtains + fringe */}
        <Ball r={0.56} p={[0, 0.2, -0.06]} s={[1.02, 0.88, 1.0]}>{M(C.HAIR, { roughness: 0.4, clearcoat: 0.5 })}</Ball>
        {[-1, 1].map((sd) => <RB key={sd} a={[0.18, 0.74, 0.5]} r={0.09} p={[sd * 0.47, -0.04, -0.06]} rot={[0, 0, sd * 0.06]}>{M(C.HAIR, { roughness: 0.4, clearcoat: 0.5 })}</RB>)}
        <RB a={[0.78, 0.2, 0.2]} r={0.1} p={[0, 0.34, 0.38]} rot={[0.35, 0, 0]}>{M(C.HAIR, { roughness: 0.4, clearcoat: 0.5 })}</RB>
        <Ball r={0.16} p={[0.28, 0.56, -0.02]}>{M(C.HAIR_L, { roughness: 0.4, clearcoat: 0.5 })}</Ball>
        {/* eyes with iris, pupil, highlight and lashes */}
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.2, 0.02, 0.45]}>
          <group scale={[1, Math.max(0.1, 1 - blink), 1]}>
            <Ball r={0.115} s={[1, 1.05, 0.5]}><meshStandardMaterial color="#fdfcf8" roughness={0.3} /></Ball>
            <Ball r={0.07} p={[gaze * 0.03, 0, 0.04]} s={[1, 1, 0.4]}><meshStandardMaterial color="#5b3a22" roughness={0.3} /></Ball>
            <Ball r={0.038} p={[gaze * 0.03, 0, 0.06]} s={[1, 1, 0.4]}><meshBasicMaterial color="#0a0706" /></Ball>
            <Ball r={0.018} p={[gaze * 0.03 - 0.025, 0.03, 0.075]}><meshBasicMaterial color="#ffffff" /></Ball>
          </group>
          <mesh position={[0, 0.0, 0.01]}><torusGeometry args={[0.165, 0.016, 12, 36]} />{M(C.INK, { clearcoat: 0.8 })}</mesh>
          <mesh position={[0, 0.0, 0.02]}><circleGeometry args={[0.158, 28]} /><meshPhysicalMaterial color="#cfe6ff" transparent opacity={0.1} roughness={0.05} clearcoat={1} /></mesh>
          <RB a={[0.17, 0.02, 0.02]} r={0.01} p={[sd * 0.01, 0.12, 0.05]} rot={[0, 0, sd * -0.15]}>{M(C.INK, { clearcoat: 0 })}</RB>
          <mesh position={[0, 0.2, 0.0]} rotation={[0, 0, sd * -0.2]}><torusGeometry args={[0.1, 0.014, 8, 16, Math.PI * 0.8]} />{M(C.HAIR, { clearcoat: 0 })}</mesh>
        </group>)}
        <mesh position={[0, 0.03, 0.47]}><boxGeometry args={[0.05, 0.02, 0.02]} />{M(C.INK, { clearcoat: 0 })}</mesh>
        <Ball r={0.028} p={[0, -0.07, 0.5]}>{M(C.SKIN_D, { clearcoat: 0 })}</Ball>
        <mesh position={[0, -0.2 + smile * 0.02, 0.48]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.07 + smile * 0.03, 0.013, 8, 20, Math.PI * (0.55 + smile * 0.3)]} />{M("#a1493c", { clearcoat: 0 })}</mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.33, -0.1, 0.4]} rotation={[0, sd * 0.4, 0]}><circleGeometry args={[0.07, 20]} /><meshBasicMaterial color="#e8806f" transparent opacity={0.28} /></mesh>)}
        {[-1, 1].map((sd) => <Ball key={sd} r={0.034} p={[sd * 0.5, -0.12, 0.05]}>{M(C.GOLD_L, { metalness: 0.9, roughness: 0.2 })}</Ball>)}
      </group>
    </group>
  </Shadowed></group>;
};

// ---------------- THE FREELANCER (the locked Founder, rebuilt smooth) ----------------
export const FreelancerHQ: React.FC<{ pos?: [number, number, number]; rotY?: number; scale?: number; blink?: number; mouth?: "smile" | "grin" | "flat" | "o"; bob?: number; armL?: number; armR?: number; tilt?: number; sweat?: boolean; brow?: number }> = ({ pos = [0, 0, 0], rotY = 0, scale = 1, blink = 0, mouth = "smile", bob = 0, armL = 0.2, armR = 0.2, tilt = 0, sweat = false, brow = 0 }) => <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]} scale={scale}><Shadowed>
  {[-0.17, 0.17].map((x, i) => <RB key={i} a={[0.28, 0.62, 0.3]} r={0.1} p={[x, 0.31, 0]}>{M("#233a5a")}</RB>)}
  {[-0.17, 0.17].map((x, i) => <RB key={i} a={[0.3, 0.14, 0.44]} r={0.07} p={[x, 0.07, 0.07]}>{M("#f3efe6", { roughness: 0.4 })}</RB>)}
  <RB a={[1.0, 0.98, 0.62]} r={0.26} p={[0, 1.08, 0]}>{M(C.PANEL)}</RB>
  <RB a={[0.34, 0.82, 0.06]} r={0.04} p={[0, 1.06, 0.31]}>{M("#f3efe6", { clearcoat: 0 })}</RB>
  <Ball r={0.06} p={[0.26, 1.28, 0.34]}>{M(C.GOLD, { metalness: 0.7, roughness: 0.3 })}</Ball>
  {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.58, 1.46, 0]} rotation={[0, 0, sd * (0.25 + (sd < 0 ? armL : armR))]}><RB a={[0.22, 0.72, 0.24]} r={0.1} p={[0, -0.34, 0]}>{M(C.PANEL)}</RB><Ball r={0.13} p={[0, -0.74, 0]}>{M(C.SKIN)}</Ball></group>)}
  <mesh position={[0, 1.58, 0.02]} rotation={[Math.PI / 2.1, 0, 0]}><torusGeometry args={[0.34, 0.05, 14, 32, Math.PI * 1.25]} />{M("#2a2f33")}</mesh>
  {[-1, 1].map((sd) => <Cyl key={sd} r1={0.13} h={0.12} p={[sd * 0.36, 1.5, 0.12]} rot={[0, 0, Math.PI / 2]}>{M(C.GOLD, { metalness: 0.6, roughness: 0.3 })}</Cyl>)}
  <group position={[0, 2.12, 0]} rotation={[0, 0, tilt]}>
    <Ball r={0.52} s={[0.96, 1.04, 0.96]}>{M(C.SKIN, { roughness: 0.6, clearcoat: 0.15 })}</Ball>
    <Ball r={0.545} p={[0, 0.22, -0.08]} s={[1.02, 0.82, 1.0]}>{M("#3f2c20", { roughness: 0.4, clearcoat: 0.5 })}</Ball>
    <Ball r={0.3} p={[0.08, 0.5, 0.18]} s={[1.2, 0.5, 1.0]}>{M("#5a4030", { roughness: 0.4, clearcoat: 0.5 })}</Ball>
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.2, 0.05, 0.46]}><group scale={[1, Math.max(0.1, 1 - blink), 1]}><Ball r={0.11} s={[1, 1.1, 0.45]}><meshStandardMaterial color="#fdfcf8" roughness={0.3} /></Ball><Ball r={0.066} p={[0, 0, 0.04]} s={[1, 1, 0.4]}><meshStandardMaterial color="#4a2f1c" roughness={0.3} /></Ball><Ball r={0.034} p={[0, 0, 0.06]} s={[1, 1, 0.4]}><meshBasicMaterial color="#0a0706" /></Ball><Ball r={0.016} p={[-0.022, 0.028, 0.075]}><meshBasicMaterial color="#ffffff" /></Ball></group>
      <RB a={[0.2, 0.04, 0.03]} r={0.015} p={[0, 0.16 + brow * 0.03, 0.04]} rot={[0, 0, sd * -0.1]}>{M("#2a1c14", { clearcoat: 0 })}</RB></group>)}
    <Ball r={0.032} p={[0, -0.06, 0.5]}>{M(C.SKIN_D, { clearcoat: 0 })}</Ball>
    {mouth === "grin" ? <RB a={[0.3, 0.1, 0.04]} r={0.04} p={[0, -0.22, 0.46]}><meshBasicMaterial color="#fffaf2" /></RB>
      : mouth === "flat" ? <RB a={[0.2, 0.025, 0.03]} r={0.012} p={[0, -0.22, 0.48]}><meshBasicMaterial color="#8a3d33" /></RB>
      : mouth === "o" ? <Ball r={0.06} p={[0, -0.23, 0.47]} s={[1, 1.2, 0.4]}><meshBasicMaterial color="#5a1c18" /></Ball>
      : <mesh position={[0, -0.2, 0.47]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.1, 0.014, 8, 20, Math.PI * 0.8]} />{M("#a1493c", { clearcoat: 0 })}</mesh>}
    {sweat && <Ball r={0.05} p={[0.46, 0.3, 0.2]} s={[0.8, 1.2, 0.8]}><meshPhysicalMaterial color="#9fdcf0" roughness={0.05} clearcoat={1} transparent opacity={0.85} /></Ball>}
  </group>
</Shadowed></group>;

// ---------------- THE DECK ----------------
const windowTex = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, "#070a0e"); sky.addColorStop(0.5, "#141a21"); sky.addColorStop(0.8, "#26364a"); sky.addColorStop(1, "#5a5a4a"); g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(233,237,241,${0.12 + (i % 5) * 0.08})`; g.beginPath(); g.arc((i * 193) % 2048, (i * 107) % 440, 1.6 + (i % 3) * 0.6, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = 100 + i * 170, y = 620 + (i % 3) * 60, gr = g.createRadialGradient(x, y, 20, x, y, 380); gr.addColorStop(0, "rgba(120,140,165,0.18)"); gr.addColorStop(1, "rgba(120,140,165,0)"); g.fillStyle = gr; g.fillRect(0, 200, 2048, 800); }
  const glow = g.createLinearGradient(0, 760, 0, 880); glow.addColorStop(0, "rgba(224,189,104,0)"); glow.addColorStop(1, "rgba(224,189,104,0.35)"); g.fillStyle = glow; g.fillRect(0, 760, 2048, 120);
  g.fillStyle = "#06090d"; g.fillRect(0, 860, 2048, 164);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) { const k = i / 17, y = 876 + k * 128, x = 1024 + (r ? 1 : -1) * (60 + k * k * 760); g.fillStyle = "#e0bd68"; g.beginPath(); g.arc(x, y, 3 + k * 8, 0, 7); g.fill(); g.fillStyle = "rgba(224,189,104,0.25)"; g.beginPath(); g.arc(x, y, 8 + k * 16, 0, 7); g.fill(); }
  g.fillStyle = "#06090d"; g.fillRect(280, 680, 44, 180); g.fillRect(256, 656, 92, 36); g.fillStyle = "#e0bd68"; g.fillRect(268, 668, 68, 12);
  for (let i = 0; i < 9; i++) g.fillRect(1400 + i * 68, 780 - (i % 3) * 32, 56, 100 + (i % 3) * 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const consoleTex = (title: string, col: string) => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#06101a"; g.fillRect(0, 0, 512, 256); g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha = 0.9; g.strokeRect(10, 10, 492, 236); g.fillStyle = col; g.font = "bold 28px 'Courier New', monospace"; g.fillText(title, 28, 56); g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) g.fillRect(28, 90 + i * 30, 120 + ((i * 97) % 280), 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const Seat: React.FC<{ pos: [number, number, number]; rotY?: number; trim: string; scale?: number }> = ({ pos, rotY = 0, trim, scale = 1 }) => <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
  <RB a={[1.5, 0.5, 1.4]} r={0.2} p={[0, 0.3, 0]}>{M(C.PANEL, { roughness: 0.7 })}</RB>
  <RB a={[1.5, 1.5, 0.34]} r={0.2} p={[0, 1.15, -0.62]}>{M(C.PANEL, { roughness: 0.7 })}</RB>
  <RB a={[0.9, 0.34, 0.38]} r={0.14} p={[0, 1.96, -0.62]}>{M(C.PANEL, { roughness: 0.7 })}</RB>
  <RB a={[1.52, 0.1, 0.06]} r={0.03} p={[0, 0.5, 0.71]}><meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={0.3} /></RB>
  <Cyl r1={0.22} h={0.2} p={[0, 0.0, 0]}>{M("#0a0f18")}</Cyl>
</group>;
export const GlassCardHQ: React.FC<{ pos: [number, number, number]; w?: number; head: string; tag: string; lines: { t: string; c?: string }[] }> = ({ pos, w = 6.6, head, tag, lines }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 1536; c.height = 960; const g = c.getContext("2d")!; g.scale(1.5, 1.5);
    const rr = (x: number, y: number, ww: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + h, r); g.arcTo(x + ww, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
    g.fillStyle = "#10151b"; rr(8, 8, 1008, 624, 40); g.fill(); g.strokeStyle = "rgba(233,237,241,0.22)"; g.lineWidth = 3; rr(8, 8, 1008, 624, 40); g.stroke();
    g.fillStyle = "#4fb58e"; g.beginPath(); g.arc(70, 76, 12, 0, 7); g.fill(); g.fillStyle = "#e9edf1"; g.font = "600 40px Inter, Arial, sans-serif"; g.fillText(head, 100, 90); g.fillStyle = "#a3aebb"; g.font = "28px Inter, Arial, sans-serif"; g.fillText("simulation", 420, 90);
    g.strokeStyle = "rgba(224,189,104,0.7)"; rr(730, 44, 260, 56, 28); g.stroke(); g.fillStyle = "#e0bd68"; g.font = "600 26px Inter, Arial, sans-serif"; g.fillText(tag, 752, 80);
    g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(40, 130, 944, 2);
    lines.forEach((l, i) => { g.fillStyle = l.c || "#c3ccd6"; g.font = (i === 0 ? "600 28px" : "34px") + " Inter, Arial, sans-serif"; g.fillText(l.t, 50, 200 + i * 78); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [head, tag, lines.map((l) => l.t).join("|")]);
  return <mesh position={pos}><planeGeometry args={[w, w * 0.625]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>;
};
export const DeckHQ: React.FC = () => {
  const win = useMemo(windowTex, []), c1 = useMemo(() => consoleTex("RANK", "#6ee05a"), []), c2 = useMemo(() => consoleTex("BID", "#e9edf1"), []), c3 = useMemo(() => consoleTex("PAX", "#e0bd68"), []);
  const leds = useMemo(() => { const p: number[] = []; for (let i = 0; i < 40; i++) p.push(-6 + i * 0.3, 7.2 + (i % 2) * 0.1, -3.2); return new Float32Array(p); }, []);
  return <group>
    <mesh position={[0, -0.15, 0]} receiveShadow><boxGeometry args={[20, 0.3, 12]} /><meshPhysicalMaterial color="#10151b" roughness={0.38} metalness={0.15} clearcoat={0.6} clearcoatRoughness={0.3} /></mesh>
    {[3.7, -3.2].map((z, i) => <mesh key={i} position={[0, 0.012, z]}><boxGeometry args={[20, 0.02, 0.1]} />{EM(C.GOLD, 0.7)}</mesh>)}
    <mesh position={[0, 4.4, -6.2]}><planeGeometry args={[24, 12]} /><meshBasicMaterial map={win} toneMapped={false} /></mesh>
    <mesh position={[0, 4.4, -6.15]}><boxGeometry args={[24.6, 0.4, 0.1]} />{M(C.INK)}</mesh>
    {[-9, -3, 3, 9].map((x, i) => <mesh key={i} position={[x, 4.4, -6.1]}><boxGeometry args={[0.22, 12, 0.12]} />{M(C.INK)}</mesh>)}
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[leds, 3]} /></bufferGeometry><pointsMaterial color="#e0bd68" size={0.1} sizeAttenuation /></points>
    {[[-6.2, -0.5, c2], [6.2, 0.5, c1]].map(([x, r, tx], i) => <group key={i} position={[x as number, 0, -2.2]} rotation={[0, -(r as number), 0]}><RB a={[2.6, 1.4, 1.0]} r={0.14} p={[0, 0.7, 0]}>{M(C.PANEL)}</RB><mesh position={[0, 1.55, 0.25]} rotation={[-0.4, 0, 0]}><planeGeometry args={[2.3, 1.15]} /><meshBasicMaterial map={tx as THREE.Texture} toneMapped={false} /></mesh></group>)}
    <group position={[0, 0, -4.7]}><RB a={[3.2, 1.0, 0.8]} r={0.12} p={[0, 0.5, 0]}>{M(C.PANEL)}</RB><mesh position={[0, 1.15, 0.1]} rotation={[-0.35, 0, 0]}><planeGeometry args={[2.6, 0.9]} /><meshBasicMaterial map={c3} toneMapped={false} /></mesh></group>
    <Seat pos={[-3.3, 0, 0.3]} rotY={0.25} trim={C.BONE} /><Seat pos={[3.3, 0, 0.3]} rotY={-0.25} trim={C.UW} />
    <group position={[0, 0.45, -2.2]}><Seat pos={[0, 0, 0]} trim={C.GOLD} scale={1.05} /></group>
    {[-1, 0, 1].map((k) => <mesh key={k} position={[k * 1.1, 0.012, 2.6]}><boxGeometry args={[0.5, 0.02, 1.6]} /><meshStandardMaterial color="#f3efe6" emissive="#f3efe6" emissiveIntensity={0.1} /></mesh>)}
    <ContactShadows position={[0, 0.02, 0]} opacity={0.55} scale={22} blur={2.4} far={4} resolution={1024} color="#000000" />
  </group>;
};
export const LightsHQ: React.FC = () => <>
  <hemisphereLight args={["#9fb2c8", "#10151b", 0.95]} />
  <directionalLight position={[-5, 10, 8]} intensity={2.4} color="#eef2f7" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-6} shadow-camera-near={1} shadow-camera-far={40} shadow-bias={-0.0004} shadow-normalBias={0.03} />
  <directionalLight position={[7, 5, -5]} intensity={1.6} color="#e0bd68" />
  <directionalLight position={[6, 3, 7]} intensity={0.8} color="#a9c7ff" />
  <pointLight position={[0, 4, 4]} intensity={16} color="#dfe7f0" distance={16} /><pointLight position={[0, 1.6, -4]} intensity={2.5} color="#e0bd68" distance={10} />
  <fog attach="fog" args={["#0a0e12", 20, 46]} />
</>;
