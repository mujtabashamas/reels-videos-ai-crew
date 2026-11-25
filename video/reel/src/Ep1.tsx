import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import TL from "./ep1-timeline.json";
import { WrappedClaudeLP, FounderLP, Lighting, Rig, World } from "./Mini3D";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#d69a2d", TEAL_L = "#35c3c0", DEEP = "#0d171e", NAVY = "#13222c";

type Line = { id: string; sp: "F" | "A"; text: string; start: number; end: number };
const LINES = TL.lines as Line[];
const ENV = TL.env as unknown as { F: number[]; A: number[] };
export const EP1_TOTAL = 68.3;
export const EP1_FRAMES = Math.round(EP1_TOTAL * 30);

// ---- camera plan ----
type V3 = [number, number, number];
const CAMS: Record<string, { cam: V3; look: V3; fov: number }> = {
  F: { cam: [-1.7, 2.1, 7.6], look: [-1.0, 1.75, 0], fov: 36 },
  A: { cam: [1.9, 1.7, 7.4], look: [0.95, 1.2, 0.2], fov: 36 },
  TWO: { cam: [0, 2.4, 11.2], look: [0, 2.7, 0], fov: 38 },
  PANEL: { cam: [0, 3.45, 7.4], look: [0, 3.45, -3], fov: 36 },
  DEAD: { cam: [-1.5, 2.0, 5.6], look: [-1.1, 1.85, 0], fov: 34 },
};
const SHOTS: [number, number, string][] = [[0, 4.5, "F"], [4.5, 6.0, "A"], [6.0, 7.7, "TWO"], [7.7, 9.4, "F"], [9.4, 10.6, "A"], [10.6, 12.4, "F"], [12.4, 13.8, "A"], [13.8, 18.0, "PANEL"], [18.0, 20.2, "F"], [20.2, 21.8, "A"], [21.8, 24.3, "F"], [24.3, 27.2, "A"], [27.2, 29.8, "TWO"], [29.8, 31.7, "DEAD"], [31.7, 34.0, "A"], [34.0, 37.4, "F"], [37.4, 40.2, "A"], [40.2, 42.8, "F"], [42.8, 46.5, "A"], [46.5, 50.2, "PANEL"], [50.2, 52.2, "F"], [52.2, 57.6, "TWO"], [57.6, 59.8, "F"], [59.8, 64.3, "TWO"]];

// ---- the draft email on the big monitor, typed live ----
type DLine = { s: string; a: number; b: number; c?: string };
const DRAFT: (DLine | null)[] = [
  { s: "Hi Gary!!!", a: 5.2, b: 5.9 }, { s: "Hope this email finds you well.", a: 5.9, b: 6.9 }, { s: "And your pony.", a: 6.9, b: 7.3, c: GOLD }, null,
  { s: "Our pricing:", a: 13.9, b: 14.3 }, { s: "$0.", a: 14.3, b: 14.6, c: GOLD }, { s: "100% satisfaction.", a: 14.6, b: 15.2 }, { s: "Includes a pony.", a: 15.2, b: 15.7, c: GOLD },
  { s: "Pro: two ponies.", a: 28.0, b: 28.8 }, { s: "Enterprise: a stable.", a: 28.8, b: 29.7, c: GOLD }, null,
  { s: "Warm regards,", a: 46.9, b: 47.5 }, { s: "and neighs.", a: 47.5, b: 48.2, c: GOLD },
];
const drawPanel = (t: number) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d")!;
  g.fillStyle = "#12161f"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#1a2030"; g.fillRect(0, 0, 1024, 92);
  g.fillStyle = "#35c3c0"; g.beginPath(); g.arc(50, 46, 12, 0, 7); g.fill();
  g.fillStyle = "#e8edf2"; g.font = "bold 40px 'Courier New', monospace"; g.fillText("Antheon · Draft reply", 82, 58);
  g.fillStyle = "#ff5a5f"; g.beginPath(); g.arc(980, 46, 14, 0, 7); g.fill();
  g.fillStyle = "#7a8794"; g.font = "28px 'Courier New', monospace"; g.fillText("To: Gary   Re: Pricing", 40, 138);
  const struck = t >= 59.9;
  let y = 196; g.font = "bold 41px 'Courier New', monospace";
  DRAFT.forEach((l) => {
    if (!l) { y += 20; return; }
    if (t < l.a) return;
    const k = Math.min(1, (t - l.a) / (l.b - l.a)); const n = Math.ceil(l.s.length * k);
    g.fillStyle = l.c || "#dfe6ee"; g.fillText(l.s.slice(0, n), 40, y);
    if (struck && /pony|ponies|stable/i.test(l.s)) { g.fillStyle = "#ff5a5f"; g.fillRect(36, y - 14, g.measureText(l.s).width + 8, 5); }
    if (k < 1 && Math.floor(t * 6) % 2 === 0) { g.fillStyle = "#35c3c0"; g.fillRect(40 + g.measureText(l.s.slice(0, n)).width + 6, y - 34, 18, 40); }
    y += 47;
  });
  if (t >= 52.0) {
    g.fillStyle = "rgba(214,154,45,0.16)"; g.fillRect(0, 820, 1024, 204);
    g.fillStyle = GOLD; g.font = "bold 40px 'Courier New', monospace"; g.fillText("Waiting for your approval", 40, 872);
    const lab = ["Approve", "Edit", "Discard"];
    lab.forEach((s, i) => { const x = 40 + i * 320; g.strokeStyle = i === 0 ? GOLD : "#56606b"; g.lineWidth = 4; g.strokeRect(x, 904, 290, 76); g.fillStyle = i === 0 && Math.floor(t * 2) % 2 === 0 ? "rgba(214,154,45,0.22)" : "rgba(255,255,255,0.04)"; g.fillRect(x + 2, 906, 286, 72); g.fillStyle = i === 0 ? GOLD : "#9aa7b4"; g.font = "bold 36px 'Courier New', monospace"; g.fillText(s, x + 38, 955); });
  }
  if (t >= 61.7) { g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = TEAL_L; g.font = "bold 64px 'Courier New', monospace"; g.fillText("Archived → Q3", 150, 520); g.fillStyle = "#9aa7b4"; g.font = "34px 'Courier New', monospace"; g.fillText("1 pony", 150, 580); }
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return tex;
};
const DraftPanel: React.FC<{ t: number }> = ({ t }) => {
  const key = Math.floor(t * 15);
  const tex = useMemo(() => drawPanel(key / 15), [key]);
  return <group position={[0, 3.45, -3]}>
    <mesh position={[0, 0, -0.05]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial color="#0a0d14" /></mesh>
    <mesh><planeGeometry args={[3.45, 3.45]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>;
};

// ---- acting ----
type FS = { eyeScale: number; brow: number; browTilt: number; sweat: boolean; arms: number; mouth: "smile" | "flat" | "frown"; headTilt: number };
const FOUNDER_STATE: Record<string, Partial<FS>> = {
  "01": { eyeScale: 0.8, brow: -0.6, mouth: "flat" }, "03": { eyeScale: 1.15, brow: 1.6, headTilt: 0.1 }, "05": { eyeScale: 0.85, brow: -0.2, mouth: "flat" },
  "07": { eyeScale: 1.25, brow: 1.0, mouth: "flat" }, "09": { eyeScale: 1.05, brow: 0.6, browTilt: 0.3, arms: 0.7 }, "13": { eyeScale: 0.8, brow: -0.5, mouth: "flat" },
  "15": { eyeScale: 1.15, brow: 1.2, sweat: true, arms: 0.5 }, "18": { eyeScale: 1.45, brow: 2, sweat: true, arms: 1.0, mouth: "frown" }, "20": { eyeScale: 0.85, brow: 0.2, browTilt: 0.3, mouth: "flat" },
};
const ANT_EYE: Record<string, "calm" | "smug" | "wide" | "blank" | "plot"> = { "02": "smug", "04": "blank", "06": "smug", "08": "smug", "10": "calm", "11": "smug", "12": "smug", "14": "smug", "16": "calm", "17": "smug", "19": "calm", "21": "blank", "22": "smug" };
const TAG: Record<string, number> = { "11": 0.55, "14": 0.35, "17": 0.4, "08": 0.2, "10": 0.2 };

export const Ep1: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const shot = (SHOTS.find((s) => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1]); const cam0 = CAMS[shot[2]];
  const k = (t - shot[0]) / (shot[1] - shot[0]);
  const cam: V3 = [cam0.cam[0] + Math.sin(t * 0.6) * 0.1 + (k - 0.5) * 0.28, cam0.cam[1] + Math.cos(t * 0.5) * 0.05, cam0.cam[2] - k * 0.3];
  const cur = LINES.filter((l) => l.start - 0.05 <= t).slice(-1)[0] || LINES[0];
  const lastF = LINES.filter((l) => l.sp === "F" && l.start - 0.05 <= t).slice(-1)[0] || LINES[0];
  const lastA = LINES.filter((l) => l.sp === "A" && l.start - 0.05 <= t).slice(-1)[0] || LINES[1];
  const talkingF = lastF.start <= t && t <= lastF.end, talkingA = lastA.start <= t && t <= lastA.end;
  const envF = ENV.F[f] || 0, envA = ENV.A[f] || 0;
  const fs: FS = { eyeScale: 1, brow: 0, browTilt: 0, sweat: false, arms: 0.2, mouth: "smile", headTilt: 0, ...(FOUNDER_STATE[lastF.id] || {}) };
  const dead = t >= 29.8 && t < 31.7;
  if (dead) { fs.eyeScale = 0.72; fs.brow = -0.7; fs.mouth = "flat"; fs.sweat = false; }
  const blinkF = (t % 3.3) < 0.11 ? 1 : 0, blinkA = ((t + 1.4) % 3.7) < 0.11 ? 1 : 0;
  const swing = (TAG[lastA.id] || 0.05) * Math.sin(t * (talkingA || t - lastA.end < 1.2 ? 9 : 3));
  const caption = LINES.find((l) => t >= l.start - 0.05 && t <= l.end + 0.2);
  const capText = caption ? caption.text.replace(/\[[^\]]*\]\s*/g, "") : "";
  const end = interpolate(t, [64.3, 65.0], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "#07091c" }}>
    <Audio src={staticFile("ep1-mix.wav")} />
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 36 }} gl={{ antialias: true }}>
      <Lighting />
      <Rig cam={cam} look={cam0.look} fov={cam0.fov} />
      <World t={t} />
      <DraftPanel t={t} />
      <FounderLP pos={[-1.25, 0, 0]} rotY={dead ? 0.0 : 0.35} bob={Math.sin(t * 2) * 0.03} brow={fs.brow} browTilt={fs.browTilt} eyeScale={fs.eyeScale} blink={blinkF} mouth={talkingF && envF > 0.05 ? "talk" : fs.mouth} open={envF} sweat={fs.sweat} armL={talkingF ? 0.2 + Math.sin(t * 6) * 0.18 : fs.arms} armR={talkingF ? -0.2 - Math.sin(t * 6.5) * 0.18 : -fs.arms} headTilt={fs.headTilt + (talkingF ? Math.sin(t * 4) * 0.03 : 0)} look={dead ? 0 : 0} />
      <WrappedClaudeLP pos={[1.1, 0, 0.2]} rotY={-0.45} squash={talkingA ? envA * 0.09 : 0} hop={talkingA ? Math.abs(Math.sin(t * 8)) * 0.04 * envA : 0} eye={ANT_EYE[lastA.id] || "calm"} blink={blinkA} tagSwing={swing} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,18,0.35) 0%, rgba(5,6,18,0) 22%, rgba(5,6,18,0) 70%, rgba(5,6,18,0.45) 100%)" }} />
    {!bare && capText && t < 64.3 && <div style={{ position: "absolute", left: 60, right: 60, bottom: 330, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 48, lineHeight: 1.15, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.8)" }}>{capText}</div>}
    {!bare && end > 0 && <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${DEEP})`, opacity: end }}>
      <Img src={staticFile("aiovix-mark.png")} style={{ position: "absolute", top: 380, left: 300, width: 480, height: 466, objectFit: "contain" }} />
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 44, letterSpacing: "0.34em", color: "#fff" }}>AIOVIX</div>
      <div style={{ position: "absolute", top: 1010, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 54, lineHeight: 1.15, color: "#fff" }}>Antheon never guesses a price.<br /><span style={{ color: GOLD }}>Or sends without asking.</span></div>
      <div style={{ position: "absolute", top: 1330, left: 80, right: 80, textAlign: "center", fontFamily: mono, fontSize: 30, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>Send this to someone who needs an assistant that asks first.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// Series title card: both characters posed front-on, the draft monitor behind them
export const Ep1Poster: React.FC = () => <AbsoluteFill style={{ background: "#07091c" }}>
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 36 }} gl={{ antialias: true }}>
    <Lighting />
    <Rig cam={[0, 1.7, 11.0]} look={[0, 1.55, 0]} fov={40} />
    <World t={0} panels={false} />
    <FounderLP pos={[-0.95, 0, 0.5]} rotY={0.2} eyeScale={0.9} brow={0.4} mouth="flat" armL={0.55} armR={-0.15} />
    <WrappedClaudeLP pos={[0.98, 0, 0.5]} rotY={-0.25} eye="smug" tagSwing={0.25} />
  </ThreeCanvas>
</AbsoluteFill>;
