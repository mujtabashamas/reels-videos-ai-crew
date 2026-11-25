import React, { useMemo } from "react";
import * as THREE from "three";

// 3D characters built from code (no video model, no per-clip credits): Antheon (calm, evil assistant) and the hype Founder.
const GOLD = "#d69a2d", GOLD_L = "#f0c25a", TEAL = "#0a7a80", TEAL_D = "#06464b", TEAL_L = "#35c3c0", NAVY = "#0d171e", SKIN = "#c98b5e", SKIN_D = "#a96f46", HAIR = "#17110f", HOOD = "#0a8a8c";

const mat = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => <meshPhysicalMaterial color={color} roughness={0.35} metalness={0.05} clearcoat={0.6} clearcoatRoughness={0.25} {...o} />;

// clip a polygon (circle) against the half-plane y > m*x + c  (Sutherland-Hodgman) -> eyelid shape
const lidShape = (r: number, c: number, m: number) => {
  const pts: THREE.Vector2[] = Array.from({ length: 40 }, (_, i) => new THREE.Vector2(Math.cos((i / 40) * Math.PI * 2) * r, Math.sin((i / 40) * Math.PI * 2) * r));
  const inside = (p: THREE.Vector2) => p.y - m * p.x - c >= 0;
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) { const fa = a.y - m * a.x - c, fb = b.y - m * b.x - c, t = fa / (fa - fb); out.push(new THREE.Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); }
  }
  return out.length > 2 ? new THREE.ShapeGeometry(new THREE.Shape(out)) : null;
};

export type AMouth3 = "smirk" | "grin" | "o" | "flat" | "sweet";
export const Antheon3D: React.FC<{
  pos?: [number, number, number]; scale?: number; rotY?: number; bob?: number; lid?: number; slant?: number; red?: boolean; wide?: boolean; mouth?: AMouth3; look?: [number, number]; handL?: number; handR?: number; horn?: number; tilt?: number; talk?: number;
}> = ({ pos = [0, 0, 0], scale = 1, rotY = 0, bob = 0, lid = 0.45, slant = 0.35, red = false, wide = false, mouth = "smirk", look = [0, 0], handL = 0, handR = 0, horn = 0, tilt = 0, talk = 0 }) => {
  const R = 0.15;
  const lidGeo = useMemo(() => lidShape(R, R * (1 - 2 * Math.min(lid, 1)), slant), [lid, slant]);
  const smirk = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.14, -0.015, 0), new THREE.Vector3(-0.04, -0.035, 0), new THREE.Vector3(0.07, -0.025, 0), new THREE.Vector3(0.16, 0.035, 0)]), 20, 0.012, 8), []);
  const sweet = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.13, 0.02, 0), new THREE.Vector3(0, -0.04, 0), new THREE.Vector3(0.13, 0.02, 0)]), 20, 0.012, 8), []);
  const grinGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.17, 0.02); s.quadraticCurveTo(0, -0.17, 0.17, 0.02); s.quadraticCurveTo(0, -0.03, -0.17, 0.02); return new THREE.ShapeGeometry(s); }, []);
  const iris = red ? "#e8501c" : "#1c4d5a";
  const mouthEl = () => {
    if (mouth === "grin") return <group><mesh geometry={grinGeo}><meshBasicMaterial color="#05090c" /></mesh><mesh position={[0, -0.04, 0.002]}><boxGeometry args={[0.22, 0.03, 0.002]} /><meshBasicMaterial color="#fff" /></mesh><mesh geometry={grinGeo} scale={[1.08, 1.12, 1]} position={[0, 0.002, -0.002]}><meshBasicMaterial color={GOLD} /></mesh></group>;
    if (mouth === "o") return <group><mesh><circleGeometry args={[0.045 + talk * 0.03, 24]} /><meshBasicMaterial color="#05090c" /></mesh><mesh position={[0, 0, -0.002]}><circleGeometry args={[0.058 + talk * 0.03, 24]} /><meshBasicMaterial color={GOLD} /></mesh></group>;
    if (mouth === "flat") return <mesh position={[0, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.011, 0.22, 4, 8]} />{mat(GOLD, { metalness: 0.7, roughness: 0.25 })}</mesh>;
    return <mesh geometry={mouth === "sweet" ? sweet : smirk}>{mat(GOLD, { metalness: 0.7, roughness: 0.25 })}</mesh>;
  };
  const hand = (side: number, dy: number) => <group position={[side * 0.66, 0.1 + dy, 0.05]} rotation={[0, 0, side * -0.25]}>
    <mesh><sphereGeometry args={[0.12, 20, 16]} />{mat(GOLD, { metalness: 0.8, roughness: 0.22 })}</mesh>
    {[-0.07, -0.02, 0.03, 0.08].map((x, i) => <mesh key={i} position={[x * side, 0.12 + (i === 1 || i === 2 ? 0.02 : 0), 0]}><capsuleGeometry args={[0.028, 0.07, 4, 8]} />{mat(GOLD, { metalness: 0.8, roughness: 0.22 })}</mesh>)}
    <mesh position={[side * -0.12, 0.02, 0.02]} rotation={[0, 0, side * 0.9]}><capsuleGeometry args={[0.028, 0.06, 4, 8]} />{mat(GOLD, { metalness: 0.8, roughness: 0.22 })}</mesh>
  </group>;
  return <group position={[pos[0], pos[1] + bob, pos[2]]} scale={scale} rotation={[0, rotY, tilt]}>
    {/* body */}
    <mesh position={[0, 0.0, 0]}><capsuleGeometry args={[0.52, 0.82, 16, 40]} />{mat(TEAL, { metalness: 0.35, roughness: 0.2, clearcoat: 1 })}</mesh>
    {/* dark lower body wrap */}
    <mesh position={[0, -0.36, 0]}><capsuleGeometry args={[0.525, 0.3, 16, 40]} />{mat(TEAL_D, { metalness: 0.3, roughness: 0.25 })}</mesh>
    {/* belly gold ring */}
    <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.53, 0.032, 16, 64]} />{mat(GOLD, { metalness: 0.85, roughness: 0.2 })}</mesh>
    {/* name badge */}
    <mesh position={[0, -0.42, 0.5]} rotation={[0.12, 0, 0]}><boxGeometry args={[0.3, 0.09, 0.025]} />{mat(GOLD, { metalness: 0.8, roughness: 0.25 })}</mesh>
    {[-0.09, -0.03, 0.03, 0.09].map((x, i) => <mesh key={i} position={[x, -0.42, 0.515]}><boxGeometry args={[0.035, 0.035, 0.01]} />{mat("#0d171e")}</mesh>)}
    {/* face plate */}
    <mesh position={[0, 0.3, 0.4]} scale={[0.46, 0.44, 0.16]}><sphereGeometry args={[1, 40, 32]} />{mat("#0b161d", { roughness: 0.15, clearcoat: 1, metalness: 0.2 })}</mesh>
    {/* eye */}
    <group position={[look[0] * 0.01, 0.34 + look[1] * 0.01, 0.585]}>
      <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.185, 0.038, 20, 60]} />{mat(GOLD, { metalness: 0.9, roughness: 0.18 })}</mesh>
      <mesh position={[0, 0, -0.008]}><circleGeometry args={[0.152, 40]} />{mat(wide ? "#ffffff" : iris, { roughness: 0.2 })}</mesh>
      <mesh position={[look[0] * 0.02, look[1] * 0.02, 0.002]}><boxGeometry args={[wide ? 0.06 : 0.022, wide ? 0.06 : 0.17, 0.004]} /><meshBasicMaterial color={wide ? "#05121a" : red ? "#ffd27a" : "#f0c25a"} /></mesh>
      <mesh position={[-0.05, 0.05, 0.006]}><circleGeometry args={[0.018, 12]} /><meshBasicMaterial color="#fff" /></mesh>
      {lidGeo && <mesh geometry={lidGeo} position={[0, 0, 0.012]}>{mat(TEAL_D, { roughness: 0.3 })}</mesh>}
    </group>
    {/* mouth */}
    <group position={[0, 0.08, 0.55]} rotation={[-0.05, 0, 0]}>{mouthEl()}</group>
    {/* antenna + horns */}
    <mesh position={[0, 0.98, 0]}><cylinderGeometry args={[0.035, 0.05, 0.22, 12]} />{mat(TEAL_D)}</mesh>
    <mesh position={[-0.13 - horn * 0.02, 1.16, 0]} rotation={[0, 0, 0.55 + horn * 0.1]}><coneGeometry args={[0.045, 0.3, 14]} />{mat(GOLD, { metalness: 0.85, roughness: 0.2 })}</mesh>
    <mesh position={[0.13 + horn * 0.02, 1.16, 0]} rotation={[0, 0, -0.55 - horn * 0.1]}><coneGeometry args={[0.045, 0.3, 14]} />{mat(GOLD, { metalness: 0.85, roughness: 0.2 })}</mesh>
    {/* hands */}
    {hand(-1, handL)}{hand(1, handR)}
  </group>;
};

export type FMouth3 = "smile" | "grin" | "o" | "frown" | "flat" | "talk";
export const Founder3D: React.FC<{
  pos?: [number, number, number]; scale?: number; rotY?: number; bob?: number; brow?: number; browTilt?: number; blink?: number; wide?: boolean; mouth?: FMouth3; talk?: number; look?: number; armL?: number; armR?: number; sweat?: boolean; tilt?: number; headTilt?: number;
}> = ({ pos = [0, 0, 0], scale = 1, rotY = 0, bob = 0, brow = 0, browTilt = 0, blink = 0, wide = false, mouth = "smile", talk = 0, look = 0, armL = 0.25, armR = -0.25, sweat = false, tilt = 0, headTilt = 0 }) => {
  const mouthDark = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.16, 0.02); s.quadraticCurveTo(0, -0.2, 0.16, 0.02); s.quadraticCurveTo(0, 0.06, -0.16, 0.02); return new THREE.ShapeGeometry(s); }, []);
  const smileGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.12, 0.03, 0), new THREE.Vector3(0, -0.04, 0), new THREE.Vector3(0.12, 0.03, 0)]), 20, 0.014, 8), []);
  const frownGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.11, -0.03, 0), new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0.11, -0.03, 0)]), 20, 0.014, 8), []);
  const mouthEl = () => {
    if (mouth === "grin") return <group><mesh geometry={mouthDark}><meshBasicMaterial color="#3a0f12" /></mesh><mesh position={[0, -0.005, 0.002]} scale={[0.92, 0.35, 1]}><planeGeometry args={[0.32, 0.12]} /><meshBasicMaterial color="#fff" /></mesh></group>;
    if (mouth === "o") return <group><mesh><circleGeometry args={[0.07 + talk * 0.02, 24]} /><meshBasicMaterial color="#3a0f12" /></mesh><mesh position={[0, -0.025, 0.002]}><circleGeometry args={[0.035, 16]} /><meshBasicMaterial color="#c0504f" /></mesh></group>;
    if (mouth === "talk") return <group><mesh scale={[1, 0.3 + talk * 0.9, 1]}><circleGeometry args={[0.1, 24]} /><meshBasicMaterial color="#3a0f12" /></mesh></group>;
    if (mouth === "flat") return <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.014, 0.2, 4, 8]} /><meshBasicMaterial color="#8a3b32" /></mesh>;
    if (mouth === "frown") return <mesh geometry={frownGeo}><meshBasicMaterial color="#8a3b32" /></mesh>;
    return <mesh geometry={smileGeo}><meshBasicMaterial color="#8a3b32" /></mesh>;
  };
  const eye = (side: number) => <group position={[side * 0.2, 0.06, 0.4]}>
    <mesh scale={[1, Math.max(0.08, 1 - blink), 0.5]}><sphereGeometry args={[wide ? 0.115 : 0.1, 24, 18]} />{mat("#ffffff", { roughness: 0.2 })}</mesh>
    {blink < 0.6 && <><mesh position={[look * 0.03, 0, 0.052]} scale={[1, Math.max(0.08, 1 - blink), 1]}><circleGeometry args={[wide ? 0.05 : 0.06, 20]} /><meshBasicMaterial color="#5a3820" /></mesh>
      <mesh position={[look * 0.03, 0, 0.054]} scale={[1, Math.max(0.08, 1 - blink), 1]}><circleGeometry args={[0.03, 16]} /><meshBasicMaterial color="#0b0705" /></mesh>
      <mesh position={[look * 0.03 + 0.02, 0.025, 0.056]}><circleGeometry args={[0.014, 10]} /><meshBasicMaterial color="#fff" /></mesh></>}
  </group>;
  const armEl = (side: number, a: number) => <group position={[side * 0.52, 0.16, 0]} rotation={[0, 0, side * (0.2 + a)]}>
    <mesh position={[0, -0.28, 0]}><capsuleGeometry args={[0.12, 0.36, 8, 18]} />{mat(HOOD, { roughness: 0.6, clearcoat: 0.1 })}</mesh>
    <mesh position={[0, -0.58, 0]}><sphereGeometry args={[0.115, 18, 14]} />{mat(SKIN, { roughness: 0.5, clearcoat: 0.2 })}</mesh>
  </group>;
  return <group position={[pos[0], pos[1] + bob, pos[2]]} scale={scale} rotation={[0, rotY, tilt]}>
    {/* torso: oversized teal hoodie */}
    <mesh position={[0, -0.5, 0]}><capsuleGeometry args={[0.46, 0.5, 12, 30]} />{mat(HOOD, { roughness: 0.65, clearcoat: 0.08 })}</mesh>
    <mesh position={[0, -0.12, -0.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.1, 14, 36]} />{mat("#07666a", { roughness: 0.7, clearcoat: 0.05 })}</mesh>
    {/* chest logo: gold hexagon */}
    <mesh position={[0, -0.5, 0.455]}><ringGeometry args={[0.1, 0.14, 6]} />{mat(GOLD, { metalness: 0.8, roughness: 0.25 })}</mesh>
    <mesh position={[0, -0.5, 0.456]} rotation={[0, 0, Math.PI / 6]}><circleGeometry args={[0.04, 3]} />{mat(GOLD_L, { metalness: 0.8, roughness: 0.25 })}</mesh>
    {/* strings */}
    {[-0.07, 0.07].map((x, i) => <mesh key={i} position={[x, -0.34, 0.45]}><capsuleGeometry args={[0.012, 0.2, 4, 8]} />{mat("#e8e8e8")}</mesh>)}
    {armEl(-1, armL)}{armEl(1, -armR)}
    {/* headphones round neck */}
    <mesh position={[0, -0.08, 0.02]} rotation={[Math.PI / 2.2, 0, 0]}><torusGeometry args={[0.31, 0.03, 12, 40, Math.PI * 1.15]} />{mat("#2a2f33", { roughness: 0.4 })}</mesh>
    {[-1, 1].map((s) => <group key={s} position={[s * 0.3, -0.1, 0.12]} rotation={[0, s * 0.5, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.09, 24]} />{mat("#2a2f33", { roughness: 0.4 })}</mesh><mesh position={[s * 0.048, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.02, 24]} />{mat(GOLD, { metalness: 0.85, roughness: 0.2 })}</mesh></group>)}
    {/* head */}
    <group position={[0, 0.5, 0]} rotation={[0, 0, headTilt]}>
      <mesh scale={[1, 1.05, 0.95]}><sphereGeometry args={[0.5, 40, 32]} />{mat(SKIN, { roughness: 0.5, clearcoat: 0.25 })}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, 0, 0]} scale={[0.5, 1, 0.6]}><sphereGeometry args={[0.1, 14, 12]} />{mat(SKIN_D, { roughness: 0.6 })}</mesh>)}
      {/* hair: swept-up quiff built from tapered shapes */}
      <mesh position={[0, 0.28, -0.02]} scale={[1.02, 0.8, 1.02]}><sphereGeometry args={[0.5, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62]} />{mat(HAIR, { roughness: 0.3, clearcoat: 0.8 })}</mesh>
      <mesh position={[0.02, 0.66, 0.0]} rotation={[0.3, 0, -0.12]} scale={[0.58, 0.34, 0.5]}><sphereGeometry args={[0.5, 32, 24]} />{mat(HAIR, { roughness: 0.28, clearcoat: 0.9 })}</mesh>
      <mesh position={[0.1, 0.8, 0.14]} rotation={[0.5, 0, -0.35]} scale={[0.4, 0.26, 0.36]}><sphereGeometry args={[0.5, 28, 20]} />{mat(HAIR, { roughness: 0.28, clearcoat: 0.9 })}</mesh>
      <mesh position={[-0.16, 0.74, 0.1]} rotation={[0.4, 0, 0.45]} scale={[0.28, 0.2, 0.3]}><sphereGeometry args={[0.5, 24, 18]} />{mat(HAIR, { roughness: 0.28, clearcoat: 0.9 })}</mesh>
      <mesh position={[0.3, 0.84, 0.02]} rotation={[0, 0, -0.9]} scale={[0.14, 0.34, 0.16]}><coneGeometry args={[0.5, 1, 20]} />{mat(HAIR, { roughness: 0.28, clearcoat: 0.9 })}</mesh>
      {/* eyes */}
      {eye(-1)}{eye(1)}
      {/* brows */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.2, 0.22 + brow * 0.05, 0.42]} rotation={[0, 0, s * (0.15 - browTilt) * -1 + 0]}><capsuleGeometry args={[0.028, 0.18, 4, 10]} />{mat(HAIR, { roughness: 0.4 })}</mesh>).map((m, i) => React.cloneElement(m, { rotation: [0, 0, (i === 0 ? 1 : -1) * (0.12 + browTilt) + Math.PI / 2] }))}
      {/* nose */}
      <mesh position={[0, -0.04, 0.47]} scale={[1, 0.9, 1]}><sphereGeometry args={[0.058, 16, 12]} />{mat(SKIN_D, { roughness: 0.5 })}</mesh>
      {/* mouth */}
      <group position={[0, -0.2, 0.455]} rotation={[-0.05, 0, 0]}>{mouthEl()}</group>
      {sweat && <mesh position={[0.46, 0.28, 0.2]} scale={[0.7, 1.1, 0.7]}><sphereGeometry args={[0.05, 14, 12]} />{mat("#7fd4ee", { transmission: 0.1, roughness: 0.1 })}</mesh>}
    </group>
  </group>;
};
