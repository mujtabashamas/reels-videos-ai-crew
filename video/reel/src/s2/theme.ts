import { interpolate, Easing } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Series 2: "The One That Needs Nothing". Cool ink-navy world, ONE warm gold element (the Necessary).
export const sans = loadSans("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const mono = loadMono("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily;

export const C = {
  ink: "#070b14", ink2: "#0d1626", steel: "#8fa6c4", paper: "#eaf0f8",
  dim: "#33425a", gold: "#f2c14e", goldSoft: "#ffe3a0",
};
export const SAFE = { top: 220, bottom: 1620 }; // keep content inside; the app UI sits outside this band

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
export const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
export const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], clamp);
export const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};
// deterministic pseudo-random (no Math.random inside render)
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
