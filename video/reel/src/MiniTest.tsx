import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { WrappedClaudeLP, FounderLP, Lighting, Rig, World } from "./Mini3D";

const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// four look-test shots; each: camera, look-at, caption
type Shot = { a: number; b: number; cam: [number, number, number]; look: [number, number, number]; fov: number; cap: string };
const SHOTS: Shot[] = [
  { a: 0, b: 2.4, cam: [-1.4, 1.9, 4.4], look: [-1.1, 1.6, 0], fov: 34, cap: "Antheon. What model are you running?" },
  { a: 2.4, b: 4.6, cam: [1.8, 1.4, 3.8], look: [1.1, 1.0, 0.2], fov: 34, cap: "Proprietary." },
  { a: 4.6, b: 7.2, cam: [0, 2.0, 9], look: [0, 1.2, 0], fov: 38, cap: "...Antheon." },
  { a: 7.2, b: 9.6, cam: [1.2, 1.2, 3.2], look: [1.1, 1.0, 0.2], fov: 32, cap: "...Claude." },
];

export const MiniTest: React.FC<{ still?: number }> = ({ still }) => {
  const f = useCurrentFrame(); const t = still !== undefined ? still : f / 30;
  const idx = SHOTS.findIndex((s) => t >= s.a && t < s.b); const s = SHOTS[idx < 0 ? SHOTS.length - 1 : idx];
  const k = (t - s.a) / (s.b - s.a);
  const cam: [number, number, number] = [s.cam[0] + Math.sin(t * 0.6) * 0.12 + (k - 0.5) * 0.3, s.cam[1] + Math.cos(t * 0.5) * 0.05, s.cam[2] - k * 0.25];
  const talkF = t < 2.2 ? Math.abs(Math.sin(t * 11)) : 0, talkA = (t >= 2.2 && t < 4.6) || t >= 7.0 ? Math.abs(Math.sin(t * 9)) : 0;
  const blinkF = (t % 3.1) < 0.12 ? 1 : 0;
  const shock = t >= 4.6 && t < 7.0;
  return <AbsoluteFill style={{ background: "#07091c" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 38 }} gl={{ antialias: true }}>
      <Lighting />
      <Rig cam={cam} look={s.look} fov={s.fov} />
      <World t={t} />
      <FounderLP pos={[-1.2, 0.0, 0]} rotY={0.35} bob={Math.sin(t * 2) * 0.03} brow={shock ? 2 : 1} eyeScale={shock ? 1.35 : 1} blink={blinkF} mouth={shock ? "flat" : talkF > 0.4 ? "grin" : "smile"} sweat={shock} armL={shock ? 0.9 : 0.2} armR={shock ? -0.9 : -0.2} headTilt={shock ? -0.08 : 0} />
      <WrappedClaudeLP pos={[1.15, 0.0, 0.2]} rotY={-0.45} squash={talkA * 0.06} hop={t >= 2.4 && t < 4.6 ? Math.abs(Math.sin(t * 6)) * 0.05 : 0} eye={t >= 7.2 ? "blank" : shock ? "wide" : t >= 2.4 ? "smug" : "calm"} wrapLift={t >= 4.6 ? Math.min(1, (t - 4.6) * 1.4) * 0.9 : 0} wrapTilt={t >= 4.6 ? 0.12 : 0.03} blink={(t + 1.3) % 3.4 < 0.12 ? 1 : 0} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 360, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 46, lineHeight: 1.15, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>{s.cap}</div>
  </AbsoluteFill>;
};
