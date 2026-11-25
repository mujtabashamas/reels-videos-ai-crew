import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import TL from "./ep4-timeline.json";
import { WrappedClaudeLP, FounderLP, Lighting, Rig, World } from "./Mini3D";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#d69a2d", TEAL_L = "#35c3c0", DEEP = "#0d171e", NAVY = "#13222c";

type Line = { id: string; sp: "F" | "A"; text: string; start: number; end: number };
const LINES = TL.lines as Line[];
const ENV = TL.env as unknown as { F: number[]; A: number[] };
const DIALOGUE_END = TL.total as number;
export const EP4_TOTAL = Math.round((DIALOGUE_END + 4.8) * 10) / 10;
export const EP4_FRAMES = Math.round(EP4_TOTAL * 30);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const at = (id: string, off = 0) => L(id).start + off;

type V3 = [number, number, number];
const CAMS: Record<string, { cam: V3; look: V3; fov: number }> = {
  F: { cam: [-1.7, 2.1, 7.6], look: [-1.0, 1.75, 0], fov: 36 },
  A: { cam: [1.9, 1.7, 7.4], look: [0.95, 1.2, 0.2], fov: 36 },
  TWO: { cam: [0, 2.3, 10.2], look: [0, 2.65, 0], fov: 36 },
  PANEL: { cam: [0, 3.45, 7.4], look: [0, 3.45, -3], fov: 36 },
};
const SHOT_OF: Record<string, string> = { "03": "TWO", "04": "PANEL", "07": "TWO", "08": "PANEL", "11": "TWO", "12": "PANEL", "13": "PANEL", "17": "TWO", "20": "PANEL", "23": "TWO", "26": "PANEL", "28": "PANEL", "29": "PANEL", "31": "TWO" };
const shotAt = (t: number) => {
  const idx = LINES.findIndex((l, i) => t >= l.start - 0.15 && (i === LINES.length - 1 || t < LINES[i + 1].start - 0.15));
  const l = LINES[Math.max(0, idx)];
  return { key: SHOT_OF[l.id] || l.sp, a: l.start - 0.15, b: (LINES[idx + 1]?.start ?? l.end + 1) - 0.15 };
};

// ---- the timeline monitor ----
const wrap = (g: CanvasRenderingContext2D, text: string, maxW: number) => { const out: string[] = []; let line = ""; for (const w of text.split(" ")) { const tst = line ? line + " " + w : w; if (g.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; };
const T_MOVE = at("03", 0.3), T_OPT = at("08", 1.0), T_RECALC = at("12", 0.8), T_PAR = at("20", 0.6), T_DRAFT = at("26", 1.0), T_DRAFT_END = at("26", 8.0), T_BANNER = at("27", 0.0), T_SENT = at("28", 0.5), T_REPLY = at("29", -0.6);
const DRAFT = "Hi Mark. Tomorrow you'll have the homepage, finished and tested. The remaining pages land next Friday. Here's the exact list.";
const drawMonitor = (t: number) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d")!;
  g.fillStyle = "#12161f"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#1a2030"; g.fillRect(0, 0, 1024, 92);
  g.fillStyle = TEAL_L; g.beginPath(); g.arc(50, 46, 12, 0, 7); g.fill();
  g.fillStyle = "#e8edf2"; g.font = "bold 38px 'Courier New', monospace"; g.fillText("Project: Website", 82, 58);
  g.fillStyle = "#ff5a5f"; g.beginPath(); g.arc(980, 46, 14, 0, 7); g.fill();
  // due date
  const moved = t >= T_MOVE, shake = moved && t < T_MOVE + 0.5 ? Math.sin(t * 60) * 6 : 0;
  g.fillStyle = "#1e2a3a"; g.fillRect(30, 112, 964, 96);
  g.fillStyle = "#7a8794"; g.font = "26px 'Courier New', monospace"; g.fillText("DUE", 48, 148);
  g.fillStyle = moved ? "#ff5a5f" : "#dfe6ee"; g.font = "bold 52px 'Courier New', monospace"; g.fillText(moved ? "TOMORROW" : "Nov 20", 48 + shake, 192);
  if (moved) { g.fillStyle = "#7a8794"; g.font = "26px 'Courier New', monospace"; g.textAlign = "right"; g.fillText("was Nov 20", 976, 192); g.textAlign = "left"; }
  const phase = t >= T_DRAFT ? "draft" : t >= T_RECALC ? "recalc" : t >= T_OPT ? "options" : "plan";
  if (phase === "plan" || phase === "options") {
    // gantt
    const rows: [string, number, number][] = [["Homepage", 0, 0.3], ["Pages", 0.25, 0.65], ["Testing", 0.6, 0.85], ["Launch", 0.85, 1]];
    const squash = interpolate(t, [T_MOVE, T_MOVE + 0.6], [1, 0.06], clamp);
    g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText("PLAN", 48, 258);
    ["Week 1", "Week 2", "Week 3", "Week 4"].forEach((w, i) => { g.fillStyle = "#56606b"; g.fillText(w, 300 + i * 170, 258); });
    rows.forEach(([name, a, b], i) => {
      const y = 290 + i * 70; g.fillStyle = "#dfe6ee"; g.font = "bold 36px 'Courier New', monospace"; g.fillText(name, 48, y + 40);
      const x0 = 300 + a * 680 * squash, x1 = 300 + b * 680 * squash;
      g.fillStyle = squash < 0.5 ? "#ff5a5f" : i === 3 ? GOLD : TEAL_L; g.fillRect(x0, y + 8, Math.max(6, x1 - x0), 40);
    });
    if (phase === "options") {
      const opts = ["1. Do it tomorrow.", "2. Do it right.", "3. Do it tomorrow, and apologise right."];
      g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText("REPLY OPTIONS", 48, 620);
      opts.forEach((o, i) => { const a0 = T_OPT + i * 0.6; if (t < a0) return; const k = Math.min(1, (t - a0) / 0.5); g.fillStyle = i === 2 ? GOLD : "#dfe6ee"; g.font = "bold 40px 'Courier New', monospace"; g.fillText(o.slice(0, Math.ceil(o.length * k)), 48, 672 + i * 56); });
    }
  } else if (phase === "recalc") {
    g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText("PLAN (recalculated)", 48, 258);
    g.fillStyle = "#56606b"; g.fillText("unit: all-nighters", 560, 258);
    const names = ["Homepage", "Pages", "Testing", "Launch"];
    names.forEach((name, i) => {
      const a0 = T_RECALC + i * 0.25; if (t < a0) return; const y = 290 + i * 70;
      g.fillStyle = "#dfe6ee"; g.font = "bold 36px 'Courier New', monospace"; g.fillText(name, 48, y + 40);
      g.fillStyle = "#ff5a5f"; g.fillRect(300, y + 8, 120, 40);
      g.fillStyle = "#ffb3b5"; g.font = "32px 'Courier New', monospace"; g.fillText("tonight", 436, y + 36);
    });
    g.fillStyle = "#1a2030"; g.fillRect(30, 600, 964, 110);
    g.fillStyle = "#7a8794"; g.font = "26px 'Courier New', monospace"; g.fillText("ALL-NIGHTERS", 48, 640);
    g.fillStyle = "#ff5a5f"; g.font = "bold 70px 'Courier New', monospace"; g.textAlign = "right"; g.fillText(t >= at("16", 0.2) ? "4" : "?", 976, 690); g.textAlign = "left";
    g.fillStyle = "#7a8794"; g.font = "26px 'Courier New', monospace"; g.fillText(t >= at("18", 0.3) ? "when: tonight" : "when: —", 48, 690);
    if (t >= T_PAR) {
      g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText("RESOURCES", 48, 770);
      for (let i = 0; i < 4; i++) { const a0 = T_PAR + i * 0.2; if (t < a0) continue; g.fillStyle = TEAL_L; g.fillRect(48 + i * 230, 790, 210, 60); g.fillStyle = DEEP; g.font = "bold 28px 'Courier New', monospace"; g.fillText("You #" + (i + 1), 70 + i * 230, 830); }
      if (t >= T_PAR + 1.0) { g.fillStyle = "#56606b"; g.font = "24px 'Courier New', monospace"; g.fillText("(in parallel)", 48, 890); }
      if (t >= at("22", 0.4)) { g.fillStyle = "#7bf0a8"; g.font = "bold 26px 'Courier New', monospace"; g.fillText("✓ spreadsheet accepted", 48, 940); }
    }
  } else {
    // the honest draft
    const k = Math.min(1, (t - T_DRAFT) / (T_DRAFT_END - T_DRAFT)); const shown = DRAFT.slice(0, Math.ceil(DRAFT.length * k));
    g.fillStyle = "#0e1a14"; g.fillRect(30, 240, 964, 300); g.strokeStyle = "rgba(214,154,45,0.5)"; g.lineWidth = 3; g.strokeRect(30, 240, 964, 300);
    g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText(t >= T_SENT ? "Sent" : "Draft reply", 48, 276);
    g.fillStyle = "#dfe6ee"; g.font = "bold 40px 'Courier New', monospace";
    const ls = wrap(g, shown, 920); ls.forEach((ln, i) => g.fillText(ln, 48, 328 + i * 50));
    if (k < 1 && Math.floor(t * 6) % 2 === 0) { const last = ls[ls.length - 1] || ""; g.fillStyle = TEAL_L; g.fillRect(52 + g.measureText(last).width, 328 + (ls.length - 1) * 46 - 32, 18, 42); }
    // the list
    if (t >= T_DRAFT_END - 1.0) {
      g.fillStyle = "#7a8794"; g.font = "24px 'Courier New', monospace"; g.fillText("SHIPS TOMORROW", 48, 600); g.fillText("NEXT FRIDAY", 560, 600);
      g.fillStyle = TEAL_L; g.fillRect(48, 616, 440, 44); g.fillStyle = DEEP; g.font = "bold 28px 'Courier New', monospace"; g.fillText("Homepage", 64, 647);
      ["Pages", "Testing", "Launch"].forEach((n, i) => { g.fillStyle = "#2a3a4a"; g.fillRect(560, 616 + i * 54, 416, 44); g.fillStyle = "#dfe6ee"; g.font = "bold 28px 'Courier New', monospace"; g.fillText(n, 576, 647 + i * 54); });
    }
    if (t >= T_REPLY) {
      g.fillStyle = "#1e2a3a"; g.fillRect(30, 800, 964, 50 + 46 * 1);
      g.fillStyle = "#7a8794"; g.font = "22px 'Courier New', monospace"; g.fillText("Mark", 48, 826);
      g.fillStyle = "#7bf0a8"; g.font = "bold 36px 'Courier New', monospace"; g.fillText("Perfect. Honestly next Friday was fine.", 48, 868);
    } else if (t >= T_BANNER) {
      g.fillStyle = "rgba(214,154,45,0.16)"; g.fillRect(0, 856, 1024, 168);
      g.fillStyle = t >= T_SENT ? "#7bf0a8" : GOLD; g.font = "bold 40px 'Courier New', monospace"; g.fillText(t >= T_SENT ? "Sent" : "Waiting for your approval", 40, 906);
      ["Approve", "Edit", "Discard"].forEach((s, i) => { const x = 40 + i * 320; const pressed = i === 0 && t >= T_SENT; g.strokeStyle = i === 0 ? GOLD : "#56606b"; g.lineWidth = 4; g.strokeRect(x, 930, 290, 70); g.fillStyle = pressed ? GOLD : "rgba(255,255,255,0.04)"; g.fillRect(x + 2, 932, 286, 66); g.fillStyle = pressed ? DEEP : i === 0 ? GOLD : "#9aa7b4"; g.font = "bold 34px 'Courier New', monospace"; g.fillText(s, x + 40, 979); });
    }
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
  "01": { eyeScale: 1.2, brow: 1.4, sweat: true, arms: 0.5, mouth: "frown" }, "03": { eyeScale: 0.9, brow: -0.2, mouth: "flat" }, "05": { eyeScale: 0.85, brow: -0.4, mouth: "flat" }, "07": { eyeScale: 0.8, brow: -0.5, mouth: "flat" },
  "09": { eyeScale: 0.85, brow: -0.3, browTilt: 0.3, mouth: "flat" }, "11": { eyeScale: 1.2, brow: 1.4, sweat: true, mouth: "frown" }, "13": { eyeScale: 1.15, brow: 1.5, headTilt: 0.1 }, "15": { eyeScale: 1.0, brow: 0.6, mouth: "flat" },
  "17": { eyeScale: 1.4, brow: 2, sweat: true, mouth: "frown" }, "19": { eyeScale: 0.8, brow: 0.8, browTilt: -0.2, mouth: "frown" }, "21": { eyeScale: 1.3, brow: 1.8, sweat: true, arms: 0.9, mouth: "frown" }, "23": { eyeScale: 0.95, brow: -0.2, browTilt: 0.3, mouth: "flat" },
  "25": { eyeScale: 1.0, brow: 0.3, mouth: "smile" }, "27": { eyeScale: 0.95, brow: 0.3, mouth: "smile" }, "29": { eyeScale: 1.35, brow: 2, mouth: "smile" }, "31": { eyeScale: 0.85, brow: -0.4, browTilt: 0.3, mouth: "flat" },
};
const ANT_EYE: Record<string, "calm" | "smug" | "wide" | "blank" | "plot"> = { "02": "smug", "04": "wide", "06": "calm", "08": "smug", "10": "smug", "12": "plot", "14": "calm", "16": "calm", "18": "blank", "20": "smug", "22": "smug", "24": "calm", "26": "calm", "28": "calm", "30": "smug", "32": "smug" };
const TAG: Record<string, number> = { "02": 0.3, "08": 0.4, "10": 0.5, "12": 0.5, "20": 0.5, "22": 0.4, "30": 0.4, "32": 0.6 };

export const Ep4: React.FC<{ bare?: boolean }> = ({ bare }) => {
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
  const slip = 0, wrapTilt = 0.03;
  const caption = LINES.find((l) => t >= l.start - 0.05 && t <= l.end + 0.2);
  const capText = caption ? caption.text.replace(/\[[^\]]*\]\s*/g, "") : "";
  const endAt = DIALOGUE_END + 0.4;
  const end = interpolate(t, [endAt, endAt + 0.7], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "#07091c" }}>
    <Audio src={staticFile("ep4-mix.wav")} />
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
      <div style={{ position: "absolute", top: 1010, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 54, lineHeight: 1.15, color: "#fff" }}>Antheon drafts the plan.<br /><span style={{ color: GOLD }}>You decide what ships.</span></div>
      <div style={{ position: "absolute", top: 1330, left: 80, right: 80, textAlign: "center", fontFamily: mono, fontSize: 30, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>Send this to someone whose deadline just became tomorrow.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// Series title card for Episode 4
export const Ep4Poster: React.FC = () => <AbsoluteFill style={{ background: "#07091c" }}>
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 2, 8], fov: 36 }} gl={{ antialias: true }}>
    <Lighting />
    <Rig cam={[0, 1.7, 11.0]} look={[0, 1.55, 0]} fov={40} />
    <World t={0} panels={false} />
    <FounderLP pos={[-0.95, 0, 0.5]} rotY={0.2} eyeScale={1.4} brow={2} mouth="frown" sweat armL={1.0} armR={-1.0} />
    <WrappedClaudeLP pos={[0.98, 0, 0.5]} rotY={-0.25} eye="smug" tagSwing={0.3} />
  </ThreeCanvas>
</AbsoluteFill>;
