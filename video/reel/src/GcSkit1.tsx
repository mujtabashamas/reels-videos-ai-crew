import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import TL from "./gc1-timeline.json";
import { FounderLP, Rig } from "./Mini3D";
import { FinnLP, AdaLP, ClaireLP } from "./FlightDeck3D";
import { OfficeWorld, OfficeLights, Shadowed } from "./FreelanceOffice3D";

const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#e0bd68", BONE = "#e9edf1", UW = "#14a800", UWG = "#6ee05a", CORAL = "#d4675b", MINT = "#4fb58e";
const gl = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 } as const;

type Line = { id: string; sp: "F" | "N" | "D" | "C"; text: string; start: number; end: number };
const LINES = TL.lines as Line[];
const ENV = TL.env as unknown as Record<"F" | "N" | "D" | "C", number[]>;
export const GC1_TOTAL = Math.round(((TL.total as number) + 4.2) * 10) / 10;
export const GC1_FRAMES = Math.round(GC1_TOTAL * 30);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const D_END = TL.total as number;

// ---------- cameras ----------
type V3 = [number, number, number];
const CAMS: Record<string, { cam: V3; look: V3; fov: number }> = {
  WIDE: { cam: [0, 5.4, 15.2], look: [0, 1.5, -0.4], fov: 42 },
  FREE: { cam: [0.3, 2.6, 8.4], look: [0.1, 1.0, 3.0], fov: 36 },
  FINN: { cam: [-0.5, 2.5, 7.0], look: [-2.3, 1.4, 0.5], fov: 36 },
  ADA: { cam: [0.5, 2.5, 7.0], look: [2.3, 1.4, 0.5], fov: 36 },
  CLAIRE: { cam: [0, 3.4, 7.4], look: [0, 2.7, -2.2], fov: 36 },
  SC: { cam: [0, 4.3, 14.5], look: [0, 3.6, -7], fov: 38 },
  SR: { cam: [4.6, 3.9, 12.5], look: [8.6, 3.2, -5.4], fov: 38 },
  SL: { cam: [-4.6, 3.9, 12.5], look: [-8.6, 3.2, -5.4], fov: 38 },
};
const SHOT_OF: Record<string, string> = { "01": "SC", "02": "FINN", "03": "FREE", "04": "SR", "05": "FREE", "06": "FINN", "07": "SC", "08": "CLAIRE", "09": "FREE", "10": "CLAIRE", "11": "FREE", "12": "SR", "13": "SC", "14": "CLAIRE", "15": "SR", "16": "FINN", "17": "FREE", "18": "SC", "19": "SC", "20": "FREE", "21": "SC", "22": "FREE", "23": "ADA", "24": "WIDE" };
const shotAt = (t: number) => {
  if (t >= D_END + 0.1) return { key: "WIDE", a: D_END, b: D_END + 4.2 };
  const idx = LINES.findIndex((l, i) => t >= l.start - 0.15 && (i === LINES.length - 1 || t < LINES[i + 1].start - 0.15));
  const l = LINES[Math.max(0, idx)];
  return { key: SHOT_OF[l.id] || "WIDE", a: l.start - 0.15, b: (LINES[idx + 1]?.start ?? l.end + 1) - 0.15 };
};

// ---------- the three screens (drawn live) ----------
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const shell = (title: string, tag: string, accent: string) => { const W = 1536, H = 1152, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = "#0d1218"; rr(g, 6, 6, W - 12, H - 12, 44); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 4; rr(g, 6, 6, W - 12, H - 12, 44); g.stroke();
  g.fillStyle = accent; g.beginPath(); g.arc(70, 78, 14, 0, 7); g.fill(); g.fillStyle = title === "Upwork" ? UWG : BONE; g.font = "600 46px Inter, Arial, sans-serif"; g.fillText(title, 102, 94);
  if (tag) { g.font = "600 30px Inter, Arial, sans-serif"; const w2 = g.measureText(tag).width + 56; g.strokeStyle = "rgba(224,189,104,0.75)"; g.lineWidth = 3; rr(g, W - w2 - 50, 46, w2, 64, 32); g.stroke(); g.fillStyle = GOLD; g.fillText(tag, W - w2 - 22, 90); }
  g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(50, 140, W - 100, 3); return { c, g, W, H }; };
const finish = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const V1 = ["Dear Hiring Manager,", "I am a passionate, results-driven", "expert with 10 years of experience", "in a wide range of..."];
const V2 = ["Hi Sam,", "You need a WhatsApp support agent.", "I built one last month: demo.example/agent", "Web first, or WhatsApp first?"];
const typed = (ls: string[], p: number) => { let n = Math.floor(ls.join("\n").length * p); return ls.map((l) => { const s = l.slice(0, Math.max(0, n)); n -= l.length + 1; return s; }); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const T = { s2: L("02").start, s4: L("04").start, e6: L("06").end, s6: L("06").start, s7: L("07").start, e7: L("07").end, s8: L("08").start, s12: L("12").start, s13: L("13").start, e13: L("13").end, s14: L("14").start, s15: L("15").start, e17: L("17").end, sent: L("17").end + 0.1, s18: L("18").start, s19: L("19").start, s20: L("24").start, s21: L("21").start };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, w = "600") => { g.font = `${w} ${size}px Inter, Arial, sans-serif`; g.fillStyle = col; g.fillText(s, x, y); };
const pill = (g: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, fg = "#0d1218") => { g.font = "700 38px Inter, Arial, sans-serif"; const w = g.measureText(s).width + 56; g.fillStyle = col; rr(g, x, y, w, 70, 35); g.fill(); g.fillStyle = fg; g.fillText(s, x + 28, y + 50); return w; };
const jobPost = (g: CanvasRenderingContext2D, W: number, title: string, rows: [string, string, string][]) => { txt(g, title, 70, 250, 64, BONE, "700"); rows.forEach(([k, v, col], i) => { const y = 340 + i * 150; g.fillStyle = "#121a22"; rr(g, 50, y, W - 100, 124, 26); g.fill(); g.strokeStyle = "rgba(233,237,241,0.14)"; g.lineWidth = 3; rr(g, 50, y, W - 100, 124, 26); g.stroke(); txt(g, k, 90, y + 78, 44, "#a3aebb", "500"); g.font = "700 52px Inter, Arial, sans-serif"; const w = g.measureText(v).width; txt(g, v, W - 90 - w, y + 80, 52, col, "700"); }); };
const verdict = (g: CanvasRenderingContext2D, W: number, who: string, msg: string, col: string) => { g.fillStyle = "rgba(13,18,24,0.96)"; rr(g, 60, 790, W - 120, 250, 36); g.fill(); g.strokeStyle = col; g.lineWidth = 5; rr(g, 60, 790, W - 120, 250, 36); g.stroke(); txt(g, who, 110, 860, 40, "#a3aebb", "600"); txt(g, msg, 110, 960, 76, col, "800"); };
const drawCenter = (t: number) => {
  if (t < T.e6) { const { c, g, W } = shell("Upwork", "job post", UW); jobPost(g, W, "AI agent + WhatsApp support bot", [["Budget", "$5 fixed", CORAL], ["Needs", "Senior engineer, 6+ yrs", CORAL], ["Proposals", "50+", CORAL], ["Client history", t >= T.s4 + 1.5 ? "40 jobs, 0 hired" : "...", t >= T.s4 + 1.5 ? CORAL : "#6f7e8d"], ["Connects to apply", "16", GOLD]]); return finish(c); }
  if (t < T.s7 + 1.5) { const { c, g, W } = shell("Upwork", "job post", UW); jobPost(g, W, "WhatsApp support agent", [["Budget", "$1,500 fixed", UWG], ["Payment", "Verified ✓", UWG], ["Client hires", "11", UWG], ["Needs", "AI agent, WhatsApp", BONE], ["Connects to apply", "4", GOLD]]); return finish(c); }
  if (t < T.s13) { const { c, g, W } = shell("Upwork", "draft", UW); const ls = typed(V1, clamp01((t - (T.s7 + 1.5)) / Math.max(0.5, T.e7 - T.s7 - 1.7)));
    ls.forEach((ln, i) => txt(g, ln, 70, 250 + i * 96, 52, i === 0 ? BONE : "#c3ccd6", i === 0 ? "700" : "500"));
    if (t >= T.s8) verdict(g, W, "CLIENT AGENT · CLAIRE", "Scroll past", CORAL); return finish(c); }
  if (t < T.s18) { const { c, g, W } = shell("Upwork", t >= T.sent ? "sent" : "draft", UW); const ls = typed(V2, clamp01((t - (T.s13 + 0.3)) / Math.max(0.5, T.e13 - T.s13 - 0.2)));
    ls.forEach((ln, i) => txt(g, ln, 70, 250 + i * 96, 50, i === 0 ? BONE : "#c3ccd6", i === 0 ? "700" : "500"));
    if (t >= T.e13 - 1.2) { [[1, "problem"], [2, "proof"], [3, "question"]].forEach(([i, lab], k) => { if (t >= T.e13 - 1.2 + k * 0.4) pill(g, lab as string, W - 330, 252 + (i as number) * 96 - 54, k === 0 ? MINT : k === 1 ? GOLD : UWG); }); }
    if (t >= T.s14 && t < T.sent) verdict(g, W, "CLIENT AGENT · CLAIRE", "Open", UWG);
    if (t >= T.sent) { g.fillStyle = "rgba(79,181,142,0.16)"; rr(g, 60, 860, W - 120, 200, 36); g.fill(); g.strokeStyle = MINT; g.lineWidth = 4; rr(g, 60, 860, W - 120, 200, 36); g.stroke(); txt(g, "Sent", 110, 960, 64, MINT, "700"); txt(g, "after you typed: yes", 110, 1018, 38, "#a3aebb", "500"); }
    return finish(c); }
  const { c, g, W } = shell("Upwork", "real client", UW);
  g.fillStyle = "#121a22"; rr(g, 50, 200, W - 100, 330, 36); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 4; rr(g, 50, 200, W - 100, 330, 36); g.stroke();
  g.fillStyle = GOLD; g.beginPath(); g.arc(160, 365, 70, 0, 7); g.fill(); txt(g, "S", 138, 395, 90, "#0d1218", "800");
  txt(g, "SAM", 270, 340, 90, BONE, "800"); txt(g, "the real client · payment verified", 270, 410, 40, "#a3aebb", "500"); txt(g, "Hired 11 · $1,500 budget", 270, 470, 36, UWG, "600");
  txt(g, "Proposal sent", 70, 650, 56, MINT, "700");
  if (t >= T.s19) txt(g, "Viewed by Sam", 70, 740, 56, GOLD, "700");
  if (t >= T.s20 && t < T.s21) { g.fillStyle = "#1d2630"; rr(g, 70, 820, 360, 130, 65); g.fill(); [0, 1, 2].forEach((k) => { g.fillStyle = `rgba(233,237,241,${0.35 + 0.55 * Math.abs(Math.sin(t * 5 + k * 0.9))})`; g.beginPath(); g.arc(150 + k * 80, 885, 20, 0, 7); g.fill(); }); txt(g, "Sam is typing...", 70, 1010, 46, "#a3aebb", "500"); }
  if (t >= T.s21) txt(g, "...", 70, 940, 120, "#6f7e8d", "700");
  return finish(c); };
const drawWallet = (t: number) => { const { c, g, W } = shell("Upwork", "Connects", UW);
  const bal = t >= T.sent ? 16 : 20; const col = bal === 16 ? GOLD : UWG;
  txt(g, "CONNECTS LEFT", 70, 260, 44, "#a3aebb", "500"); g.font = "800 360px Inter, Arial, sans-serif"; g.fillStyle = col; g.fillText(String(bal), 70, 640);
  if (t >= T.s6 && t < T.sent) { g.fillStyle = "rgba(110,224,90,0.14)"; rr(g, 50, 760, W - 100, 230, 32); g.fill(); txt(g, "16 saved", 90, 890, 100, UWG, "800"); txt(g, "job 1 skipped", 90, 950, 44, "#a3aebb", "500"); }
  if (t >= T.sent) { txt(g, "-4", 640, 600, 150, MINT, "800"); txt(g, "sent to Sam", 70, 780, 56, "#c3ccd6", "600"); }
  return finish(c); };
const drawReq = (t: number) => {
  const row = (g: CanvasRenderingContext2D, W: number, y: number, name: string, st: string, col: string) => { g.fillStyle = "#121a22"; rr(g, 50, y, W - 100, 150, 28); g.fill(); g.strokeStyle = "rgba(233,237,241,0.14)"; g.lineWidth = 3; rr(g, 50, y, W - 100, 150, 28); g.stroke(); txt(g, name, 92, y + 94, 48, BONE, "700"); g.font = "700 44px Inter, Arial, sans-serif"; const w = g.measureText(st).width; txt(g, st, W - 92 - w, y + 92, 44, col, "700"); };
  if (t < T.s12) { const { c, g, W } = shell("Finn", "job check", UW); txt(g, "JOB CHECK · FOR YOU", 56, 220, 38, "#a3aebb", "500"); const n = t < T.s2 + 0.6 ? 0 : t < T.s4 + 0.2 ? 1 : t < T.s4 + 1.4 ? 2 : 3;
    if (n > 0) row(g, W, 250, "Budget $5", "flag", CORAL); if (n > 1) row(g, W, 430, "Proposals 50+", "flag", CORAL); if (n > 2) row(g, W, 610, "Client: 0 of 40 hired", "flag", CORAL);
    if (t >= T.e6 - 1.2) { g.fillStyle = "rgba(110,224,90,0.14)"; rr(g, 50, 850, W - 100, 200, 32); g.fill(); txt(g, "Skip. 16 Connects saved.", 90, 970, 60, UWG, "800"); } return finish(c); }
  const { c, g, W } = shell("Ada", "rank estimate", UW); const better = t >= T.s15;
  txt(g, "RANK ESTIMATE", 56, 220, 38, "#a3aebb", "500"); g.font = "800 300px Inter, Arial, sans-serif"; g.fillStyle = better ? UWG : CORAL; g.fillText(better ? "#3" : "#14", 56, 560);
  txt(g, better ? "Shortlist: better" : "Shortlist: low", 56, 680, 70, better ? UWG : CORAL, "800");
  txt(g, better ? "Estimate only. Not Upwork's ranking." : "'passionate' ×1 · WhatsApp not mentioned", 56, 770, 38, "#a3aebb", "500");
  return finish(c); };
const Screens: React.FC<{ t: number }> = ({ t }) => { const k = Math.floor(t * 15);
  const texC = useMemo(() => drawCenter(k / 15), [k]), texR = useMemo(() => drawReq(k / 15), [k]), texL = useMemo(() => drawWallet(k / 15), [k]);
  return <OfficeWorld texC={texC} texR={texR} texL={texL} />; };


const tagTex = (name: string, role: string, col: string, on: boolean) => { const c = document.createElement("canvas"); c.width = 768; c.height = 288; const g = c.getContext("2d")!;
  g.fillStyle = on ? "#0d1218" : "rgba(13,18,24,0.9)"; rr(g, 8, 8, 752, 272, 70); g.fill(); g.lineWidth = on ? 14 : 6; g.strokeStyle = col; rr(g, 8, 8, 752, 272, 70); g.stroke();
  g.textAlign = "center"; g.fillStyle = BONE; g.font = "600 52px Inter, Arial, sans-serif"; g.fillText(name, 384, 88); g.fillStyle = col; let fs = 104; g.font = `800 ${fs}px Inter, Arial, sans-serif`; while (g.measureText(role).width > 660 && fs > 40) { fs -= 4; g.font = `800 ${fs}px Inter, Arial, sans-serif`; } g.fillText(role, 384, 196);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const Tag: React.FC<{ pos: V3; name: string; role: string; col: string; on: boolean; w?: number }> = ({ pos, name, role, col, on, w = 3.1 }) => {
  const tex = useMemo(() => tagTex(name, role, col, on), [name, role, col, on]);
  return <mesh position={pos} scale={on ? 1.12 : 1}><planeGeometry args={[w, w * 0.375]} /><meshBasicMaterial map={tex} transparent toneMapped={false} depthTest={false} /></mesh>; };

// ---------- acting ----------
const ease = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const win = (t: number, a: number, b: number) => ease((t - a) / 0.25) * (1 - ease((t - (b - 0.25)) / 0.25));
const SP_COL = { F: BONE, N: "#c3ccd6", D: UWG, C: GOLD }, SP_NAME = { F: "YOU", N: "FINN", D: "ADA", C: "CLAIRE" };
type FS = { brow: number; eyeScale: number; mouth: "smile" | "grin" | "flat" | "frown" | "o"; sweat: boolean; arms: number; tilt: number };
const FREE_STATE: Record<string, Partial<FS>> = { "01": { brow: 0.4, mouth: "frown", sweat: true }, "03": { brow: 0.9, mouth: "frown", eyeScale: 1.1 }, "05": { brow: 1.2, mouth: "flat", sweat: true }, "07": { brow: 0.2, mouth: "grin", eyeScale: 1.05 }, "09": { brow: 1.7, mouth: "frown" }, "11": { brow: 0.5, mouth: "flat", sweat: true }, "17": { brow: 0.3, mouth: "smile", eyeScale: 1.1, arms: 0.8 }, "20": { brow: 1.4, mouth: "o", eyeScale: 1.3, sweat: true }, "22": { brow: 0.6, mouth: "flat" } };

export const GcSkit1: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const sh = shotAt(t); const cam0 = CAMS[sh.key]; const k = clamp01((t - sh.a) / Math.max(0.5, sh.b - sh.a));
  const cam: V3 = [cam0.cam[0] + Math.sin(t * 0.6) * 0.1 + (k - 0.5) * 0.25, cam0.cam[1] + Math.cos(t * 0.5) * 0.05, cam0.cam[2] - k * 0.25];
  const lastOf = (sp: Line["sp"]) => LINES.filter((l) => l.sp === sp && l.start - 0.05 <= t).slice(-1)[0];
  const lf = lastOf("F"), ln = lastOf("N"), ld = lastOf("D"), lc = lastOf("C");
  const talking = (l?: Line) => !!l && l.start <= t && t <= l.end;
  const env = (sp: Line["sp"]) => ENV[sp][f] || 0;
  const fs: FS = { brow: 0, eyeScale: 1, mouth: "smile", sweat: t < L("07").start, arms: 0.2, tilt: 0, ...(lf ? FREE_STATE[lf.id] || {} : {}) };
  const blink = (o: number) => ((t + o) % 3.4) < 0.11 ? 1 : 0;
  // Claire's paddles
  const pad = (a: number, b: number) => win(t, a, b);
  const rS = pad(L("08").start - 0.15, L("10").end + 0.3), rO = pad(L("14").start - 0.15, L("15").start + 0.5), rM = 0;
  const paddle = rS > 0.02 ? "scroll" : rO > 0.02 ? "open" : "none"; const raise = Math.max(rS, rO, rM);
  const afterCover = t >= T.s15;
  const adaLines = t >= T.s15 ? ["RANK  3", "SHORT UP", "NOTED"] : t >= T.s12 ? ["RANK  14", "SHORT LOW", "NOTED"] : ["JOBS  50+", "FLAGS  3", "WATCHING"];
  const adaScan = talking(ld) ? Math.sin(t * 3.4) * 0.6 : Math.sin(t * 0.9) * 0.25;
  const finnBrow = ln && talking(ln) && ["02", "04", "13", "16"].includes(ln.id) ? 1 : 0;
  const end = clamp01((t - (L("24").start - 0.3)) / 0.6);

  return <AbsoluteFill style={{ background: "#c4d3e3" }}>
    <Audio src={staticFile("gc1-mix.wav")} />
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 6, 16], fov: 40 }} shadows gl={gl}>
      <OfficeLights /><Rig cam={cam} look={cam0.look} fov={cam0.fov} />
      <Screens t={t} />
      <Shadowed><FinnLP pos={[-2.35, 0, 0.5]} rotY={0.5} squash={env("N") * 0.06} blink={blink(0.6)} brow={finnBrow} tilt={ln && talking(ln) && ln.id === "13" ? 0.05 : 0} clip={ln && talking(ln) && ln.id === "13" ? 0.5 : 0.25} armR={ln && talking(ln) && ln.id === "13" ? 0.6 : 0} /></Shadowed>
      <Shadowed><AdaLP pos={[2.35, 0, 0.5]} rotY={-0.5} scan={adaScan} dish={t * 0.9} blink={blink(1.7)} squash={env("D") * 0.03} lines={adaLines} /></Shadowed>
      <Shadowed><group position={[0, 0.7, -2.2]}><mesh position={[0, 0.2, 0]}><boxGeometry args={[2.6, 0.5, 1.8]} /><meshStandardMaterial color="#3a4b5e" flatShading /></mesh><mesh position={[0, 0.7, 0]}><boxGeometry args={[2.4, 0.5, 1.6]} /><meshStandardMaterial color="#5a6f85" flatShading /></mesh>
        <ClaireLP pos={[0, 0.95, 0]} paddle={paddle as "none" | "open" | "maybe" | "scroll" | "viewed"} raise={raise} shake={rM > 0.5 ? Math.sin(t * 16) * 0.06 : 0} squash={env("C") * 0.03} blink={blink(2.4)} tilt={talking(lc) ? Math.sin(t * 3) * 0.03 : 0} /></group></Shadowed>
      {!["SC", "SR", "SL", "CLAIRE"].includes(sh.key) && <Shadowed><FounderLP pos={[0.1, 0, 3.1]} scale={0.88} hood="#1c2733" blink={blink(0.2)} brow={fs.brow} eyeScale={fs.eyeScale} mouth={talking(lf) ? "talk" : fs.mouth} open={talking(lf) ? env("F") : 0} sweat={fs.sweat} armL={fs.arms} armR={-fs.arms} headTilt={fs.tilt} bob={Math.sin(t * 2) * 0.03} /></Shadowed>}

    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(to top, rgba(8,12,17,0.88), rgba(8,12,17,0))" }} />
    {!bare && t < L("24").start && LINES.map((l) => (t >= l.start - 0.05 && t <= l.end + 0.25) ? <div key={l.id} style={{ position: "absolute", left: 60, right: 60, bottom: 150, textAlign: "center", fontFamily: sans, opacity: interpolate(t, [l.start - 0.05, l.start + 0.1, l.end + 0.05, l.end + 0.25], [0, 1, 1, 0], clamp) }}>
      <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: 6, color: SP_COL[l.sp], marginBottom: 12, textShadow: "0 2px 12px #000" }}>{SP_NAME[l.sp]}</div>
      <div style={{ fontWeight: 700, fontSize: 52, lineHeight: 1.16, color: BONE, textShadow: "0 2px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.8)" }}>{l.text.replace(/\[[^\]]*\]\s*/g, "")}</div></div> : null)}
    {!bare && t < L("24").start - 0.2 && <div style={{ position: "absolute", top: 70, left: 28, right: 28, display: "flex", gap: 14, justifyContent: "center" }}>
      {([["N", "FINN", "THE BIDDER", "works for you", "#c3ccd6"], ["D", "ADA", "THE ALGORITHM", "estimates your rank", UWG], ["C", "CLAIRE", "THE CLIENT AGENT", "reads like your client", GOLD]] as const).map(([sp, nm, role, sub, col]) => { const on = talking(sp === "N" ? ln : sp === "D" ? ld : lc); return <div key={sp} style={{ flex: 1, textAlign: "center", fontFamily: sans, padding: "14px 8px 16px", borderRadius: 26, background: on ? "rgba(8,12,17,0.98)" : "rgba(8,12,17,0.93)", border: `${on ? 5 : 2}px solid ${on ? col : "rgba(233,237,241,0.25)"}`, opacity: on ? 1 : 0.8, transform: on ? "scale(1.05)" : "none" }}>
        <div style={{ fontWeight: 600, fontSize: 24, letterSpacing: 5, color: BONE }}>{nm}</div>
        <div style={{ fontWeight: 800, fontSize: 28, color: col, marginTop: 2 }}>{role}</div><div style={{ fontWeight: 500, fontSize: 20, color: "rgba(233,237,241,0.75)", marginTop: 2 }}>{sub}</div></div>; })}
    </div>}
    {end > 0 && <AbsoluteFill style={{ background: "#0a0e12", opacity: end }}>
      <img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 380, left: 410, width: 260, height: 260, borderRadius: 60 }} />
      <div style={{ position: "absolute", top: 690, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 36, letterSpacing: 14, color: BONE }}>GROUNDCREW</div>
      <div style={{ position: "absolute", top: 760, left: 40, right: 40, textAlign: "center", fontFamily: serifI, fontSize: 92, lineHeight: 1.02, color: GOLD }}>Freelance Crew<br />for Upwork</div>
      <div style={{ position: "absolute", top: 1000, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: "rgba(233,237,241,0.9)" }}>Three agents for every proposal.<br />Finn writes it. Ada checks it. Claire reads it.</div>
      <div style={{ position: "absolute", top: 1230, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 46, letterSpacing: 2, color: "#061a02", background: UWG, borderRadius: 80, padding: "26px 64px" }}>Comment CREW for details</div></div>
      <div style={{ position: "absolute", top: 1390, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: 2, color: BONE }}>groundcrew.studio</div>
      <div style={{ position: "absolute", bottom: 120, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, color: "rgba(233,237,241,0.55)" }}>Independent tool. Not affiliated with Upwork.</div>
      <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 36, color: UWG }}>Next: Sam replies.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
