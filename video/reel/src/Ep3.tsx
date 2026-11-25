import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import TL from "./ep3-timeline.json";
import { WrappedClaudeLP, FounderLP, Lighting, Rig, World } from "./Mini3D";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#d69a2d", TEAL_L = "#35c3c0", DEEP = "#0d171e", NAVY = "#13222c";

type Line = { id: string; sp: "F" | "A"; text: string; start: number; end: number };
const LINES = TL.lines as Line[];
const ENV = TL.env as unknown as { F: number[]; A: number[] };
const DIALOGUE_END = TL.total as number;
export const EP3_TOTAL = Math.round((DIALOGUE_END + 4.8) * 10) / 10;
export const EP3_FRAMES = Math.round(EP3_TOTAL * 30);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const at = (id: string, off = 0) => L(id).start + off;

type V3 = [number, number, number];
const CAMS: Record<string, { cam: V3; look: V3; fov: number }> = {
  F: { cam: [-1.7, 2.1, 7.6], look: [-1.0, 1.75, 0], fov: 36 },
  A: { cam: [1.9, 1.7, 7.4], look: [0.95, 1.2, 0.2], fov: 36 },
  TWO: { cam: [0, 2.3, 10.2], look: [0, 2.65, 0], fov: 36 },
  PANEL: { cam: [0, 3.45, 7.4], look: [0, 3.45, -3], fov: 36 },
};
const SHOT_OF: Record<string, string> = { "03": "TWO", "07": "TWO", "09": "PANEL", "13": "TWO", "17": "TWO", "18": "PANEL", "22": "TWO", "23": "PANEL", "27": "TWO", "28": "PANEL", "30": "TWO" };
const shotAt = (t: number) => {
  const idx = LINES.findIndex((l, i) => t >= l.start - 0.15 && (i === LINES.length - 1 || t < LINES[i + 1].start - 0.15));
  const l = LINES[Math.max(0, idx)];
  return { key: SHOT_OF[l.id] || l.sp, a: l.start - 0.15, b: (LINES[idx + 1]?.start ?? l.end + 1) - 0.15 };
};

// ---- the chat monitor ----
const wrap = (g: CanvasRenderingContext2D, text: string, maxW: number) => { const out: string[] = []; let line = ""; for (const w of text.split(" ")) { const tst = line ? line + " " + w : w; if (g.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; };
type Msg = { who: "M" | "A" | "S"; text: string; t: number; typeUntil?: number; col?: string };
const MSGS: Msg[] = [
  { who: "M", text: "Quick one. You're not using AI for this, right?", t: at("03", 0.2) },
  { who: "A", text: "hey mark!! lol no way. just me, my coffee and my pony 🐴 typo's and all", t: at("09", 1.6), typeUntil: at("09", 3.4) },
  { who: "M", text: "Cool. Can you hop on a quick call?", t: at("13", 0.3) },
  { who: "A", text: "in a tunnel rn 🚇", t: at("14", 0.9), typeUntil: at("14", 1.8) },
  { who: "M", text: "Seriously though. Is this AI?", t: at("17", 0.6) },
  { who: "S", text: "Antheon is away ☕", t: at("18", 0.9) },
  { who: "A", text: "Hi Mark. Yes, I'm an AI assistant. The founder reviews everything before it reaches you. Nothing goes out without his approval.", t: at("23", 1.2), typeUntil: at("23", 8.6), col: "draft" },
  { who: "M", text: "Oh cool. Can you do it cheaper?", t: at("28", -0.6) },
];
const T_BANNER = at("24", 0.0), T_SENT = at("27", 0.5);
const drawMonitor = (t: number) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d")!;
  g.fillStyle = "#12161f"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#1a2030"; g.fillRect(0, 0, 1024, 92);
  g.fillStyle = TEAL_L; g.beginPath(); g.arc(50, 46, 12, 0, 7); g.fill();
  g.fillStyle = "#e8edf2"; g.font = "bold 38px 'Courier New', monospace"; g.fillText("Mark · Client", 82, 58);
  g.fillStyle = "#ff5a5f"; g.beginPath(); g.arc(980, 46, 14, 0, 7); g.fill();
  const away = t >= at("18", 0.9) && t < at("19", 0.1);
  g.fillStyle = away ? "#ffb347" : "#7bf0a8"; g.font = "24px 'Courier New', monospace"; g.textAlign = "right"; g.fillText(away ? "● away" : "● online", 940, 58); g.textAlign = "left";
  // the thread, bottom-aligned, newest at the bottom
  const draft = t >= T_BANNER;
  const bubbles: { y: number; h: number; lines: string[]; m: Msg; k: number }[] = [];
  g.font = "bold 40px 'Courier New', monospace";
  for (const m of MSGS) {
    if (t < m.t) continue;
    if (m.col === "draft" && draft) continue;                       // the draft moves into the approval box
    const k = m.typeUntil ? Math.min(1, (t - m.t) / (m.typeUntil - m.t)) : 1;
    const shown = m.typeUntil ? m.text.slice(0, Math.ceil(m.text.length * k)) : m.text;
    const lines = m.who === "S" ? [shown] : wrap(g, shown, 860);
    bubbles.push({ y: 0, h: m.who === "S" ? 56 : lines.length * 50 + 56, lines, m, k });
  }
  const bottom = draft ? 640 : 990; let y = bottom;
  for (let i = bubbles.length - 1; i >= 0; i--) { y -= bubbles[i].h + 18; bubbles[i].y = y; }
  for (const b of bubbles) {
    if (b.y + b.h < 100) continue;
    const m = b.m; const fade = Math.min(1, (t - m.t) / 0.3);
    g.globalAlpha = fade;
    if (m.who === "S") { g.fillStyle = "#7a8794"; g.font = "italic 30px 'Courier New', monospace"; g.textAlign = "center"; g.fillText(b.lines[0], 512, b.y + 38); g.textAlign = "left"; g.globalAlpha = 1; continue; }
    const right = m.who === "A", x = right ? 1024 - 30 - 920 : 30;
    g.fillStyle = right ? (m.col === "draft" ? "#2a3a2e" : "#1f3a3a") : "#1e2a3a"; g.fillRect(x, b.y, 920, b.h);
    g.fillStyle = "#7a8794"; g.font = "22px 'Courier New', monospace"; g.fillText(right ? "You" : "Mark", x + 18, b.y + 28);
    g.fillStyle = right ? "#bfeeea" : "#dfe6ee"; g.font = "bold 40px 'Courier New', monospace";
    b.lines.forEach((ln, i) => g.fillText(ln, x + 18, b.y + 80 + i * 50));
    if (b.k < 1 && Math.floor(t * 6) % 2 === 0) { const last = b.lines[b.lines.length - 1] || ""; g.fillStyle = TEAL_L; g.fillRect(x + 22 + g.measureText(last).width, b.y + 80 + (b.lines.length - 1) * 50 - 34, 18, 44); }
    g.globalAlpha = 1;
  }
  if (draft) {
    g.fillStyle = "#0e1a14"; g.fillRect(30, 660, 964, 196); g.strokeStyle = "rgba(214,154,45,0.5)"; g.lineWidth = 3; g.strokeRect(30, 660, 964, 196);
    g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText(t >= T_SENT ? "Sent" : "Draft", 48, 694);
    g.fillStyle = "#dfe6ee"; g.font = "bold 30px 'Courier New', monospace";
    wrap(g, MSGS[6].text, 920).slice(0, 4).forEach((ln, i) => g.fillText(ln, 48, 736 + i * 36));
    g.fillStyle = "rgba(214,154,45,0.16)"; g.fillRect(0, 856, 1024, 168);
    g.fillStyle = t >= T_SENT ? "#7bf0a8" : GOLD; g.font = "bold 40px 'Courier New', monospace"; g.fillText(t >= T_SENT ? "Sent" : "Waiting for your approval", 40, 906);
    ["Approve", "Edit", "Discard"].forEach((s, i) => { const x = 40 + i * 320; const pressed = i === 0 && t >= T_SENT; g.strokeStyle = i === 0 ? GOLD : "#56606b"; g.lineWidth = 4; g.strokeRect(x, 930, 290, 70); g.fillStyle = pressed ? GOLD : "rgba(255,255,255,0.04)"; g.fillRect(x + 2, 932, 286, 66); g.fillStyle = pressed ? DEEP : i === 0 ? GOLD : "#9aa7b4"; g.font = "bold 34px 'Courier New', monospace"; g.fillText(s, x + 40, 979); });
  }
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return tex;
};
const Monitor: React.FC<{ t: number }> = ({ t }) => {
  const key = Math.floor(t * 15);
  const tex = useMemo(() => drawMonitor(key / 15), [key]);
  return <group position={[0, 3.45, -3]}>
    <mesh position={[0, 0, -0.05]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial color="#0a0d14" /></mesh>
    <mesh><planeGeometry args={[3.45, 3.45]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>;
};

// ---- acting ----
type FS = { eyeScale: number; brow: number; browTilt: number; sweat: boolean; arms: number; mouth: "smile" | "flat" | "frown"; headTilt: number };
const FOUNDER_STATE: Record<string, Partial<FS>> = {
  "01": { eyeScale: 1.05, brow: 0.6 }, "03": { eyeScale: 0.95, brow: 0.3, mouth: "flat" }, "05": { eyeScale: 1.05, brow: 1, browTilt: 0.3, mouth: "flat" }, "07": { eyeScale: 0.85, brow: -0.4, mouth: "flat" },
  "11": { eyeScale: 0.8, brow: -0.5, mouth: "flat" }, "13": { eyeScale: 1.0, brow: 0.4, mouth: "flat" }, "15": { eyeScale: 0.85, brow: -0.4, mouth: "flat" }, "17": { eyeScale: 1.25, brow: 1.6, sweat: true, arms: 0.6, mouth: "frown" },
  "20": { eyeScale: 0.85, brow: -0.3, browTilt: 0.3, mouth: "flat" }, "22": { eyeScale: 0.95, brow: 0.2, mouth: "flat", headTilt: 0.06 }, "24": { eyeScale: 1.3, brow: 1.8, mouth: "smile" }, "27": { eyeScale: 0.9, brow: 0.2, mouth: "smile" },
  "28": { eyeScale: 1.35, brow: 2, sweat: true, mouth: "frown" }, "30": { eyeScale: 1.5, brow: 2, sweat: true, arms: 1.0, mouth: "frown" },
};
const ANT_EYE: Record<string, "calm" | "smug" | "wide" | "blank" | "plot"> = { "02": "smug", "04": "blank", "06": "calm", "08": "smug", "09": "plot", "12": "smug", "14": "wide", "16": "calm", "18": "smug", "19": "smug", "21": "blank", "23": "calm", "25": "smug", "26": "wide", "29": "smug" };
const TAG: Record<string, number> = { "02": 0.3, "08": 0.5, "09": 0.4, "12": 0.4, "16": 0.3, "19": 0.4, "25": 0.6, "29": 0.5 };

export const Ep3: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const sh = shotAt(t); const cam0 = CAMS[sh.key]; const k = Math.min(1, Math.max(0, (t - sh.a) / Math.max(0.5, sh.b - sh.a)));
  const cam: V3 = [cam0.cam[0] + Math.sin(t * 0.6) * 0.1 + (k - 0.5) * 0.28, cam0.cam[1] + Math.cos(t * 0.5) * 0.05, cam0.cam[2] - k * 0.3];
  const lastF = LINES.filter((l) => l.sp === "F" && l.start - 0.05 <= t).slice(-1)[0] || LINES[0];
  const lastA = LINES.filter((l) => l.sp === "A" && l.start - 0.05 <= t).slice(-1)[0] || LINES[1];
  const talkingF = lastF.start <= t && t <= lastF.end, talkingA = lastA.start <= t && t <= lastA.end;
  const envF = ENV.F[f] || 0, envA = ENV.A[f] || 0;
  const fs: FS = { eyeScale: 1, brow: 0, browTilt: 0, sweat: false, arms: 0.2, mouth: "smile", headTilt: 0, ...(FOUNDER_STATE[lastF.id] || {}) };
  const blinkF = (t % 3.3) < 0.11 ? 1 : 0, blinkA = ((t + 1.4) % 3.7) < 0.11 ? 1 : 0;
  const swing = (TAG[lastA.id] || 0.05) * Math.sin(t * (talkingA || t - lastA.end < 1.2 ? 9 : 3));
  const slip = interpolate(t, [at("20"), at("20", 1.0)], [0, 0.35], clamp) + interpolate(t, [at("25", 1.8), at("25", 2.4)], [0, 0.4], clamp) - interpolate(t, [at("26", 0.2), at("26", 0.8)], [0, 0.75], clamp);
  const wrapTilt = 0.03 + slip * 0.9;
  const caption = LINES.find((l) => t >= l.start - 0.05 && t <= l.end + 0.2);
  const capText = caption ? caption.text.replace(/\[[^\]]*\]\s*/g, "") : "";
  const endAt = DIALOGUE_END + 0.4;
  const end = interpolate(t, [endAt, endAt + 0.7], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "#07091c" }}>
    <Audio src={staticFile("ep3-mix.wav")} />
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 36 }} gl={{ antialias: true }}>
      <Lighting />
      <Rig cam={cam} look={cam0.look} fov={cam0.fov} />
      <World t={t} />
      <Monitor t={t} />
      <FounderLP pos={[-1.25, 0, 0]} rotY={0.35} bob={Math.sin(t * 2) * 0.03} brow={fs.brow} browTilt={fs.browTilt} eyeScale={fs.eyeScale} blink={blinkF} mouth={talkingF && envF > 0.05 ? "talk" : fs.mouth} open={envF} sweat={fs.sweat} armL={talkingF ? 0.2 + Math.sin(t * 6) * 0.18 : fs.arms} armR={talkingF ? -0.2 - Math.sin(t * 6.5) * 0.18 : -fs.arms} headTilt={fs.headTilt + (talkingF ? Math.sin(t * 4) * 0.03 : 0)} />
      <WrappedClaudeLP pos={[1.1, 0, 0.2]} rotY={-0.45} squash={talkingA ? envA * 0.09 : 0} hop={talkingA ? Math.abs(Math.sin(t * 8)) * 0.04 * envA : 0} eye={ANT_EYE[lastA.id] || "calm"} blink={blinkA} tagSwing={swing} wrapLift={slip * 0.5} wrapTilt={wrapTilt} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,18,0.35) 0%, rgba(5,6,18,0) 22%, rgba(5,6,18,0) 70%, rgba(5,6,18,0.45) 100%)" }} />
    {!bare && capText && t < endAt && <div style={{ position: "absolute", left: 60, right: 60, bottom: 330, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 48, lineHeight: 1.15, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.8)" }}>{capText}</div>}
    {!bare && end > 0 && <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${DEEP})`, opacity: end }}>
      <Img src={staticFile("aiovix-mark.png")} style={{ position: "absolute", top: 380, left: 300, width: 480, height: 466, objectFit: "contain" }} />
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 44, letterSpacing: "0.34em", color: "#fff" }}>AIOVIX</div>
      <div style={{ position: "absolute", top: 1010, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 54, lineHeight: 1.15, color: "#fff" }}>Antheon drafts.<br /><span style={{ color: GOLD }}>Nothing goes out without you.</span></div>
      <div style={{ position: "absolute", top: 1330, left: 80, right: 80, textAlign: "center", fontFamily: mono, fontSize: 30, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>Send this to someone who's been asked "is this AI?"</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// Series title card for Episode 3
export const Ep3Poster: React.FC = () => <AbsoluteFill style={{ background: "#07091c" }}>
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 36 }} gl={{ antialias: true }}>
    <Lighting />
    <Rig cam={[0, 1.7, 11.0]} look={[0, 1.55, 0]} fov={40} />
    <World t={0} panels={false} />
    <FounderLP pos={[-0.95, 0, 0.5]} rotY={0.2} eyeScale={0.9} brow={-0.4} browTilt={0.3} mouth="flat" armL={0.3} armR={-0.3} />
    <WrappedClaudeLP pos={[0.98, 0, 0.5]} rotY={-0.25} eye="wide" tagSwing={0.35} wrapLift={0.3} wrapTilt={0.45} />
  </ThreeCanvas>
</AbsoluteFill>;
