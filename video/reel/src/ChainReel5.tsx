import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadArabic } from "@remotion/google-fonts/AmiriQuran";
import WORDS from "./chain5-words.json";

const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const serifI = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const arabic = loadArabic("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily;
const sans = loadSans("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

export const VERSE_SH = 5.0, VERSE_AT = 47.1;
export const CH5_FRAMES = Math.round((55.4 + VERSE_SH) * 30);
const GOLD = "#e8bb62", PAPER = "#f3efe6", DIM = "#6b665c";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- word-timed captions (same look as Reel 1) ----------
type W = [string, number, number];
const NW = WORDS as unknown as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordTimes = (text: string, from: number, to: number): number[] => {
  const toks = text.replace(/\*/g, "").split(" ").filter(Boolean);
  let idx = NW.findIndex((w) => w[1] >= from - 0.3); const out: number[] = []; let last = from;
  for (const tk of toks) {
    let j = idx; while (j < NW.length && NW[j][1] <= to && norm(NW[j][0]) !== norm(tk)) j++;
    if (j < NW.length && NW[j][1] <= to) { out.push(NW[j][1]); last = NW[j][1]; idx = j + 1; } else { out.push(last + 0.15); last += 0.15; }
  }
  return out;
};
const Words: React.FC<{ text: string; t: number; times: number[]; size: number }> = ({ text, t, times, size }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.27, fontSize: size, lineHeight: 1.18 }}>
    {tokens.map((k, i) => { const p = P(t, times[i], times[i] + 0.6);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`, fontFamily: k.a ? serifI : serif, fontWeight: k.a ? 400 : 600, color: k.a ? GOLD : PAPER, textShadow: k.a ? "0 0 36px rgba(232,187,98,0.6), 0 2px 20px rgba(0,0,0,0.6)" : "0 2px 28px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.5)" }}>{k.w}</span>; })}
  </div>;
};
// captions: every spoken word, chunked from the word timestamps
const BRK = new Set(["if", "for", "from", "into", "and", "because", "that", "with", "showing", "is"]);
const NOEND = new Set(["a", "the", "of", "to", "and"]);
const EMPH = new Set(["pain", "dot", "dark", "shadow", "light", "pixel", "panorama", "choice", "reality", "denial", "universe", "mind", "am", "source", "void", "exist", "mean", "answer", "question", "necessary"]);

type Chunk = { a: number; b: number; text: string; times: number[]; size: number };
const CHUNKS: Chunk[] = (() => {
  const groups: number[][] = []; let cur: number[] = [];
  NW.forEach((w, i) => {
    cur.push(i);
    const nxt = i + 1 < NW.length ? norm(NW[i + 1][0]) : "";
    const endsSentence = /[.?!]$/.test(w[0]);
    const nextIsLastOfSentence = i + 2 < NW.length && /[.?!]$/.test(NW[i + 2][0]) && !/[.?!,:]$/.test(NW[i + 1][0]);
    const hard = /[.,:?!]$/.test(w[0]);
    const brk = hard || (cur.length >= 6 && !nextIsLastOfSentence && !NOEND.has(norm(w[0]))) || (cur.length >= 3 && BRK.has(nxt) && !NOEND.has(norm(w[0])));
    if (brk || i === NW.length - 1) { groups.push(cur); cur = []; }
    void endsSentence;
  });
  return groups.map((g, gi) => {
    const first = NW[g[0]], last = NW[g[g.length - 1]];
    const nextStart = gi + 1 < groups.length ? NW[groups[gi + 1][0]][1] : 1e9;
    const text = g.map((i) => (EMPH.has(norm(NW[i][0])) ? `*${NW[i][0]}*` : NW[i][0])).join(" ");
    const plain = g.map((i) => NW[i][0]).join(" ");
    const size = plain.length <= 14 ? 92 : plain.length <= 22 ? 82 : plain.length <= 30 ? 72 : plain.length <= 38 ? 64 : 58;
    return { a: first[1] - 0.08, b: Math.min(nextStart - 0.03, last[2] + 0.75), text, times: g.map((i) => NW[i][1]), size };
  });
})();

// ---------- drawing helpers ----------
const Tag: React.FC<{ x: number; y: number; text: string; op: number; col?: string; size?: number }> = ({ x, y, text, op, col = GOLD, size = 26 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={size} letterSpacing={size * 0.4} fill={col} opacity={op}>{text}</text>
);
const win = (t: number, a: number, b: number) => P(t, a, a + 0.5) * (1 - L(t, b, b + 0.3));
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i + 1) * 1080, y: 100 + rnd(i + 100) * 1000, r: 0.8 + rnd(i + 200) * 1.4, d: rnd(i + 300) }));
const GRAIN = Array.from({ length: 160 }, (_, i) => ({ x: rnd(i + 21) * 1080, y: 120 + rnd(i + 221) * 900, r: 1 + rnd(i + 421) * 2.2, d: rnd(i + 621) }));
// the painting: a field of dots in world space (screen = 540 + wx*s, 560 + wy*s)
const PAINT = (() => {
  const out: { x: number; y: number; r: number; col: string; dark: boolean; o: number }[] = [];
  for (let j = -12; j <= 12; j++) for (let i = -18; i <= 18; i++) {
    if (i === 0 && j === 0) continue;
    const k = (i + 30) * 53 + (j + 30) * 17, x = i * 54 + (rnd(k) - 0.5) * 16, y = j * 54 + (rnd(k + 5) - 0.5) * 16;
    const b = 0.3 + 0.7 * Math.exp(-Math.pow(Math.hypot(x, y + 120) / 520, 2)), u = rnd(k + 9), dark = u < 0.13;
    const col = dark ? "#05080b" : b > 0.62 ? (u > 0.6 ? GOLD : "#fff3cf") : u > 0.55 ? "#5b86a8" : PAPER;
    out.push({ x, y, r: dark ? 11 : 6 + 6 * b, col, dark, o: dark ? 0.9 : 0.25 + 0.7 * b });
  }
  return out;
})();
const LINK = (cx: number, cy: number, o: number, col = GOLD, rot = 0) => (
  <rect x={cx - 24} y={cy - 38} width={48} height={76} rx={24} fill="none" stroke={col} strokeWidth={7} opacity={o} transform={`rotate(${rot} ${cx} ${cy})`} />
);

export const ChainReel5: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), tReal = f / 30, SH = VERSE_SH;
  // base scenes run on "script time": it pauses at VERSE_AT while the verse card shows
  const t = tReal < VERSE_AT ? tReal : tReal < VERSE_AT + SH ? VERSE_AT : tReal - SH;
  const inVerse = tReal >= VERSE_AT && tReal < VERSE_AT + SH;
  const vOp = L(tReal, VERSE_AT + 0.05, VERSE_AT + 0.7) * (1 - L(tReal, VERSE_AT + SH - 0.7, VERSE_AT + SH - 0.05));
  const a1 = P(tReal, VERSE_AT + 0.5, VERSE_AT + 1.4), a2 = P(tReal, VERSE_AT + 1.6, VERSE_AT + 2.5), aRef = P(tReal, VERSE_AT + 2.8, VERSE_AT + 3.5);
  const end = L(t, 52.0, 52.8);

  // camera scale on the painting: close on the dot, push in, ease back, then pull right out
  const sClose = interpolate(t, [0, 6, 12.6], [5.0, 5.0, 7.5], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sBack = P(t, 14.4, 16.4), sOut = P(t, 19.0, 22.2);
  const sA = mix(sClose, 2.4, sBack);
  const S = sOut > 0 ? 2.4 * Math.pow(0.5 / 2.4, sOut) : sA;
  const pulse = 1 + 0.025 * Math.sin(t * 2.2);
  const res = P(t, 16.0, 17.4);
  const paintOp = P(t, 19.2, 21.0);
  const sc1 = 1 - L(t, 22.6, 23.3);          // painting scene
  // panels
  const pIn = P(t, 23.4, 24.4), reality = P(t, 27.6, 30.2), pOut = L(t, 39.4, 40.2);
  const dFall = P(t, 36.2, 38.4);
  // the question
  const q = P(t, 40.6, 41.6), strike = P(t, 43.0, 43.6), ripple = (t - 44.2) / 1.6;
  const sc4 = L(t, 40.2, 40.8) * (1 - L(t, 46.0, 46.8));
  // the answer
  const anchor = P(t, 47.6, 48.5), chain = P(t, 48.0, 49.0), bloom = P(t, 49.0, 51.0);
  const sc5 = L(t, 47.4, 47.9) * (1 - L(t, 51.8, 52.6));

  const cx = 540;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1218 0%, #04070a 70%)" }}>
    <Audio src={staticFile("chain5-mix.wav")} volume={(fr) => interpolate(fr, [CH5_FRAMES - 60, CH5_FRAMES], [1, 0.0], clamp)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="cb"><stop offset="0%" stopColor={GOLD} stopOpacity={0.9} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
        <radialGradient id="warm"><stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="45%" stopColor={GOLD} stopOpacity={0.28} /><stop offset="100%" stopColor={GOLD} stopOpacity={0} /></radialGradient>
      </defs>
      {SPECKS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={PAPER} opacity={(0.05 + 0.15 * p.d) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}

      {/* S1-S4: the canvas, the dot, the shadow, the panorama */}
      <g opacity={sc1}>
        {S > 2 && GRAIN.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={PAPER} opacity={0.05 + 0.1 * g.d} />)}
        <g transform={`translate(540 560) scale(${S * pulse})`}>
          {PAINT.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.col} stroke={d.dark ? PAPER : "none"} strokeWidth={d.dark ? 1.4 : 0} opacity={d.o * paintOp * (d.dark ? 0.9 : 1)} />)}
          <ellipse cx={0} cy={20 * res} rx={60} ry={60 * (1 - 0.45 * res)} fill="#020406" stroke={PAPER} strokeWidth={1.6} opacity={0.95} />
          {res > 0.01 && <g opacity={res}>
            <circle cx={0} cy={-135} r={150} fill="url(#cb)" opacity={0.8} />
            <circle cx={0} cy={-135} r={40} fill="#fff3cf" />
            {[-1, 0, 1].map((k) => <line key={k} x1={k * 20} y1={-90} x2={k * 46} y2={-8} stroke={GOLD} strokeWidth={2} opacity={0.4} />)}
          </g>}
        </g>
        <Tag x={cx} y={230} text="ONE INCH AWAY" op={win(t, 9.4, 11.6)} col={PAPER} />
        <Tag x={cx} y={230} text="DARK" op={win(t, 12.6, 14.0)} col={PAPER} />
        <Tag x={cx} y={985} text="A SHADOW" op={win(t, 16.2, 17.4)} col={PAPER} />
        <Tag x={cx} y={985} text="THAT GIVES THE LIGHT ITS SHAPE" op={win(t, 17.4, 18.6)} size={22} />
        <Tag x={cx} y={985} text="A PIXEL" op={win(t, 19.4, 21.0)} col={PAPER} />
        <Tag x={cx} y={985} text="THE PANORAMA" op={P(t, 21.7, 22.4) * sc1} />
      </g>

      {/* S5-S7: reality and its denial */}
      <g opacity={pIn * (1 - pOut)}>
        <rect x={70} y={330} width={440} height={600} rx={20} fill="rgba(11,18,24,0.5)" stroke={reality > 0.3 ? GOLD : PAPER} strokeWidth={3} opacity={0.35 + 0.6 * reality} style={{ filter: reality > 0.3 ? "drop-shadow(0 0 16px rgba(232,187,98,0.5))" : "none" }} />
        <rect x={570} y={330} width={440} height={600} rx={20} fill="rgba(11,18,24,0.5)" stroke={PAPER} strokeWidth={2} opacity={0.35 - 0.15 * dFall} />
        <Tag x={290} y={300} text="REALITY" op={P(t, 25.0, 25.7)} />
        <Tag x={790} y={300} text="DENIAL" op={P(t, 26.2, 26.9)} col={PAPER} />
        {/* reality: a chain, a lit point, I AM */}
        {[0, 1, 2, 3, 4].map((i) => LINK(290, 410 + i * 88, P(t, 28.0 + i * 0.35, 28.6 + i * 0.35), GOLD))}
        <g opacity={P(t, 29.0, 30.0)}>
          <circle cx={290} cy={810} r={70 + 8 * Math.sin(t * 4)} fill="url(#cb)" opacity={0.8} />
          <circle cx={290} cy={810} r={16} fill="#fff3cf" />
        </g>
        <text x={290} y={900} textAnchor="middle" fontFamily={serifI} fontSize={64} fill={GOLD} opacity={P(t, 33.6, 34.5)} style={{ filter: "drop-shadow(0 0 18px rgba(232,187,98,0.7))" }}>I am</text>
        {/* denial: a chain with no anchor that falls away, then a flicker */}
        {[0, 1, 2, 3, 4].map((i) => LINK(790 + (i % 2 ? 6 : -6) * dFall, 410 + i * 88 + dFall * (60 + i * 50), P(t, 35.0 + i * 0.2, 35.6 + i * 0.2) * (1 - dFall), PAPER, dFall * (i % 2 ? 24 : -24)))}
        <text x={790} y={380} textAnchor="middle" fontFamily={serifI} fontSize={70} fill={GOLD} opacity={P(t, 35.6, 36.3) * (1 - dFall)}>?</text>
        <circle cx={790} cy={720} r={9} fill={PAPER} opacity={P(t, 37.2, 37.8) * (1 - L(t, 38.9, 39.4)) * (0.35 + 0.65 * Math.abs(Math.sin(t * 17) * Math.sin(t * 5.3)))} />
        <Tag x={790} y={900} text="NO SOURCE" op={P(t, 36.3, 37.0)} col={PAPER} size={22} />
      </g>

      {/* S8: the better question */}
      <g opacity={sc4}>
        <text x={cx} y={520} textAnchor="middle" fontFamily={serifI} fontSize={190} fill={GOLD} opacity={q * (1 - 0.65 * strike)} style={{ filter: "drop-shadow(0 0 24px rgba(232,187,98,0.5))" }}>?</text>
        <line x1={300} y1={470} x2={mix(300, 780, strike)} y2={mix(470, 400, strike)} stroke={PAPER} strokeWidth={5} strokeLinecap="round" opacity={strike * 0.9} />
        <circle cx={cx} cy={720} r={80} fill="url(#cb)" opacity={0.6 * P(t, 43.8, 44.6)} />
        <circle cx={cx} cy={720} r={16} fill={GOLD} opacity={P(t, 43.8, 44.6)} />
        {ripple > 0 && ripple < 1 && [0, 1].map((k) => { const u = ripple - k * 0.3; return u > 0 && u < 1 ? <circle key={k} cx={cx} cy={720} r={30 + 380 * u} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.7 * (1 - u)} /> : null; })}
        <Tag x={cx} y={930} text="WHAT ELSE COULD IT MEAN?" op={P(t, 45.0, 45.8)} size={24} />
      </g>

      {/* S9: the answer was there before the question */}
      <g opacity={sc5}>
        <circle cx={cx} cy={780} r={160 + 1500 * bloom} fill="url(#warm)" opacity={0.95 * bloom} />
        <g opacity={anchor}>
          <circle cx={cx} cy={250} r={90 + 12 * Math.sin(t * 3)} fill="url(#cb)" opacity={0.85} />
          <circle cx={cx} cy={250} r={20} fill="#fff3cf" />
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => LINK(cx, 330 + i * 88, P(chain, i / 7, i / 7 + 0.3), GOLD))}
        <g opacity={P(t, 48.9, 49.6)}>
          <circle cx={cx} cy={900} r={60 + 20 * bloom} fill="url(#cb)" opacity={0.9} />
          <circle cx={cx} cy={900} r={17} fill="#fff3cf" />
        </g>
      </g>
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.3) 0%, rgba(4,7,10,0) 30%, rgba(4,7,10,0.4) 58%, rgba(4,7,10,0.55) 100%)" }} />
    {!bare && !inVerse && CHUNKS.map((c, i) => {
      if (t < c.a - 0.02 || t > c.b + 0.02) return null;
      const o = interpolate(t, [c.a, c.a + 0.12, Math.max(c.a + 0.13, c.b - 0.16), Math.max(c.a + 0.14, c.b)], [0, 1, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1040, opacity: o }}><Words text={c.text} t={t} size={c.size} times={c.times} /></div>;
    })}
    {vOp > 0.01 && <AbsoluteFill style={{ opacity: vOp, background: "#04070a" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 520, textAlign: "center" }}>
        <div style={{ width: 120, height: 2, background: GOLD, opacity: 0.7, margin: "0 auto 54px", transform: `scaleX(${a1})` }} />
        <div dir="rtl" style={{ fontFamily: arabic, fontSize: 70, lineHeight: 1.75, color: GOLD, textShadow: "0 0 36px rgba(232,187,98,0.4)", opacity: a1, transform: `translateY(${(1 - a1) * 22}px)` }}>هُوَ ٱلْأَوَّلُ وَٱلْءَاخِرُ وَٱلظَّٰهِرُ وَٱلْبَاطِنُ ۖ وَهُوَ بِكُلِّ شَىْءٍ عَلِيمٌ</div>
        <div style={{ marginTop: 40, fontFamily: serif, fontWeight: 400, fontSize: 50, lineHeight: 1.3, color: PAPER, opacity: a2, transform: `translateY(${(1 - a2) * 22}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.8)" }}>He is <span style={{ fontFamily: serifI, color: GOLD, fontSize: 60, textShadow: "0 0 40px rgba(232,187,98,0.6)" }}>the First and the Last,</span> the Ascendant and the Intimate, and He is, of all things, Knowing.</div>
        <div style={{ marginTop: 60, fontFamily: sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.34em", color: GOLD, opacity: aRef }}>QUR&rsquo;AN &middot; 57:3</div>
      </div>
    </AbsoluteFill>}
    {!bare && <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.2em", color: "rgba(243,239,230,0.5)", opacity: 1 - end }}><span>THE FINAL EQUATION</span><span>thefinalequation.com</span></div>}
    {end > 0 && <AbsoluteFill style={{ background: "#04070a", opacity: end }}>
      <img src={staticFile("logo.png")} style={{ position: "absolute", top: 560, left: 320, width: 440, height: 440, mixBlendMode: "screen", transform: `scale(${1 + 0.04 * L(t, 52.4, 55.4)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: PAPER }}>THE FINAL EQUATION</div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center", fontFamily: serifI, fontSize: 40, lineHeight: 1.25, color: GOLD }}>The Metal Detector Paradox</div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", color: "rgba(243,239,230,0.75)" }}></div>
      <div style={{ position: "absolute", top: 1260, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.12em", color: "rgba(243,239,230,0.55)" }}>The essay is in the bio.</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
