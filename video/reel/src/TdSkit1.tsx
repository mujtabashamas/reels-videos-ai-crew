import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import TL from "./td1-timeline.json";
import { FounderLP, Rig } from "./Mini3D";
import { OfficeWorld, OfficeLights, Shadowed } from "./FreelanceOffice3D";
import { ScoutLP, SentinelLP, MarshalLP, WardenLP, MentorLP, QuantLP } from "./TradingCrew3D";

const sans = loadSans("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const clampO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#e0bd68", BONE = "#e9edf1", CORAL = "#d4675b", MINT = "#4fb58e", GRN = "#6ee05a";
const gl = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 } as const;
type Sp = "F" | "S" | "E" | "M" | "W" | "N" | "Q";
type Line = { id: string; sp: Sp; text: string; start: number; end: number };
const LINES = TL.lines as Line[];
const ENV = TL.env as unknown as Record<Sp, number[]>;
export const TD1_TOTAL = Math.round(((TL.total as number) + 4.2) * 10) / 10;
export const TD1_FRAMES = Math.round(TD1_TOTAL * 30);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const D_END = TL.total as number;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- cameras ----------
type V3 = [number, number, number];
const POS: Record<string, { x: number; y: number; z: number }> = { SCOUT: { x: -3, y: 0.9, z: -1.8 }, MARSHAL: { x: 0, y: 0.9, z: -1.8 }, WARDEN: { x: 3, y: 0.9, z: -1.8 }, SENTINEL: { x: -3, y: 0, z: 1.2 }, MENTOR: { x: 0, y: 0, z: 1.2 }, QUANT: { x: 3, y: 0, z: 1.2 } };
const agentCam = (k: string): { cam: V3; look: V3; fov: number } => { const p = POS[k]; return p.z < 0 ? { cam: [p.x * 0.8, 3.3, 7.7], look: [p.x, 2.4, -1.8], fov: 36 } : { cam: [p.x * 0.8, 2.4, 10.7], look: [p.x, 1.5, 1.2], fov: 36 }; };
const CAMS: Record<string, { cam: V3; look: V3; fov: number }> = {
  WIDE: { cam: [0, 6.5, 21], look: [0, 1.9, 0], fov: 40 },
  TRADER: { cam: [0.5, 2.3, 14.3], look: [0, 1.5, 4.8], fov: 36 },
  SC: { cam: [0, 4.3, 14.5], look: [0, 3.6, -7], fov: 38 },
  SR: { cam: [4.6, 3.9, 12.5], look: [8.6, 3.2, -5.4], fov: 38 },
  SL: { cam: [-4.6, 3.9, 12.5], look: [-8.6, 3.2, -5.4], fov: 38 },
  ...Object.fromEntries(Object.keys(POS).map((k) => [k, agentCam(k)])),
};
const SHOT_OF: Record<string, string> = { "01": "TRADER", "02": "MARSHAL", "03": "TRADER", "04": "SCOUT", "05": "SENTINEL", "06": "WARDEN", "07": "WARDEN", "08": "TRADER", "09": "WARDEN", "10": "TRADER", "11": "QUANT", "12": "MENTOR", "13": "TRADER", "14": "MARSHAL", "15": "MENTOR", "16": "SENTINEL", "17": "WIDE" };
const SPLIT: Record<string, [string, number]> = { "04": ["SL", 0.3], "07": ["SR", 0.4], "12": ["SR", 0.4], "15": ["SR", 0.25] };
const shotAt = (t: number) => {
  if (t >= D_END + 0.1) return { key: "WIDE", a: D_END, b: D_END + 4.2 };
  const idx = LINES.findIndex((l, i) => t >= l.start - 0.15 && (i === LINES.length - 1 || t < LINES[i + 1].start - 0.15));
  const l = LINES[Math.max(0, idx)]; const a = l.start - 0.15, b = (LINES[idx + 1]?.start ?? l.end + 1) - 0.15;
  let key = SHOT_OF[l.id] || "WIDE"; const sp = SPLIT[l.id]; if (sp && (t - a) / (b - a) > sp[1]) key = sp[0];
  return { key, a, b };
};

// ---------- screens (drawn live, generic candles, no platform logo) ----------
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const shell = (title: string, tag: string) => { const W = 1536, H = 1152, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; g.fillStyle = "#0d1218"; rr(g, 6, 6, W - 12, H - 12, 44); g.fill(); g.strokeStyle = "rgba(233,237,241,0.2)"; g.lineWidth = 4; rr(g, 6, 6, W - 12, H - 12, 44); g.stroke(); g.fillStyle = MINT; g.beginPath(); g.arc(70, 78, 14, 0, 7); g.fill(); g.fillStyle = BONE; g.font = "600 46px Inter, Arial, sans-serif"; g.fillText(title, 102, 94); g.font = "600 30px Inter, Arial, sans-serif"; const w2 = g.measureText(tag).width + 56; g.strokeStyle = "rgba(224,189,104,0.75)"; g.lineWidth = 3; rr(g, W - w2 - 50, 46, w2, 64, 32); g.stroke(); g.fillStyle = GOLD; g.fillText(tag, W - w2 - 22, 90); g.fillStyle = "rgba(233,237,241,0.12)"; g.fillRect(50, 140, W - 100, 3); return { c, g, W, H }; };
const fin = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, w = "600") => { g.font = `${w} ${size}px Inter, Arial, sans-serif`; g.fillStyle = col; g.fillText(s, x, y); };
const typed = (s: string, p: number) => s.slice(0, Math.floor(s.length * clamp01(p)));
const T = { s2: L("02").start, s4: L("04").start, e4: L("04").end, s5: L("05").start, s6: L("06").start, s7: L("07").start, e7: L("07").end, s10: L("10").start, s11: L("11").start, s12: L("12").start, e12: L("12").end, s14: L("14").start, s15: L("15").start, s16: L("16").start };
const LINE_Y = [250, 300, 345, 395, 440, 490, 535, 585, 640, 700, 760]; const TOUCH = 4;
const drawLeft = (t: number) => { const { c, g, W } = shell("gold · M15", "Scout's lines"); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); let p = 560;
  for (let i = 0; i < 44; i++) { const o = p, cl = p + (r() - 0.52) * 60, hi = Math.max(o, cl) + r() * 28, lo = Math.min(o, cl) - r() * 28; g.strokeStyle = g.fillStyle = cl >= o ? MINT : CORAL; const x = 90 + i * 31; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 330 + (900 - hi) * 0.8); g.lineTo(x, 330 + (900 - lo) * 0.8); g.stroke(); g.fillRect(x - 9, 330 + (900 - Math.max(o, cl)) * 0.8, 18, Math.max(6, Math.abs(cl - o) * 0.8)); p = cl; }
  const n = t < T.s4 ? 0 : Math.min(11, Math.floor(((t - T.s4) / Math.max(1, T.e4 - T.s4 - 0.6)) * 11) + 1);
  for (let i = 0; i < n; i++) { const touch = i === TOUCH && t >= T.s5 && t < T.s14; const hot = touch && Math.floor(t * 6) % 2 === 0; g.strokeStyle = touch ? (hot ? CORAL : GOLD) : i % 2 ? "#c3ccd6" : GOLD; g.lineWidth = touch ? 6 : 3; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(60, LINE_Y[i] + 120); g.lineTo(1470, LINE_Y[i] + 120); g.stroke(); }
  g.setLineDash([]); if (t >= T.s5 && t < T.s14) { g.fillStyle = CORAL; rr(g, W - 330, LINE_Y[TOUCH] + 70, 250, 64, 32); g.fill(); txt(g, "TOUCH", W - 290, LINE_Y[TOUCH] + 115, 38, "#0d1218", "800"); }
  return fin(c); };
const drawCenter = (t: number) => { const { c, g, W } = shell("day status", "Marshal"); const stop = t >= T.s2 + 0.6; const col = stop ? CORAL : GOLD;
  g.fillStyle = stop ? "rgba(212,103,91,0.18)" : "rgba(224,189,104,0.14)"; rr(g, 70, 200, W - 140, 330, 40); g.fill(); g.strokeStyle = col; g.lineWidth = 6; rr(g, 70, 200, W - 140, 330, 40); g.stroke(); g.font = "800 210px Inter, Arial, sans-serif"; g.fillStyle = col; g.fillText(stop ? "STOP" : "CAUTION", 130, 440);
  [["Losses in a row", "2"], ["Day limit used", "70%"], ["Cool-down", t >= T.s14 ? "60 min" : "-"]].forEach(([k, v], i) => { const y = 600 + i * 150; g.fillStyle = "#121a22"; rr(g, 70, y, W - 140, 120, 28); g.fill(); if (i === 2 && t >= T.s14) { g.strokeStyle = GOLD; g.lineWidth = 4; rr(g, 70, y, W - 140, 120, 28); g.stroke(); } txt(g, k, 110, y + 76, 44, "#a3aebb", "500"); g.font = "800 56px Inter, Arial, sans-serif"; const w = g.measureText(v).width; txt(g, v, W - 110 - w, y + 80, 56, BONE, "800"); });
  return fin(c); };
const drawRight = (t: number) => {
  if (t < T.s6) { const { c, g } = shell("warden", "red team"); txt(g, "No trade to check.", 70, 260, 52, "#6f7e8d", "500"); return fin(c); }
  if (t < T.s7) { const { c, g, W } = shell("warden", "red team"); g.fillStyle = "rgba(224,189,104,0.14)"; rr(g, 60, 200, W - 120, 330, 36); g.fill(); txt(g, "Alert: touched", 100, 300, 64, GOLD, "800"); txt(g, "A touch is not a close.", 100, 390, 46, BONE, "600"); txt(g, "Valid only if the M15 candle closes", 100, 460, 40, "#a3aebb", "500"); txt(g, "beyond the line.", 100, 510, 40, "#a3aebb", "500"); return fin(c); }
  if (t < T.s10) { const { c, g, W } = shell("warden", "red team"); [["Trade", "SELL gold", BONE], ["Stop", "12 points", BONE], ["Lot", "4x usual", CORAL]].forEach(([k, v, col], i) => { const y = 200 + i * 150; g.fillStyle = "#121a22"; rr(g, 60, y, W - 120, 124, 26); g.fill(); txt(g, k, 100, y + 78, 44, "#a3aebb", "500"); g.font = "800 54px Inter, Arial, sans-serif"; const w = g.measureText(v).width; txt(g, v, W - 100 - w, y + 82, 54, col, "800"); });
    if (t >= T.e7 - 0.4) { g.save(); g.translate(W / 2 + 120, 860); g.rotate(-0.15); g.strokeStyle = CORAL; g.lineWidth = 12; rr(g, -330, -120, 660, 240, 30); g.stroke(); g.font = "800 190px Inter, Arial, sans-serif"; g.fillStyle = CORAL; g.fillText("SKIP", -250, 60); g.restore(); } return fin(c); }
  if (t < T.s12) { const { c, g } = shell("quant", "sample size"); const k = Math.min(7, Math.floor((t - T.s11) / 0.35) + 1); for (let i = 0; i < 7; i++) { if (t >= T.s11 - 0.5 && i < k) { g.fillStyle = [MINT, CORAL, CORAL, MINT, CORAL, MINT, CORAL][i]; g.beginPath(); g.arc(160 + i * 190, 520, 56, 0, 7); g.fill(); } }
    if (t >= T.s11 - 0.5) { txt(g, "n = 7", 100, 800, 200, GOLD, "800"); txt(g, "an anecdote with a spreadsheet", 100, 900, 46, "#a3aebb", "500"); } return fin(c); }
  const { c, g, W } = shell("journal", "Mentor"); const e: [string, string][] = [["Mon", "Skipped a setup. Waited for the close."], ["Tue", "Moved a stop. Noted, kindly."]];
  e.forEach(([d, x], i) => { const y = 190 + i * 150; g.fillStyle = "#121a22"; rr(g, 60, y, W - 120, 124, 26); g.fill(); txt(g, d, 100, y + 52, 34, GOLD, "700"); txt(g, x, 100, y + 98, 38, "#c3ccd6", "500"); });
  g.fillStyle = "#121a22"; rr(g, 60, 500, W - 120, 124, 26); g.fill(); txt(g, "Wed", 100, 552, 34, GOLD, "700"); txt(g, typed("Third trade today, to make it back.", (t - T.s12 - 0.4) / Math.max(1, T.e12 - T.s12 - 1)), 100, 598, 38, "#c3ccd6", "500");
  if (t >= T.s15) { g.fillStyle = "rgba(79,181,142,0.16)"; rr(g, 60, 660, W - 120, 124, 26); g.fill(); g.strokeStyle = MINT; g.lineWidth = 4; rr(g, 60, 660, W - 120, 124, 26); g.stroke(); txt(g, "Wed", 100, 712, 34, GOLD, "700"); txt(g, "One trade not taken. ✓", 100, 758, 42, MINT, "700"); }
  return fin(c); };
const Screens: React.FC<{ t: number }> = ({ t }) => { const k = Math.floor(t * 15); const a = useMemo(() => drawLeft(k / 15), [k]), b = useMemo(() => drawCenter(k / 15), [k]), cc = useMemo(() => drawRight(k / 15), [k]); return <OfficeWorld texL={a} texC={b} texR={cc} />; };

// ---------- acting ----------
const AG: Record<string, { sp: Sp; name: string; job: string; col: string }> = { SCOUT: { sp: "S", name: "SCOUT", job: "chart lines", col: "#d9a066" }, SENTINEL: { sp: "E", name: "SENTINEL", job: "alerts", col: "#ffb020" }, MARSHAL: { sp: "M", name: "MARSHAL", job: "day risk", col: "#e9edf1" }, WARDEN: { sp: "W", name: "WARDEN", job: "red team", col: "#c9a46a" }, MENTOR: { sp: "N", name: "MENTOR", job: "journal", col: "#7fb08a" }, QUANT: { sp: "Q", name: "QUANT", job: "numbers", col: "#9db4d6" } };
const SP_NAME: Record<Sp, string> = { F: "YOU", S: "SCOUT", E: "SENTINEL", M: "MARSHAL", W: "WARDEN", N: "MENTOR", Q: "QUANT" };
const SP_COL: Record<Sp, string> = { F: BONE, S: "#d9a066", E: "#ffb020", M: "#e9edf1", W: "#c9a46a", N: "#7fb08a", Q: "#9db4d6" };
type FS = { brow: number; eyeScale: number; mouth: "smile" | "grin" | "flat" | "frown" | "o"; sweat: boolean; arms: number; tilt: number };
const FREE_STATE: Record<string, Partial<FS>> = { "01": { brow: 0.4, mouth: "frown", sweat: true }, "03": { brow: 1.5, mouth: "o", eyeScale: 1.1 }, "08": { brow: -0.2, mouth: "frown" }, "10": { brow: 1.7, mouth: "frown", sweat: true }, "13": { brow: 0.3, mouth: "flat", tilt: 0.05 } };

export const TdSkit1: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), t = f / 30;
  const sh = shotAt(t); const cam0 = CAMS[sh.key]; const k = clamp01((t - sh.a) / Math.max(0.5, sh.b - sh.a));
  const cam: V3 = [cam0.cam[0] + Math.sin(t * 0.6) * 0.1 + (k - 0.5) * 0.25, cam0.cam[1] + Math.cos(t * 0.5) * 0.05, cam0.cam[2] - k * 0.25];
  const lastOf = (sp: Sp) => LINES.filter((l) => l.sp === sp && l.start - 0.05 <= t).slice(-1)[0];
  const talking = (l?: Line) => !!l && l.start <= t && t <= l.end;
  const env = (sp: Sp) => ENV[sp][f] || 0;
  const lf = lastOf("F"); const fs: FS = { brow: 0, eyeScale: 1, mouth: "smile", sweat: t < L("13").start, arms: 0.2, tilt: 0, ...(lf ? FREE_STATE[lf.id] || {} : {}) };
  const blink = (o: number) => ((t + o) % 3.4) < 0.11 ? 1 : 0;
  const tk = (sp: Sp) => talking(lastOf(sp));
  const sirenOn = (tk("E") ? 0.5 + 0.5 * Math.sin(t * 16) : 0.35);
  const end = clamp01((t - (L("17").start - 0.3)) / 0.6);
  const hideTrader = !["TRADER", "WIDE"].includes(sh.key);
  const P = (k: string): [number, number, number] => [POS[k].x, POS[k].y, POS[k].z];
  return <AbsoluteFill style={{ background: "#c4d3e3" }}>
    <Audio src={staticFile("td1-mix.wav")} />
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 6, 16], fov: 40 }} shadows gl={gl}>
      <OfficeLights /><Rig cam={cam} look={cam0.look} fov={cam0.fov} />
      <Screens t={t} />
      <mesh position={[0, 0.45, -1.8]} castShadow receiveShadow><boxGeometry args={[10.5, 0.9, 3.2]} /><meshStandardMaterial color="#8da0b6" flatShading roughness={0.8} /></mesh>
      <Shadowed><ScoutLP pos={P("SCOUT")} squash={env("S") * 0.05} blink={blink(0.4)} brow={tk("S") ? 1 : 0} tilt={tk("S") ? Math.sin(t * 4) * 0.05 : 0} /></Shadowed>
      <Shadowed><MarshalLP pos={P("MARSHAL")} squash={env("M") * 0.04} blink={blink(1.1)} brow={tk("M") ? 1 : 0} /></Shadowed>
      <Shadowed><WardenLP pos={P("WARDEN")} squash={env("W") * 0.04} blink={blink(2.0)} brow={tk("W") ? 1 : 0} tilt={tk("W") ? Math.sin(t * 2.5) * 0.03 : 0} /></Shadowed>
      {sh.key !== "SCOUT" && <Shadowed><SentinelLP pos={P("SENTINEL")} siren={sirenOn} squash={env("E") * 0.06} blink={blink(0.8)} tilt={tk("E") ? Math.sin(t * 20) * 0.03 : 0} brow={tk("E") ? 2 : 0} /></Shadowed>}
      {sh.key !== "MARSHAL" && <Shadowed><MentorLP pos={P("MENTOR")} squash={env("N") * 0.03} blink={blink(1.6)} tilt={tk("N") ? Math.sin(t * 2) * 0.03 : 0} /></Shadowed>}
      {sh.key !== "WARDEN" && <Shadowed><QuantLP pos={P("QUANT")} squash={env("Q") * 0.02} blink={blink(2.6)} /></Shadowed>}
      {!hideTrader && <Shadowed><FounderLP pos={[0, 0, 4.8]} scale={0.95} hood="#1c2733" blink={blink(0.2)} brow={fs.brow} eyeScale={fs.eyeScale} mouth={talking(lf) ? "talk" : fs.mouth} open={talking(lf) ? env("F") : 0} sweat={fs.sweat} armL={fs.arms} armR={-fs.arms} headTilt={fs.tilt} bob={Math.sin(t * 2) * 0.03} /></Shadowed>}
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(to top, rgba(8,12,17,0.88), rgba(8,12,17,0))" }} />
    {!bare && t < L("17").start - 0.2 && <div style={{ position: "absolute", top: 64, left: 18, right: 18, display: "flex", gap: 8, justifyContent: "center" }}>
      {Object.values(AG).map((a) => { const on = tk(a.sp); return <div key={a.sp} style={{ flex: 1, textAlign: "center", fontFamily: sans, padding: "10px 2px 11px", borderRadius: 18, background: on ? "rgba(8,12,17,0.98)" : "rgba(8,12,17,0.9)", border: `${on ? 4 : 2}px solid ${on ? a.col : "rgba(233,237,241,0.22)"}`, opacity: on ? 1 : 0.8, transform: on ? "scale(1.06)" : "none" }}>
        <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: 1.5, color: a.col }}>{a.name}</div><div style={{ fontWeight: 500, fontSize: 14, color: "rgba(233,237,241,0.75)", marginTop: 1 }}>{a.job}</div></div>; })}
    </div>}
    {!bare && t < L("17").start && LINES.map((l) => (t >= l.start - 0.05 && t <= l.end + 0.25) ? <div key={l.id} style={{ position: "absolute", left: 60, right: 60, bottom: 150, textAlign: "center", fontFamily: sans, opacity: interpolate(t, [l.start - 0.05, l.start + 0.1, l.end + 0.05, l.end + 0.25], [0, 1, 1, 0], clampO) }}>
      <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: 6, color: SP_COL[l.sp], marginBottom: 12, textShadow: "0 2px 12px #000" }}>{SP_NAME[l.sp]}</div>
      <div style={{ fontWeight: 700, fontSize: 52, lineHeight: 1.16, color: BONE, textShadow: "0 2px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.8)" }}>{l.text.replace(/\[[^\]]*\]\s*/g, "")}</div></div> : null)}
    {end > 0 && <AbsoluteFill style={{ background: "#0a0e12", opacity: end }}>
      <img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 400, left: 410, width: 260, height: 260, borderRadius: 60 }} />
      <div style={{ position: "absolute", top: 710, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 36, letterSpacing: 14, color: BONE }}>GROUNDCREW</div>
      <div style={{ position: "absolute", top: 780, left: 40, right: 40, textAlign: "center", fontFamily: serifI, fontSize: 96, lineHeight: 1.02, color: GOLD }}>Trading Desk<br />Crew</div>
      <div style={{ position: "absolute", top: 1040, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: "rgba(233,237,241,0.9)" }}>Six agents for your desk.<br />You click. Always.</div>
      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 46, letterSpacing: 2, color: "#061a02", background: GRN, borderRadius: 80, padding: "24px 60px" }}>Details in the description</div></div>
      <div style={{ position: "absolute", bottom: 120, left: 80, right: 80, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 26, lineHeight: 1.4, color: "rgba(233,237,241,0.55)" }}>Not financial advice. Independent tool. It never places trades.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
