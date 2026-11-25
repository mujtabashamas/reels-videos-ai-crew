import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import WORDS from "./aiv1-words.json";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

export const AIV1_FRAMES = Math.round(90.7 * 30);
// AIOVIX brand (apps/videos/src/BrandKit.tsx): navy panel with gold and teal glows, paper, gold, teal.
const GOLD = "#d69a2d", TEAL_L = "#27b9b9", PAPER = "#f7f4ed", NAVY = "#13222c", SLATE = "#203743", DEEP = "#0d171e";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], clamp);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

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

const Words: React.FC<{ text: string; t: number; size: number; times: number[] }> = ({ text, t, size, times }) => {
  const tokens: { w: string; a: boolean }[] = [];
  text.split("*").forEach((p, i) => p.split(" ").filter(Boolean).forEach((w) => tokens.push({ w, a: i % 2 === 1 })));
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26, fontSize: size, lineHeight: 1.15, fontFamily: sans, fontWeight: 800, letterSpacing: "-0.01em" }}>
    {tokens.map((k, i) => {
      const p = P(t, times[i], times[i] + 0.55);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: `blur(${(1 - p) * 10}px)`, color: k.a ? GOLD : "#ffffff", textShadow: "0 2px 26px rgba(8,14,18,0.85)" }}>{k.w}</span>;
    })}
  </div>;
};

type Beat = { a: number; b: number; text: string; size: number };
const BEATS: Beat[] = [
  { a: 0.1, b: 3.1, text: "If you freelance on *Upwork,* you've felt it.", size: 80 },
  { a: 3.0, b: 5.4, text: "The easy jobs are *gone.*", size: 92 },
  { a: 5.5, b: 6.75, text: "Here's the *proof.*", size: 88 },
  { a: 6.8, b: 13.85, text: "Upwork job postings fell from *212 thousand* to *162 thousand* in sixteen months.", size: 70 },
  { a: 13.9, b: 19.45, text: "But the typical fixed-price budget went up, from *82 dollars* to *120.*", size: 70 },
  { a: 19.4, b: 23.7, text: "So the work didn't vanish. The *simple, cheap* jobs did.", size: 74 },
  { a: 23.8, b: 28.5, text: "Why? AI does them in *minutes* now, so clients stopped paying for them.", size: 70 },
  { a: 28.6, b: 33.4, text: "What's left are the *bigger jobs,* where someone has to understand the problem first.", size: 66 },
  { a: 33.6, b: 38.9, text: "So what do Upwork clients want? Not *AI.* They want *a problem gone.*", size: 70 },
  { a: 39.0, b: 42.25, text: "A phone that *books the appointment* without anyone picking up.", size: 68 },
  { a: 42.3, b: 45.35, text: "Answers from their own documents, with *the source shown.*", size: 68 },
  { a: 45.4, b: 48.8, text: "Follow-ups that go out, so *no customer* gets forgotten.", size: 70 },
  { a: 48.9, b: 52.4, text: "And before they hire, they want *proof* you've done it before.", size: 70 },
  { a: 52.5, b: 54.5, text: "Here's what *we do* on Upwork.", size: 80 },
  { a: 55.3, b: 59.3, text: "Your headline says *the problem you fix,* not AI developer.", size: 70 },
  { a: 60.2, b: 64.85, text: "Your first line answers their post. *Their problem,* not your resume.", size: 68 },
  { a: 65.5, b: 70.0, text: "*One proof,* the project closest to theirs. Not a list of ten.", size: 70 },
  { a: 70.8, b: 74.3, text: "Offer *a small first step* they can say yes to this week.", size: 68 },
  { a: 75.2, b: 80.4, text: "*Check the client first.* Payment verified, a real budget, a clear brief.", size: 66 },
  { a: 80.6, b: 83.8, text: "The work didn't leave Upwork. *It moved.*", size: 76 },
  { a: 83.8, b: 88.3, text: "Send this to a freelancer who's rethinking their *next step.*", size: 72 },
];

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CX = 540;
const TXT = { fontFamily: sans, fontWeight: 700 } as const;
const MONO = { fontFamily: mono, fontWeight: 500 } as const;

// ---------- scenes (all drawn in code) ----------
const Defs = () => <defs>
  <filter id="glow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  <linearGradient id="gcard" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" /><stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" /></linearGradient>
</defs>;

const JobCard: React.FC<{ x: number; y: number; w: number; h: number; big?: boolean; o?: number; glow?: boolean }> = ({ x, y, w, h, big, o = 1, glow }) =>
  <g opacity={o} filter={glow ? "url(#glow)" : undefined}>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="url(#gcard)" stroke={big ? GOLD : "#fff"} strokeOpacity={big ? 0.95 : 0.35} strokeWidth={big ? 4 : 2.5} />
    <rect x={x + 18} y={y + 18} width={w * 0.5} height={big ? 14 : 10} rx={5} fill="#fff" opacity={0.7} />
    <rect x={x + 18} y={y + (big ? 46 : 36)} width={w * 0.72} height={big ? 10 : 8} rx={4} fill="#fff" opacity={0.3} />
    {big && <rect x={x + 18} y={y + h - 38} width={86} height={20} rx={10} fill={GOLD} opacity={0.95} />}
    {!big && <rect x={x + w - 56} y={y + h - 26} width={38} height={12} rx={6} fill={PAPER} opacity={0.4} />}
  </g>;

const SMALL = Array.from({ length: 9 }, (_, i) => ({ x: 80 + (i % 3) * 178, y: 380 + Math.floor(i / 3) * 112 }));
const BIG = [{ x: 640, y: 330 }, { x: 640, y: 500 }, { x: 640, y: 670 }];

const Feed: React.FC<{ t: number; a: number; t0: number; moveBack?: number }> = ({ t, a, t0 }) => {
  if (a <= 0) return null;
  return <g opacity={a}>
    <text x={80} y={340} {...MONO} fontSize={26} letterSpacing="0.16em" fill={PAPER} opacity={0.7}>SIMPLE JOBS</text>
    <text x={640} y={290} {...MONO} fontSize={26} letterSpacing="0.16em" fill={GOLD}>BIGGER JOBS</text>
    {SMALL.map((c, i) => { const g = P(t, t0 + i * 0.18, t0 + 0.7 + i * 0.18); return <g key={i} transform={`translate(${-g * 90} ${g * 24})`}><JobCard x={c.x} y={c.y} w={160} h={94} o={1 - g} /></g>; })}
    {BIG.map((c, i) => <JobCard key={i} x={c.x} y={c.y} w={300} h={140} big glow={t > t0 + 1.8} />)}
  </g>;
};

const Scene: React.FC<{ t: number }> = ({ t }) => {
  const a1 = win(t, 0, 6.9, 0.2, 0.5);
  const a3 = win(t, 6.5, 19.9, 0.5, 0.6), jobsD = L(t, 6.9, 13.7), budD = L(t, 13.9, 19.4);
  const a4 = win(t, 19.5, 23.9, 0.4, 0.4);
  const a5 = win(t, 23.8, 28.7, 0.4, 0.4), carX = P(t, 24.4, 25.3), outX = P(t, 25.9, 26.8), done = P(t, 26.6, 27.2);
  const a6 = win(t, 28.6, 33.7, 0.4, 0.4), lens = L(t, 29.0, 33.0);
  const a7 = win(t, 33.6, 39.1, 0.4, 0.4), strike = P(t, 35.9, 36.6), solved = P(t, 37.6, 38.4);
  const a8 = win(t, 39.0, 42.4, 0.3, 0.3), ring = P(t, 39.1, 40.1), cal = P(t, 40.4, 41.3);
  const a9 = win(t, 42.3, 45.5, 0.3, 0.3), pin = L(t, 43.2, 44.4);
  const a10 = win(t, 45.4, 48.9, 0.3, 0.3);
  const a11 = win(t, 48.9, 52.6, 0.3, 0.3), badge = P(t, 50.3, 51.1);
  const a12 = win(t, 52.4, 54.8, 0.3, 0.4);
  const tip = (a: number, b: number) => win(t, a, b, 0.35, 0.4);
  const t1 = tip(54.5, 59.8), t2 = tip(59.3, 65.3), t3 = tip(64.8, 70.4), t4 = tip(70.0, 74.8), t5 = tip(74.2, 80.8);
  const a13 = win(t, 80.5, 84.0, 0.4, 0.5), move = P(t, 81.0, 83.0);
  // chart geometry
  const jx = (k: number) => 140 + 800 * k, jy = (k: number) => 360 + 220 * k, by = (k: number) => 740 - 320 * k;
  const jobsPath = `M ${jx(0)} ${jy(0)} ` + Array.from({ length: 33 }, (_, i) => { const k = (i + 1) / 33; return `L ${jx(k)} ${jy(k) + Math.sin(k * 14) * 8}`; }).join(" ");
  const budPath = `M ${jx(0)} ${by(0)} ` + Array.from({ length: 33 }, (_, i) => { const k = (i + 1) / 33; return `L ${jx(k)} ${by(k) - Math.sin(k * 11) * 8}`; }).join(" ");
  const nJ = Math.max(1, Math.round(jobsD * 33)), nB = Math.max(1, Math.round(budD * 33));
  const clipPath = (d: string, n: number) => d.split(" L ").slice(0, n + 1).join(" L ");
  const typed = (s: string, a: number, b: number) => s.slice(0, Math.round(s.length * L(t, a, b)));
  const tipActive = t1 > 0 ? 0 : t2 > 0 ? 1 : t3 > 0 ? 2 : t4 > 0 ? 3 : t5 > 0 ? 4 : -1;
  const dots = win(t, 52.4, 80.8, 0.5, 0.6);
  return <AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      {/* 1 the feed: simple jobs go first */}
      <Feed t={t} a={a1} t0={3.0} />
      {/* 3 chart */}
      {a3 > 0 && <g opacity={a3}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={140} x2={940} y1={330 + i * 150} y2={330 + i * 150} stroke="#fff" strokeOpacity={0.08} />)}
        <path d={clipPath(jobsPath, nJ)} fill="none" stroke={TEAL_L} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
        <path d={clipPath(budPath, nB)} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
        {jobsD > 0.02 && <circle cx={jx(jobsD)} cy={jy(jobsD) + Math.sin(jobsD * 14) * 8} r={11} fill={TEAL_L} />}
        {budD > 0.02 && <circle cx={jx(budD)} cy={by(budD) - Math.sin(budD * 11) * 8} r={11} fill={GOLD} />}
      </g>}
      {/* 4 the simple jobs drop out again */}
      <Feed t={t} a={a4} t0={21.0} />
      {/* 5 AI does a simple job in minutes */}
      {a5 > 0 && <g opacity={a5}>
        <rect x={400} y={380} width={280} height={280} rx={36} fill="url(#gcard)" stroke={TEAL_L} strokeWidth={5} />
        <text x={540} y={560} textAnchor="middle" {...TXT} fontWeight={800} fontSize={120} fill="#fff">AI</text>
        <g transform={`translate(${mix(-260, 0, carX) + mix(0, 420, outX)} 0)`}>
          <JobCard x={110} y={470} w={160} h={94} o={carX > 0.02 ? L(Math.abs(190 + mix(-260, 0, carX) + mix(0, 420, outX) - 540), 140, 210) : 0} />
        </g>
        <g opacity={done}><circle cx={880} cy={517} r={40} fill={GOLD} filter="url(#glow)" /><path d="M 862 517 L 876 532 L 902 500" fill="none" stroke={DEEP} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>
        <text x={540} y={740} textAnchor="middle" {...MONO} fontSize={48} fill={GOLD} opacity={P(t, 25.2, 25.9)}>2 min</text>
      </g>}
      {/* 6 a bigger job needs someone to understand it */}
      {a6 > 0 && <g opacity={a6}>
        <JobCard x={300} y={380} w={480} h={260} big glow />
        {[0, 1, 2].map((i) => <rect key={i} x={330} y={470 + i * 28} width={[380, 300, 340][i]} height={11} rx={5} fill="#fff" opacity={0.35} />)}
        <g transform={`translate(${mix(380, 640, lens)} ${mix(500, 560, Math.sin(lens * 6.28) * 0.5 + 0.5)})`}>
          <circle r={62} fill="rgba(255,255,255,0.08)" stroke={TEAL_L} strokeWidth={8} /><line x1={44} y1={44} x2={104} y2={104} stroke={TEAL_L} strokeWidth={12} strokeLinecap="round" />
        </g>
      </g>}
      {/* 7 not AI, a problem gone */}
      {a7 > 0 && <g opacity={a7}>
        <text x={330} y={620} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill="#fff" opacity={1 - 0.55 * strike}>AI</text>
        <line x1={190} x2={190 + 280 * strike} y1={575} y2={575} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
        <g transform="translate(760 560)">
          <g opacity={1 - solved} transform={`scale(${1 - 0.5 * solved})`}><path d="M 0 -120 L 110 70 L -110 70 Z" fill="none" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" /><line x1={0} y1={-50} x2={0} y2={20} stroke={GOLD} strokeWidth={11} strokeLinecap="round" /><circle cy={48} r={7} fill={GOLD} /></g>
          <g opacity={solved}><circle r={92} fill={GOLD} opacity={0.9} filter="url(#glow)" /><path d="M -38 4 L -10 34 L 42 -30" fill="none" stroke={DEEP} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></g>
        </g>
      </g>}
      {/* 8 a phone that books the appointment */}
      {a8 > 0 && <g opacity={a8}>
        <rect x={330} y={290} width={210} height={420} rx={38} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.8} strokeWidth={5} />
        <rect x={405} y={316} width={60} height={9} rx={4.5} fill="#fff" opacity={0.5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${548 + i * 26} ${350 - i * 18} Q ${584 + i * 26} 380 ${548 + i * 26} ${410 + i * 18}`} fill="none" stroke={TEAL_L} strokeWidth={6} strokeLinecap="round" opacity={ring * (0.45 + 0.55 * Math.sin(t * 6 - i)) } />)}
        <g opacity={cal} transform={`translate(0 ${(1 - cal) * 30})`}>
          <rect x={560} y={470} width={330} height={250} rx={26} fill="url(#gcard)" stroke={GOLD} strokeWidth={5} />
          <rect x={560} y={470} width={330} height={62} rx={26} fill={GOLD} /><rect x={560} y={500} width={330} height={32} fill={GOLD} />
          <path d="M 650 620 L 705 672 L 800 570" fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
        </g>
      </g>}
      {/* 9 answers from their own documents, with the source shown */}
      {a9 > 0 && <g opacity={a9}>
        <rect x={190} y={300} width={360} height={440} rx={22} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.75} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={226} y={340 + i * 38} width={i === 4 ? 280 : [260, 290, 240, 280, 0, 270, 250, 290, 210][i]} height={13} rx={6} fill={i === 4 ? GOLD : "#fff"} opacity={i === 4 ? 1 : 0.32} />)}
        <path d={`M 510 ${492} L ${510 + 130 * pin} ${492}`} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
        <g opacity={pin}><rect x={650} y={455} width={270} height={74} rx={37} fill="none" stroke={GOLD} strokeWidth={4} /><text x={785} y={502} textAnchor="middle" {...MONO} fontSize={30} letterSpacing="0.14em" fill={GOLD}>SOURCE</text></g>
      </g>}
      {/* 10 follow-ups that go out */}
      {a10 > 0 && <g opacity={a10}>
        {[[250, 380], [830, 380], [250, 700], [830, 700]].map(([x, y], i) => {
          const k = L(t, 45.6 + i * 0.28, 46.5 + i * 0.28), tk = P(t, 46.5 + i * 0.28, 46.95 + i * 0.28);
          return <g key={i}>
            <line x1={CX} y1={540} x2={x} y2={y} stroke="#fff" strokeOpacity={0.2} strokeWidth={3} strokeDasharray="8 10" />
            <circle cx={mix(CX, x, k)} cy={mix(540, y, k)} r={14} fill={TEAL_L} opacity={k > 0 && k < 1 ? 1 : 0} filter="url(#glow)" />
            <circle cx={x} cy={y} r={44} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.6} strokeWidth={3.5} />
            <g opacity={tk}><circle cx={x + 34} cy={y - 34} r={20} fill={GOLD} /><path d={`M ${x + 25} ${y - 34} L ${x + 32} ${y - 26} L ${x + 44} ${y - 42}`} fill="none" stroke={DEEP} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>;
        })}
        <circle cx={CX} cy={540} r={58} fill={GOLD} opacity={0.95} filter="url(#glow)" />
        <path d="M 512 534 L 540 552 L 568 534 M 512 524 L 568 524 L 568 562 L 512 562 Z" fill="none" stroke={DEEP} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      </g>}
      {/* 11 proof you've done it before */}
      {a11 > 0 && <g opacity={a11}>
        <rect x={250} y={380} width={580} height={300} rx={30} fill="url(#gcard)" stroke={GOLD} strokeWidth={5} filter="url(#glow)" />
        <rect x={290} y={430} width={300} height={16} rx={8} fill="#fff" opacity={0.7} /><rect x={290} y={470} width={420} height={12} rx={6} fill="#fff" opacity={0.3} />
        <text x={290} y={620} {...MONO} fontSize={34} letterSpacing="0.14em" fill={GOLD}>DONE THIS BEFORE</text>
        <g transform={`translate(760 430) scale(${0.4 + 0.6 * badge})`} opacity={badge}><circle r={62} fill={GOLD} filter="url(#glow)" /><path d="M -26 2 L -6 24 L 30 -22" fill="none" stroke={DEEP} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></g>
      </g>}
      {/* 12/tips: five numbered steps */}
      {a12 > 0 && <g opacity={a12}>{[1, 2, 3, 4, 5].map((n, i) => <g key={n}><circle cx={170 + i * 185} cy={560} r={52} fill="none" stroke={GOLD} strokeWidth={5} opacity={P(t, 53.0 + i * 0.18, 53.6 + i * 0.18)} /><text x={170 + i * 185} y={578} textAnchor="middle" {...TXT} fontWeight={800} fontSize={52} fill="#fff" opacity={P(t, 53.0 + i * 0.18, 53.6 + i * 0.18)}>{n}</text></g>)}</g>}
      {dots > 0 && tipActive >= 0 && <g opacity={dots}>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={440 + i * 50} cy={235} r={i === tipActive ? 13 : 8} fill={i === tipActive ? GOLD : "#fff"} opacity={i === tipActive ? 1 : 0.35} />)}</g>}
      {/* tip 1: headline */}
      {t1 > 0 && <g opacity={t1}>
        <text x={CX} y={380} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill={GOLD}>1</text>
        <rect x={90} y={470} width={900} height={110} rx={22} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
        <text x={130} y={540} {...TXT} fontSize={42} fill="#fff" opacity={1 - 0.6 * P(t, 56.4, 57.0)}>AI Developer</text>
        <line x1={130} x2={130 + 310 * P(t, 56.3, 57.0)} y1={528} y2={528} stroke={GOLD} strokeWidth={6} />
        <rect x={90} y={620} width={900} height={110} rx={22} fill="url(#gcard)" stroke={GOLD} strokeWidth={4} opacity={P(t, 57.0, 57.5)} />
        <text x={130} y={690} {...TXT} fontSize={42} fill="#fff" opacity={P(t, 57.0, 57.5)}>{typed("I fix missed calls for clinics", 57.0, 58.6)}</text>
        <text x={90} y={790} {...MONO} fontSize={24} letterSpacing="0.14em" fill={PAPER} opacity={0.55}>EXAMPLE</text>
      </g>}
      {/* tip 2: first line answers their post */}
      {t2 > 0 && <g opacity={t2}>
        <text x={CX} y={380} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill={GOLD}>2</text>
        <rect x={90} y={450} width={420} height={300} rx={22} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
        <text x={120} y={500} {...MONO} fontSize={22} letterSpacing="0.14em" fill={PAPER} opacity={0.6}>THEIR POST</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={120} y={530 + i * 44} width={[330, 290, 340, 220][i]} height={14} rx={7} fill={i === 1 ? GOLD : "#fff"} opacity={i === 1 ? 1 : 0.3} />)}
        <path d={`M 520 600 L ${520 + 70 * P(t, 61.2, 62.0)} 600`} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
        <g opacity={P(t, 61.8, 62.5)}><rect x={600} y={480} width={390} height={240} rx={22} fill="url(#gcard)" stroke={GOLD} strokeWidth={4} />
          <text x={625} y={530} {...MONO} fontSize={22} letterSpacing="0.14em" fill={GOLD}>YOUR FIRST LINE</text>
          <text x={625} y={590} {...TXT} fontSize={31} fill="#fff">{typed("About the missed", 62.0, 63.0)}</text><text x={625} y={632} {...TXT} fontSize={31} fill="#fff">{typed("calls you mentioned…", 63.0, 64.2)}</text></g>
      </g>}
      {/* tip 3: one proof */}
      {t3 > 0 && <g opacity={t3}>
        <text x={CX} y={380} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill={GOLD}>3</text>
        {Array.from({ length: 10 }, (_, i) => { const x = 130 + (i % 5) * 170, y = 470 + Math.floor(i / 5) * 120, one = i === 7, g = one ? 0 : P(t, 66.6 + i * 0.12, 67.6 + i * 0.12);
          return <g key={i} transform={one ? `translate(${CX - (x + 65)} ${540 - y}) scale(1.0)` : `translate(0 0)`}><g opacity={one ? 1 : 1 - 0.8 * g}><rect x={x} y={y} width={130} height={90} rx={14} fill="url(#gcard)" stroke={one ? GOLD : "#fff"} strokeOpacity={one ? 1 : 0.4} strokeWidth={one ? 5 : 2.5} filter={one && g === 0 ? undefined : undefined} /></g></g>; })}
        <g opacity={P(t, 68.0, 68.8)}><circle cx={CX + 100} cy={470} r={36} fill={GOLD} /><path d={`M ${CX + 84} 470 L ${CX + 96} 483 L ${CX + 118} 456`} fill="none" stroke={DEEP} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>
      </g>}
      {/* tip 4: a small first step */}
      {t4 > 0 && <g opacity={t4}>
        <text x={CX} y={380} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill={GOLD}>4</text>
        {[0, 1, 2, 3].map((i) => { const x = 130 + i * 210, y = 760 - i * 70, first = i === 0, o = first ? 1 : 0.35 * P(t, 72.0 + i * 0.2, 72.6 + i * 0.2) + 0.1;
          return <g key={i} opacity={o}><rect x={x} y={y} width={190} height={70 + i * 70} rx={14} fill={first ? GOLD : "url(#gcard)"} stroke={first ? GOLD : "#fff"} strokeOpacity={first ? 1 : 0.4} strokeWidth={3} filter={first ? "url(#glow)" : undefined} /></g>; })}
        <text x={225} y={820 + 10} textAnchor="middle" {...MONO} fontSize={22} letterSpacing="0.1em" fill={GOLD} opacity={P(t, 71.0, 71.6)}>FIRST STEP</text>
      </g>}
      {/* tip 5: check the client */}
      {t5 > 0 && <g opacity={t5}>
        <text x={CX} y={380} textAnchor="middle" {...TXT} fontWeight={800} fontSize={190} fill={GOLD}>5</text>
        {[["Payment verified", 77.0], ["A real budget", 78.2], ["A clear brief", 79.2]].map(([s, st], i) => {
          const k = P(t, st as number, (st as number) + 0.6);
          return <g key={i}><rect x={150} y={470 + i * 120} width={780} height={92} rx={22} fill="url(#gcard)" stroke="#fff" strokeOpacity={0.45} strokeWidth={3} />
            <text x={210} y={530 + i * 120} {...TXT} fontSize={40} fill="#fff">{s as string}</text>
            <g opacity={k}><circle cx={850} cy={516 + i * 120} r={34} fill={GOLD} /><path d={`M 835 ${516 + i * 120} L 847 ${528 + i * 120} L 868 ${502 + i * 120}`} fill="none" stroke={DEEP} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g></g>;
        })}
      </g>}
      {/* 13 the work moved */}
      {a13 > 0 && <g opacity={a13}>
        <text x={80} y={340} {...MONO} fontSize={26} letterSpacing="0.16em" fill={PAPER} opacity={0.5 * (1 - move)}>SIMPLE JOBS</text>
        <text x={640} y={290} {...MONO} fontSize={26} letterSpacing="0.16em" fill={GOLD}>BIGGER JOBS</text>
        {SMALL.slice(0, 6).map((c, i) => <g key={i} transform={`translate(${move * 400} ${move * (BIG[i % 3].y - c.y) * 0.5})`}><JobCard x={c.x} y={c.y} w={160} h={94} o={0.7 * (1 - move)} /></g>)}
        {BIG.map((c, i) => <JobCard key={i} x={c.x} y={c.y} w={300} h={140} big glow />)}
        <path d={`M 360 560 L ${360 + 240 * move} 560`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" opacity={move} />
      </g>}
    </svg>
    {/* 14 mark */}
    {win(t, 83.7, 88.4, 0.6, 0.4) > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: win(t, 83.7, 88.4, 0.6, 0.4) }}>
      <Img src={staticFile("aiovix-mark.png")} style={{ width: 300, height: 290, objectFit: "contain" }} />
    </div>}
  </AbsoluteFill>;
};

const LabelsChart: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 6.5, 19.9, 0.5, 0.6);
  if (a <= 0) return null;
  const lab = (x: number, y: number, txt: string, col: string, p: number, al: "left" | "right" = "left") => <div style={{ position: "absolute", left: al === "left" ? x : undefined, right: al === "right" ? 1080 - x : undefined, top: y, fontFamily: mono, fontWeight: 500, fontSize: 38, color: col, opacity: a * p, letterSpacing: "0.02em", textShadow: "0 2px 14px rgba(8,14,18,0.9)" }}>{txt}</div>;
  return <AbsoluteFill>
    {lab(140, 296, "211,968", TEAL_L, P(t, 7.0, 7.7))}
    {lab(940, 598, "161,787", TEAL_L, P(t, 13.0, 13.7), "right")}
    {lab(140, 770, "$82", GOLD, P(t, 14.1, 14.8))}
    {lab(940, 346, "$120", GOLD, P(t, 18.7, 19.4), "right")}
    <div style={{ position: "absolute", left: 140, right: 140, top: 842, display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 26, letterSpacing: "0.12em", color: "rgba(255,255,255,0.55)", opacity: a }}><span>MAR 2025</span><span>APR 2026</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 896, display: "flex", justifyContent: "center", gap: 40, fontFamily: mono, fontSize: 24, letterSpacing: "0.08em", opacity: a }}><span style={{ color: TEAL_L }}>● UPWORK JOBS POSTED</span><span style={{ color: GOLD }}>● TYPICAL FIXED-PRICE BUDGET</span></div>
  </AbsoluteFill>;
};

export const Aiv1: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const end = L(t, 88.3, 89.1);
  const drift = Math.sin(t * 0.25) * 30;
  return <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${SLATE} 54%, ${DEEP})` }}>
    <Audio src={staticFile("aiv1-mix-m4f.wav")} volume={(fr) => interpolate(fr, [2630, 2710], [1, 0], clamp)} />
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${18 + drift / 10}% 18%, rgba(214,154,45,0.34), transparent 30%), radial-gradient(circle at ${82 - drift / 10}% 30%, rgba(0,139,139,0.42), transparent 28%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(90deg, rgba(0,139,139,0.10) 0 1px, transparent 1px 100%), linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 100%)", backgroundSize: "76px 76px", opacity: 0.55 }} />
    <Scene t={t} />
    <LabelsChart t={t} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,14,18,0.25) 0%, rgba(8,14,18,0) 30%, rgba(8,14,18,0.35) 58%, rgba(8,14,18,0.5) 100%)" }} />
    {BEATS.map((b, i) => {
      if (t < b.a - 0.05 || t > b.b + 0.05) return null;
      const o = win(t, b.a, b.b, 0.3, i === BEATS.length - 1 ? 0.5 : 0.3);
      return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1000, opacity: o }}><Words text={b.text} t={t} size={b.size} times={wordTimes(b.text, b.a, b.b)} /></div>;
    })}
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, display: "flex", justifyContent: "space-between", fontFamily: mono, fontWeight: 400, fontSize: 22, letterSpacing: "0.22em", color: "rgba(255,255,255,0.5)", opacity: 1 - end }}><span>AIOVIX</span><span>aiovix.com</span></div>
    {end > 0 && <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${DEEP})`, opacity: end }}>
      <Img src={staticFile("aiovix-mark.png")} style={{ position: "absolute", top: 520, left: 300, width: 480, height: 466, objectFit: "contain", transform: `scale(${1 + 0.04 * L(t, 88.3, 90.7)})` }} />
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 44, letterSpacing: "0.34em", color: "#fff" }}>AIOVIX</div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontSize: 32, letterSpacing: "0.12em", color: GOLD }}>aiovix.com</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
