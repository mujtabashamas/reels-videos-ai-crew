import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

// Flight Deck in true pixel art: sprites drawn on a small grid with a limited palette, 1px outlines, hard-edged upscale.
const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const PX = 6;
export const P = { INK: "#05080b", INK2: "#0a0e12", SLATE: "#141a21", PANEL: "#1c2733", PANEL_L: "#2a3441", STEEL: "#3a4b5e", STEEL_L: "#5a6f85", STEEL_D: "#26323f", MUTED: "#c3ccd6", MUTED_D: "#8fa0b1", BONE: "#e9edf1", GOLD: "#e0bd68", GOLD_L: "#f0d896", GOLD_D: "#b8963f", MINT: "#4fb58e", CORAL: "#d4675b", UW: "#14a800", UWG: "#6ee05a", UWD: "#0b5c00", SKIN: "#f0cfae", SKIN_D: "#d9aa80", HAIR: "#3a2a22", HAIR_L: "#5a4232", BROWN: "#4a3623", GLASS: "#9fd8ff" };

const FONT: Record<string, string[]> = {
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."], E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."], G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"], I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", ".#."], K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"], M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"], O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."], Q: [".#.", "#.#", "#.#", ".##", "..#"], R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."], U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], W: ["#.#", "#.#", "###", "###", "#.#"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"], Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"], "3": ["##.", "..#", ".#.", "..#", "##."], "4": ["#.#", "#.#", "###", "..#", "..#"], "#": ["#.#", "###", "#.#", "###", "#.#"], "-": ["...", "...", "###", "...", "..."], ".": ["...", "...", "...", "...", ".#."], ",": ["...", "...", "...", ".#.", "#.."], "?": ["##.", "..#", ".#.", "...", ".#."], "/": ["..#", "..#", ".#.", "#..", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], " ": ["..", "..", "..", "..", ".."],
};
export const textW = (s: string) => s.split("").reduce((a, ch) => a + (ch === " " ? 3 : 4), 0) - 1;
export const drawText = (c: CanvasRenderingContext2D, s: string, x: number, y: number, col: string) => { let cx = x; c.fillStyle = col; for (const chRaw of s) { const ch = chRaw.toUpperCase(); const g = FONT[ch] || FONT[" "]; g.forEach((row, j) => row.split("").forEach((v, i) => { if (v === "#") c.fillRect(cx + i, y + j, 1, 1); })); cx += ch === " " ? 3 : 4; } };

const R = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const dot = (c: CanvasRenderingContext2D, x: number, y: number, col: string) => R(c, x, y, 1, 1, col);
const cut = (c: CanvasRenderingContext2D, pts: [number, number][]) => pts.forEach(([x, y]) => c.clearRect(x, y, 1, 1));

// sprite: draw onto an offscreen canvas, then add a 1px dark outline
const sprite = (w: number, h: number, fn: (c: CanvasRenderingContext2D) => void, outline = P.INK) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!; c.imageSmoothingEnabled = false; fn(c);
  const d = c.getImageData(0, 0, w, h), out = document.createElement("canvas"); out.width = w; out.height = h; const o = out.getContext("2d")!; o.fillStyle = outline;
  const A = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d.data[(y * w + x) * 4 + 3]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) o.fillRect(x, y, 1, 1);
  o.drawImage(cv, 0, 0); return out;
};

// ---------------- FINN, the Bidder (pilot): 48 x 64 ----------------
export const finn = (o: { blink?: number; brow?: number; gesture?: number } = {}) => sprite(48, 64, (c) => {
  const { blink = 0, brow = 0, gesture = 0 } = o;
  R(c, 14, 50, 8, 10, P.STEEL_D); R(c, 26, 50, 8, 10, P.STEEL_D); R(c, 13, 59, 10, 4, P.INK2); R(c, 25, 59, 10, 4, P.INK2);
  R(c, 9, 26, 30, 25, P.STEEL); R(c, 9, 26, 3, 25, P.STEEL_L); R(c, 36, 26, 3, 25, P.STEEL_D);
  R(c, 9, 47, 30, 3, P.PANEL); R(c, 22, 47, 4, 3, P.BONE); R(c, 20, 26, 8, 20, P.BONE); R(c, 23, 28, 2, 16, P.GOLD_D);
  R(c, 8, 24, 7, 3, P.BONE); R(c, 33, 24, 7, 3, P.BONE); R(c, 8, 27, 7, 1, P.MUTED_D); R(c, 33, 27, 7, 1, P.MUTED_D);
  R(c, 3, 28, 6, 16, P.STEEL_D); R(c, 3, 44, 6, 5, P.BONE);
  R(c, 39, 28 - gesture, 6, 16, P.STEEL_D); R(c, 39, 44 - gesture * 2, 6, 5, P.BONE);
  R(c, 0, 33, 10, 15, P.BROWN); R(c, 1, 34, 8, 13, P.BONE); [36, 39, 42, 45].forEach((y, i) => R(c, 2, y, 6 - (i % 2) * 2, 1, P.MUTED_D)); R(c, 3, 32, 4, 2, P.MUTED);
  R(c, 11, 6, 26, 21, P.MUTED); R(c, 11, 6, 2, 21, P.BONE); R(c, 35, 6, 2, 21, P.MUTED_D); cut(c, [[11, 6], [36, 6], [11, 26], [36, 26]]);
  R(c, 14, 14, 20, 10, P.INK2); R(c, 15, 15, 18, 1, P.PANEL);
  const eh = blink ? 1 : 5; R(c, 16, 16 + (blink ? 2 : 0), 6, eh, P.BONE); R(c, 26, 16 + (blink ? 2 : 0), 6, eh, P.BONE);
  if (!blink) { R(c, 18, 17, 2, 3, P.INK); R(c, 28, 17, 2, 3, P.INK); }
  R(c, 15, 12 + (brow ? -1 : 0), 7, 2, P.INK); R(c, 26, 12 + (brow ? -1 : 0), 7, 2, P.INK); dot(c, 22, 13, P.INK); dot(c, 26, 13, P.INK);
  R(c, 10, 2, 28, 6, P.SLATE); R(c, 10, 2, 28, 1, P.PANEL_L); R(c, 12, 8, 24, 2, P.INK2); cut(c, [[10, 2], [37, 2]]);
  R(c, 14, 3, 8, 5, P.BONE); R(c, 15, 4, 6, 3, P.GLASS); R(c, 26, 3, 8, 5, P.BONE); R(c, 27, 4, 6, 3, P.GLASS); R(c, 22, 5, 4, 1, P.BONE); dot(c, 16, 4, P.BONE); dot(c, 28, 4, P.BONE);
});

// ---------------- ADA, the Algorithm (navigator; Upwork-green hint): 48 x 64 ----------------
export const ada = (o: { scan?: number; blink?: number; lines?: boolean } = {}) => sprite(48, 64, (c) => {
  const { scan = 0, blink = 0 } = o;
  R(c, 16, 52, 5, 8, P.STEEL_L); R(c, 27, 52, 5, 8, P.STEEL_L); R(c, 14, 59, 9, 4, P.INK2); R(c, 25, 59, 9, 4, P.INK2);
  R(c, 10, 32, 28, 21, P.MUTED); R(c, 10, 32, 3, 21, P.BONE); R(c, 35, 32, 3, 21, P.MUTED_D); R(c, 10, 50, 28, 3, P.UW); R(c, 10, 50, 28, 1, P.UWG);
  R(c, 14, 35, 20, 13, P.INK2); R(c, 15, 36, 18, 11, "#04120a"); R(c, 17, 38, 8, 1, P.UWG); R(c, 17, 41, 13, 1, P.UW); R(c, 17, 44, 6, 1, P.UWG); R(c, 27, 38, 4, 1, P.UW); dot(c, 31, 44, P.UWG);
  R(c, 5, 33, 4, 4, P.BONE); R(c, 5, 37, 3, 11, P.STEEL_L); R(c, 4, 47, 5, 4, P.PANEL); R(c, 39, 33, 4, 4, P.BONE); R(c, 40, 37, 3, 11, P.STEEL_L); R(c, 39, 47, 5, 4, P.PANEL);
  R(c, 22, 30, 4, 3, P.PANEL);
  R(c, 10, 12, 28, 19, P.BONE); R(c, 36, 12, 2, 19, P.MUTED_D); cut(c, [[10, 12], [37, 12], [10, 30], [37, 30]]);
  R(c, 13, 17, 22, 9, "#04100a"); R(c, 14, 18, 20, 1, "#0a2a14");
  if (!blink) { R(c, 14 + scan, 20, 11, 5, "#0b3a0e"); R(c, 16 + scan, 21, 7, 3, P.UWG); R(c, 17 + scan, 22, 5, 1, "#d9ffd0"); } else R(c, 18, 22, 12, 1, P.UWG);
  R(c, 23, 7, 2, 5, P.PANEL); R(c, 16, 3, 16, 3, P.BONE); R(c, 18, 6, 12, 2, P.MUTED_D); R(c, 17, 2, 14, 1, P.BONE); R(c, 30, 1, 4, 2, P.UWG); dot(c, 34, 0, P.UWG);
});

// ---------------- CLAIRE, the Client (passenger): 64 x 64 ----------------
const PADDLE: Record<string, { bg: string; fg: string; l1: string; l2?: string }> = { open: { bg: P.MINT, fg: P.INK, l1: "OPEN" }, maybe: { bg: P.GOLD, fg: P.INK, l1: "MAYBE" }, scroll: { bg: P.CORAL, fg: P.BONE, l1: "SCROLL", l2: "PAST" } };
export const claire = (o: { blink?: number; paddle?: "none" | "open" | "maybe" | "scroll"; smile?: number; raise?: number } = {}) => sprite(76, 64, (c) => {
  const { blink = 0, paddle = "none", smile = 1, raise = 0 } = o;
  R(c, 18, 50, 5, 10, "#2a3441"); R(c, 26, 50, 5, 10, "#2a3441"); R(c, 16, 59, 8, 4, P.BONE); R(c, 25, 59, 8, 4, P.BONE);
  // A-line coat
  for (let y = 27; y <= 51; y++) { const w = 14 + Math.floor((y - 27) * 0.5); const x = 24 - Math.floor(w / 2); R(c, x, y, w, 1, P.GOLD); R(c, x, y, 2, 1, P.GOLD_L); R(c, x + w - 3, y, 3, 1, P.GOLD_D); }
  R(c, 17, 40, 15, 2, P.GOLD_D); R(c, 23, 40, 3, 2, P.GOLD_L);
  [31, 35, 45].forEach((y) => dot(c, 24, y, P.GOLD_L)); R(c, 18, 26, 12, 3, P.BONE); R(c, 22, 28, 4, 2, P.MUTED);
  R(c, 28, 33, 5, 3, P.BONE); dot(c, 29, 34, P.MUTED_D);
  // left arm holds the boarding pass
  R(c, 10, 30, 5, 14, P.GOLD); R(c, 10, 30, 1, 14, P.GOLD_L); R(c, 10, 44, 5, 5, P.SKIN); R(c, 7, 44, 4, 6, P.BONE); R(c, 8, 45, 2, 1, P.MUTED_D); R(c, 8, 47, 2, 1, P.MUTED_D);
  // right arm raises the paddle
  const ry = -raise * 6;
  R(c, 34, 29 + ry, 5, 13, P.GOLD); R(c, 38, 24 + ry, 5, 6, P.SKIN); R(c, 36, 28 + ry, 8, 2, P.GOLD);
  if (paddle !== "none") { const pd = PADDLE[paddle]; R(c, 46, 25 + ry, 2, 12, P.BROWN); R(c, 40, 4 + ry, 33, 17, P.INK); R(c, 41, 5 + ry, 31, 15, pd.bg);
    const w1 = textW(pd.l1); drawText(c, pd.l1, 41 + Math.floor((31 - w1) / 2), (pd.l2 ? 7 : 10) + ry, pd.fg); if (pd.l2) { const w2 = textW(pd.l2); drawText(c, pd.l2, 41 + Math.floor((31 - w2) / 2), 13 + ry, pd.fg); } }
  // head: skin, bob, bun, glasses
  R(c, 15, 9, 18, 18, P.SKIN); R(c, 31, 9, 2, 18, P.SKIN_D); cut(c, [[15, 26], [32, 26]]);
  R(c, 12, 4, 24, 9, P.HAIR); R(c, 12, 6, 4, 20, P.HAIR); R(c, 32, 6, 4, 20, P.HAIR); R(c, 16, 10, 16, 3, P.HAIR); R(c, 14, 4, 20, 1, P.HAIR_L); R(c, 31, 1, 6, 4, P.HAIR_L); R(c, 33, 0, 3, 2, P.HAIR_L); cut(c, [[12, 4], [35, 4]]);
  R(c, 15, 15, 8, 7, P.INK); R(c, 25, 15, 8, 7, P.INK); R(c, 23, 17, 2, 1, P.INK);
  R(c, 16, 16, 6, 5, P.BONE); R(c, 26, 16, 6, 5, P.BONE);
  if (!blink) { R(c, 18, 17, 3, 3, "#5b3a22"); R(c, 28, 17, 3, 3, "#5b3a22"); dot(c, 19, 18, P.INK); dot(c, 29, 18, P.INK); dot(c, 18, 17, P.BONE); dot(c, 28, 17, P.BONE); } else { R(c, 16, 18, 6, 1, P.INK); R(c, 26, 18, 6, 1, P.INK); }
  dot(c, 16, 23, "#e8806f"); dot(c, 32, 23, "#e8806f"); dot(c, 24, 21, P.SKIN_D);
  if (smile > 0.5) { [[21, 23], [22, 24], [23, 24], [24, 24], [25, 24], [26, 24], [27, 23]].forEach(([x, y]) => dot(c, x, y, "#a1493c")); } else R(c, 22, 24, 6, 1, "#a1493c");
  dot(c, 13, 22, P.GOLD_L); dot(c, 35, 22, P.GOLD_L);
});

// ---------------- THE FREELANCER (you): 48 x 64 ----------------
export const freelancer = (o: { blink?: number; mouth?: "smile" | "grin" | "flat" | "o"; sweat?: boolean; armsUp?: number } = {}) => sprite(48, 64, (c) => {
  const { blink = 0, mouth = "smile", sweat = false, armsUp = 0 } = o;
  R(c, 17, 48, 6, 12, "#233a5a"); R(c, 25, 48, 6, 12, "#233a5a"); R(c, 16, 59, 8, 4, P.BONE); R(c, 24, 59, 8, 4, P.BONE);
  R(c, 12, 26, 24, 23, P.PANEL); R(c, 12, 26, 2, 23, P.PANEL_L); R(c, 20, 26, 8, 20, P.BONE); R(c, 29, 30, 3, 2, P.GOLD); R(c, 18, 25, 12, 2, P.INK2);
  R(c, 8, 28 - armsUp, 5, 16, P.PANEL); R(c, 8, 44 - armsUp * 2, 5, 5, P.SKIN); R(c, 35, 28 - armsUp, 5, 16, P.PANEL); R(c, 35, 44 - armsUp * 2, 5, 5, P.SKIN);
  R(c, 14, 6, 20, 19, P.SKIN); R(c, 32, 6, 2, 19, P.SKIN_D); cut(c, [[14, 24], [33, 24]]); R(c, 12, 14, 2, 4, P.SKIN_D); R(c, 34, 14, 2, 4, P.SKIN_D);
  R(c, 13, 3, 22, 8, P.HAIR); R(c, 13, 8, 3, 8, P.HAIR); R(c, 32, 8, 3, 8, P.HAIR); R(c, 17, 1, 15, 4, P.HAIR_L); R(c, 29, 0, 5, 3, P.HAIR_L); cut(c, [[13, 3], [34, 3]]);
  if (!blink) { R(c, 18, 14, 4, 4, P.INK); R(c, 27, 14, 4, 4, P.INK); dot(c, 19, 14, P.BONE); dot(c, 28, 14, P.BONE); } else { R(c, 18, 16, 4, 1, P.INK); R(c, 27, 16, 4, 1, P.INK); }
  R(c, 17, 12, 5, 1, "#2a1c14"); R(c, 27, 12, 5, 1, "#2a1c14"); dot(c, 24, 19, P.SKIN_D);
  if (mouth === "grin") { R(c, 20, 21, 9, 2, P.BONE); R(c, 20, 23, 9, 1, "#8a3d33"); } else if (mouth === "flat") R(c, 21, 22, 7, 1, "#8a3d33"); else if (mouth === "o") { R(c, 23, 21, 3, 3, "#5a1c18"); } else [[21, 21], [22, 22], [23, 22], [24, 22], [25, 22], [26, 22], [27, 21]].forEach(([x, y]) => dot(c, x, y, "#a1493c"));
  if (sweat) { R(c, 36, 8, 2, 3, P.GLASS); dot(c, 36, 11, P.BONE); }
});

// ---------------- scene pieces ----------------
const BAYER = [[0, 2], [3, 1]];
export const drawWindow = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const bands = ["#05080c", "#090d13", "#0e141b", "#141b24", "#1b2634", "#26364a", "#3b4a5a", "#5a5a4e"];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = (j / (h - 14)) * (bands.length - 1), b = Math.min(bands.length - 2, Math.floor(v)), f = v - b; const idx = (f * 4 > BAYER[j % 2][i % 2] ? b + 1 : b); dot(c, x + i, y + j, bands[Math.min(bands.length - 1, idx)]); }
  const gy = y + h - 14; R(c, x, gy, w, 14, "#06090d");
  for (let k = 0; k < 40; k++) { const sx = x + ((k * 53) % w), sy = y + ((k * 29) % Math.floor(h * 0.5)); dot(c, sx, sy, k % 6 === 0 ? P.GOLD : P.BONE); }
  R(c, x, gy - 2, w, 1, "#4a4a3e");
  const cx = x + w / 2; for (let k = 0; k < 12; k++) { const t = k / 11, ly = gy + 2 + Math.round(t * 10), off = 4 + Math.round(t * t * w * 0.42); const s = t > 0.6 ? 2 : 1; R(c, cx - off, ly, s, 1, P.GOLD); R(c, cx + off, ly, s, 1, P.GOLD); if (k % 2 === 0) dot(c, cx, ly, P.BONE); }
  R(c, x + 12, gy - 18, 3, 18, "#0a0e12"); R(c, x + 9, gy - 22, 9, 4, "#0a0e12"); R(c, x + 10, gy - 21, 7, 1, P.GOLD);
  for (let k = 0; k < 7; k++) R(c, x + w - 56 + k * 7, gy - 8 - (k % 3) * 3, 5, 8 + (k % 3) * 3, "#0a0e12");
  [0.33, 0.66].forEach((f) => R(c, x + Math.round(w * f) - 1, y, 3, h, P.INK)); R(c, x, y, w, 2, P.INK); R(c, x, y + h - 2, w, 2, P.INK);
};
export const drawSeat = (c: CanvasRenderingContext2D, x: number, y: number, trim: string) => { R(c, x, y, 40, 34, P.PANEL); R(c, x, y, 40, 2, P.PANEL_L); R(c, x + 12, y - 5, 16, 6, P.PANEL); R(c, x - 2, y + 30, 44, 12, P.SLATE); R(c, x - 2, y + 30, 44, 2, P.PANEL_L); R(c, x - 2, y + 40, 44, 2, trim); R(c, x - 3, y + 2, 3, 32, P.STEEL_D); R(c, x + 40, y + 2, 3, 32, P.STEEL_D); };
export const drawCard = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, head: string, tag: string, lines: { t: string; c: string }[]) => {
  R(c, x, y, w, h, P.PANEL_L); R(c, x + 1, y + 1, w - 2, h - 2, "#10151b"); cut(c, [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]);
  R(c, x + 5, y + 6, 3, 3, P.MINT); drawText(c, head, x + 11, y + 5, P.BONE); const tw = textW(tag); R(c, x + w - tw - 9, y + 3, tw + 6, 9, "#2a2412"); R(c, x + w - tw - 9, y + 3, tw + 6, 1, P.GOLD_D); R(c, x + w - tw - 9, y + 11, tw + 6, 1, P.GOLD_D); drawText(c, tag, x + w - tw - 6, y + 5, P.GOLD);
  R(c, x + 4, y + 16, w - 8, 1, P.PANEL_L); lines.forEach((l, i) => drawText(c, l.t, x + 6, y + 21 + i * 9, l.c));
};

const PixelCanvas: React.FC<{ W: number; H: number; draw: (c: CanvasRenderingContext2D) => void }> = ({ W, H, draw }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const cv = ref.current!, c = cv.getContext("2d")!; c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H); draw(c); });
  return <canvas ref={ref} width={W} height={H} style={{ width: W * PX, height: H * PX, imageRendering: "pixelated", display: "block" }} />;
};
const blit = (c: CanvasRenderingContext2D, s: HTMLCanvasElement, x: number, y: number) => { c.imageSmoothingEnabled = false; c.drawImage(s, Math.round(x), Math.round(y)); };
const GOLDC = "#e0bd68", BONE = "#e9edf1";

// 1) lineup (320 x 180 -> 1920 x 1080)
export const PixelLineup: React.FC = () => <AbsoluteFill style={{ background: P.INK2 }}>
  <PixelCanvas W={320} H={180} draw={(c) => {
    R(c, 0, 0, 320, 180, P.INK2); drawWindow(c, 0, 14, 320, 96);
    R(c, 0, 110, 320, 70, "#0e131a"); R(c, 0, 112, 320, 1, P.GOLD_D); R(c, 0, 168, 320, 1, P.GOLD_D);
    drawSeat(c, 66, 78, P.BONE); drawSeat(c, 138, 74, P.GOLD); drawSeat(c, 208, 78, P.UW);
    blit(c, finn({ gesture: 0 }), 12, 90); blit(c, ada({ scan: 2 }), 82, 90); blit(c, claire({ paddle: "maybe", raise: 1 }), 140, 90); blit(c, freelancer({ mouth: "smile" }), 236, 90);
  }} />
  {[["FINN", "THE BIDDER · PILOT", 250], ["ADA", "THE ALGORITHM · NAVIGATOR", 590], ["CLAIRE", "THE CLIENT · PASSENGER", 960], ["THE FREELANCER", "YOU", 1500]].map(([n, s, x]) => <div key={n as string} style={{ position: "absolute", left: (x as number) - 170, width: 340, bottom: 28, textAlign: "center", fontFamily: sans }}><div style={{ fontWeight: 700, fontSize: 30, letterSpacing: 5, color: BONE }}>{n}</div><div style={{ fontWeight: 500, fontSize: 15, letterSpacing: 3, color: GOLDC, marginTop: 6 }}>{s}</div></div>)}
  <div style={{ position: "absolute", top: 30, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 9, color: BONE }}>GROUNDCREW</div>
  <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center", fontFamily: serifI, fontSize: 52, color: GOLDC }}>Flight Deck</div>
  <img src={staticFile("groundcrew-mark.png")} style={{ position: "absolute", top: 26, left: 56, width: 70, height: 70, borderRadius: 16 }} />
</AbsoluteFill>;

// 2) set shot in Reel format (180 x 320 -> 1080 x 1920)
export const PixelSet: React.FC = () => <AbsoluteFill style={{ background: P.INK2 }}>
  <PixelCanvas W={180} H={320} draw={(c) => {
    R(c, 0, 0, 180, 320, P.INK2);
    drawCard(c, 12, 14, 156, 62, "PROPOSAL-CHECK", "SIM", [{ t: "THE REQUEST", c: P.MUTED_D }, { t: "DEAR HIRING MANAGER,", c: P.BONE }, { t: "RANK #14", c: P.UWG }, { t: "SCROLL PAST.", c: P.CORAL }]);
    drawWindow(c, 0, 88, 180, 92);
    R(c, 0, 180, 180, 140, "#0e131a"); R(c, 0, 182, 180, 1, P.GOLD_D); R(c, 0, 296, 180, 1, P.GOLD_D);
    drawSeat(c, 70, 112, P.GOLD); drawSeat(c, 6, 150, P.BONE); drawSeat(c, 134, 150, P.UW);
    blit(c, claire({ paddle: "scroll", raise: 1, smile: 0 }), 48, 100);
    blit(c, finn({ brow: 1 }), 4, 150); blit(c, ada({ scan: -2 }), 128, 150);
    [0, 1, 2].forEach((k) => R(c, 66 + k * 18, 252, 12, 14, "#2a3038"));
    blit(c, freelancer({ mouth: "grin", sweat: true }), 66, 214);
  }} />
  <div style={{ position: "absolute", left: 60, right: 60, bottom: 110, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: BONE, textShadow: "0 2px 0 #000" }}>Scroll <span style={{ fontFamily: serifI, fontWeight: 400, color: GOLDC, fontSize: 66 }}>past.</span></div>
</AbsoluteFill>;
