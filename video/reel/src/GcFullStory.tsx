import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import TL from "./gcr4-timeline.json";

// Groundcrew skit: "I'll call them back". Dave is good at his job and too busy doing it to answer.
const { fontFamily: F } = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] });
const { fontFamily: M } = loadMono("normal", { weights: ["500"], subsets: ["latin"] });
const INK = "#111210", PAPER = "#f3f2ee", ORANGE = "#d97843", RED = "#e5484d", GREEN = "#2fbf71", LINE = "#241710";
const FPS = 30;
type Sp = "D" | "C" | "X" | "A" | "N";
const LINES = TL.lines as { id: string; sp: Sp; start: number; end: number }[];
const MOUTH = TL.env as Record<Sp, number[]>;
export const GCR4_FRAMES = Math.round((TL.total as number) * FPS);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const TEXT: Record<string, string> = {
  "01": "I'll call them back.", "02": "I'll call them back.", "03": "I'll call 'em back.",
  "04": "Hi! It's Dave, calling you back!", "05": "Oh. Someone's already fixed it.",
  b1: "Fine. I got a bot. Five minutes, done.", b2: "Can you come today?",
  b3: "3 o'clock! Same as the other two!", b4: "How much?", b5: "For you? FREE!",
  b6: "FREE?! THREE of them?!", n1: "Answering isn't enough. It has to get it right.",
  n2: "We build it, break it, and fix it.", a: "I can do 3 o'clock today. Shall I book it?",
  y: "Yes, please!", q: "She's asking for 20% off. Your call.", d: "Booked? I haven't even come down.",
  e: "Missing calls, or got a bot that gets them wrong?",
};
const WHO: Record<Sp, [string, string]> = { D: ["DAVE", ORANGE], C: ["CUSTOMER", "#8f80ff"], X: ["DIY BOT", "#ff5fa2"], A: ["DAVE'S AI", "#7fd2ff"], N: ["GROUNDCREW", PAPER] };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, at: number, damping = 10) => spring({ frame: f - Math.round(at * FPS), fps: FPS, config: { damping, stiffness: 150 } });

// ---------- faces ----------
type Mood = "flat" | "happy" | "busy" | "chew" | "shock" | "sad";
type Face = { open: number; mood: Mood; blink: boolean };
const Eyes: React.FC<{ f: Face }> = ({ f }) => {
  const closed = f.blink || f.mood === "chew";
  const big = f.mood === "shock";
  const brow = f.mood === "shock" ? -34 : f.mood === "happy" ? -14 : f.mood === "busy" ? 10 : 0;
  const tilt = f.mood === "sad" ? -16 : f.mood === "busy" ? 16 : 0;
  return (
    <g>
      {[-50, 50].map((x) => closed ? (
        <path key={x} d={`M${x - 22} -10Q${x} -32 ${x + 22} -10`} fill="none" stroke={LINE} strokeWidth="9" strokeLinecap="round" />
      ) : (
        <g key={x}>
          <ellipse cx={x} cy="-12" rx={big ? 32 : 25} ry={big ? 36 : 27} fill="#fff" />
          <circle cx={x + (f.mood === "busy" ? 9 : 0)} cy="-10" r={big ? 11 : 13} fill="#3a2417" />
          <circle cx={x + 5} cy="-16" r="5" fill="#fff" />
          <path d={`M${x - 26} -36Q${x} -50 ${x + 26} -36`} fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      <path d={`M-80 ${-62 + brow - tilt}L-26 ${-66 + brow + tilt}M26 ${-66 + brow + tilt}L80 ${-62 + brow - tilt}`} stroke="#2a180f" strokeWidth="13" strokeLinecap="round" />
      <path d="M-4 2Q-18 30 6 32" fill="none" stroke="rgba(90,40,20,.4)" strokeWidth="7" strokeLinecap="round" />
    </g>
  );
};
const Mouth: React.FC<{ f: Face; chew: number }> = ({ f, chew }) => {
  if (f.mood === "chew") return <ellipse cx={Math.sin(chew * 11) * 8} cy="66" rx="32" ry={12 + Math.abs(Math.sin(chew * 11)) * 10} fill="#5a1e24" />;
  if (f.open > 0.1) return <g><ellipse cx="0" cy="64" rx={30 + f.open * 14} ry={8 + f.open * 32} fill="#5a1e24" /><ellipse cx="0" cy={64 + f.open * 20} rx={16 + f.open * 8} ry={f.open * 11} fill="#ff7d72" /></g>;
  const d = f.mood === "happy" ? "M-46 52Q0 104 46 52" : f.mood === "sad" ? "M-38 78Q0 48 38 78" : f.mood === "shock" ? "M-20 66a20 24 0 1 0 40 0a20 24 0 1 0 -40 0" : "M-30 66Q0 74 30 66";
  return <path d={d} fill={f.mood === "shock" ? "#5a1e24" : "none"} stroke={LINE} strokeWidth="10" strokeLinecap="round" />;
};
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="skinD" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#eebd93" /><stop offset="1" stopColor="#c4885d" /></radialGradient>
    <radialGradient id="skinC" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#c78a63" /><stop offset="1" stopColor="#96603f" /></radialGradient>
    <linearGradient id="shirtD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#33506e" /><stop offset="1" stopColor="#1c2f44" /></linearGradient>
    <linearGradient id="shirtC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9789ff" /><stop offset="1" stopColor="#5646bf" /></linearGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ee9055" /><stop offset="1" stopColor="#c05a28" /></linearGradient>
    <linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a7d8ec" /><stop offset="1" stopColor="#f4e7cc" /></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1330" /><stop offset="1" stopColor="#25325c" /></linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000" floodOpacity=".3" /></filter>
  </defs>
);

type Hands = "wrench" | "parts" | "sandwich" | "phone" | "none";
const Dave: React.FC<{ face: Face; t: number; hands: Hands }> = ({ face, t, hands }) => (
  <g filter="url(#soft)">
    <path d="M-180 1100V560Q-186 214 -62 192H62Q186 214 180 560V1100Z" fill="url(#shirtD)" />
    <path d="M-62 196L0 250L62 196" fill="none" stroke={PAPER} strokeWidth="18" strokeLinejoin="round" />
    <rect x="38" y="288" width="112" height="46" rx="10" fill={PAPER} /><text x="94" y="321" textAnchor="middle" fontFamily={F} fontWeight="900" fontSize="28" fill={INK}>DAVE</text>
    <rect x="-36" y="146" width="72" height="68" rx="24" fill="#b87e54" />
    <circle cx="-160" cy="46" r="30" fill="#c4885d" /><circle cx="160" cy="46" r="30" fill="#c4885d" />
    <path d="M-160 18Q-164 -128 0 -132Q164 -128 160 18Q166 186 0 200Q-166 186 -160 18Z" fill="url(#skinD)" />
    <path d="M-124 112Q0 208 124 112Q92 188 0 194Q-92 188 -124 112Z" fill="#7a4a2c" opacity=".55" />
    <path d="M-166 -44Q-158 -178 0 -180Q158 -178 166 -44Q0 -80 -166 -44Z" fill="url(#cap)" />
    <path d="M-150 -52Q30 -96 232 -46Q226 -18 150 -34Q10 -66 -150 -38Z" fill="#b2501f" />
    <g transform="translate(0 24)"><Eyes f={face} /><Mouth f={face} chew={t} /></g>
    {hands === "wrench" && <g transform={`translate(186 ${150 + Math.sin(t * 9) * 16}) rotate(${-24 + Math.sin(t * 9) * 14})`}><rect x="-14" y="-110" width="28" height="170" rx="12" fill="#aab3bd" /><path d="M-40 -160a42 42 0 1 0 80 0l-24 20h-32Z" fill="#aab3bd" /><circle cy="46" r="40" fill="url(#skinD)" /></g>}
    {hands === "parts" && <g transform={`translate(0 ${352 + Math.sin(t * 5) * 7})`}><rect x="-150" y="-60" width="300" height="130" rx="18" fill="#c9ced4" /><circle cx="-70" cy="4" r="44" fill="#8b949e" /><circle cx="-70" cy="4" r="16" fill="#c9ced4" /><path d="M10 -30h110M10 4h110M10 38h110" stroke="#8b949e" strokeWidth="13" strokeLinecap="round" /><circle cx="-156" cy="14" r="38" fill="url(#skinD)" /><circle cx="156" cy="14" r="38" fill="url(#skinD)" /></g>}
    {hands === "sandwich" && <g transform={`translate(86 ${190 + Math.sin(t * 11) * 6}) rotate(-12)`}><path d="M-104 20L0 -76L104 20Z" fill="#e8bd76" /><rect x="-108" y="16" width="216" height="22" rx="10" fill="#6fae52" /><rect x="-104" y="36" width="208" height="20" rx="8" fill="#d95a4a" /><path d="M-104 56H104L96 84H-96Z" fill="#e8bd76" /><circle cx="60" cy="88" r="40" fill="url(#skinD)" /></g>}
    {hands === "phone" && <g transform="translate(150 92) rotate(10)"><rect x="-38" y="-96" width="76" height="162" rx="18" fill="#17181a" stroke="#555a60" strokeWidth="5" /><circle cy="56" r="44" fill="url(#skinD)" /></g>}
    {face.mood === "busy" && [0, 1].map((i) => <path key={i} d={`M${-190 - i * 12} ${-20 + ((t * 140 + i * 60) % 110)}q-18 28 0 38q18 -10 0 -38Z`} fill="#7fd2ff" opacity=".9" />)}
  </g>
);

const Customer: React.FC<{ face: Face; drink?: boolean }> = ({ face, drink }) => (
  <g filter="url(#soft)">
    <path d="M-176 214Q-240 -172 0 -176Q240 -172 176 214Q128 244 100 188H-100Q-128 244 -176 214Z" fill="#2b1b12" />
    <path d="M-158 1100V560Q-164 218 -52 200H52Q164 218 158 560V1100Z" fill="url(#shirtC)" />
    <rect x="-32" y="140" width="64" height="80" rx="22" fill="#96603f" />
    <path d="M-146 28Q-148 -116 0 -120Q148 -116 146 28Q148 170 0 184Q-148 170 -146 28Z" fill="url(#skinC)" />
    <path d="M-156 18Q-166 -162 10 -158Q166 -154 158 38Q124 -34 60 -74Q-8 -4 -156 18Z" fill="#2b1b12" />
    <circle cx="-148" cy="80" r="15" fill="none" stroke="#ffd43b" strokeWidth="7" /><circle cx="148" cy="80" r="15" fill="none" stroke="#ffd43b" strokeWidth="7" />
    <g transform="translate(0 30) scale(.92)"><Eyes f={face} /><Mouth f={face} chew={0} /></g>
    {drink && <g transform="translate(118 318)"><path d="M-40 -70H40L28 70H-28Z" fill="#bfe8f5" opacity=".9" /><path d="M8 -128L-6 -56" stroke={RED} strokeWidth="10" /><circle cx="-34" cy="40" r="34" fill="url(#skinC)" /></g>}
  </g>
);

// ---------- sets ----------
const Unit: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-170" y="-120" width="340" height="240" rx="24" fill="#e7e9ec" stroke="#9aa1a9" strokeWidth="8" /><circle r="86" fill="#59626c" /><g transform={`rotate(${t * 90})`}>{[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0Q56 -20 70 -56Q30 -66 0 0Z" fill="#aeb6bf" />)}</g><circle r="16" fill="#e7e9ec" /></g>
);
const Outside: React.FC<{ t: number }> = ({ t }) => (
  <g><rect width="1080" height="1920" fill="url(#day)" /><circle cx="900" cy="470" r="80" fill="#ffd36b" /><rect x="0" y="640" width="760" height="1280" fill="#d9a777" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x="0" y={700 + i * 82} width="760" height="8" fill="#000" opacity=".1" />)}<path d="M-40 660L380 430L800 660Z" fill="#8c4a32" /><Unit x={240} y={900} t={t} />
    <g stroke="#caa04a" strokeWidth="26" strokeLinecap="round"><path d="M430 1920L520 720M720 1920L640 720" />{[860, 1020, 1180, 1340, 1500, 1660].map((y) => <path key={y} d={`M${505 - (y - 860) * 0.07} ${y}H${652 + (y - 860) * 0.06}`} strokeWidth="18" />)}</g></g>
);
const Garage: React.FC<{ t: number }> = ({ t }) => (
  <g><rect width="1080" height="1920" fill="#3b4550" />{Array.from({ length: 11 }, (_, i) => <rect key={i} x="0" y={i * 150} width="1080" height="6" fill="#000" opacity=".16" />)}{[[50, 640], [700, 640], [50, 900], [700, 900]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x} y={y} width="330" height="22" fill="#8a6a45" /><rect x={x + 20} y={y - 100} width="90" height="100" rx="10" fill={ORANGE} opacity=".8" /><rect x={x + 130} y={y - 70} width="70" height="70" rx="10" fill="#7f8b98" /><rect x={x + 220} y={y - 130} width="80" height="130" rx="10" fill="#b9c2cc" /></g>)}<Unit x={880} y={1150} t={t} s={0.9} /></g>
);
const Lunch: React.FC = () => (
  <g><rect width="1080" height="1920" fill="url(#day)" /><circle cx="180" cy="460" r="90" fill="#ffd36b" /><path d="M0 1050Q300 900 560 1040T1080 1000V1920H0Z" fill="#7fb08a" />
    <g transform="translate(790 1040)"><rect x="-240" y="-190" width="420" height="300" rx="36" fill={PAPER} /><rect x="-200" y="-150" width="170" height="120" rx="18" fill="#a7d8ec" /><text x="-30" y="60" textAnchor="middle" fontFamily={F} fontWeight="900" fontSize="46" fill={ORANGE}>DAVE'S COOLING</text><circle cx="-150" cy="120" r="64" fill="#22262b" /><circle cx="100" cy="120" r="64" fill="#22262b" /></g></g>
);
const Night: React.FC = () => (
  <g><rect width="1080" height="1920" fill="url(#night)" /><circle cx="860" cy="480" r="76" fill="#f4efd6" /><circle cx="830" cy="460" r="70" fill="#141d3f" />{[[120, 420], [300, 560], [520, 380], [700, 640], [980, 720], [90, 760]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#fff" opacity=".8" />)}<path d="M0 1120H260V980H470V1150H700V920H1080V1920H0Z" fill="#0a0f24" />{[[60, 1180], [320, 1040], [760, 990], [900, 1090]].map(([x, y]) => <rect key={x} x={x} y={y} width="60" height="70" fill="#ffd36b" opacity=".75" />)}</g>
);
const Home: React.FC<{ t: number; cool?: boolean }> = ({ t, cool }) => (
  <g><rect width="1080" height="1920" fill={cool ? "#35506a" : "#9a5a45"} /><rect x="80" y="560" width="360" height="400" rx="24" fill="url(#day)" stroke="#5c3a28" strokeWidth="18" /><path d="M260 560V960M80 760H440" stroke="#5c3a28" strokeWidth="12" /><g transform="translate(790 640)"><rect x="-210" y="-70" width="420" height="140" rx="34" fill={PAPER} /><path d="M-160 36H160" stroke="#9aa1a9" strokeWidth="14" strokeLinecap="round" />{cool && [0, 1, 2].map((i) => <path key={i} d={`M${-110 + i * 110} 96q30 40 0 ${70 + Math.sin(t * 6 + i) * 14}`} stroke="#bfe8f5" strokeWidth="14" fill="none" strokeLinecap="round" />)}</g><rect x="0" y="1260" width="1080" height="660" fill="#6b4330" /></g>
);

// ---------- overlay pieces ----------
const Sticker: React.FC<{ x: number; y: number; s: number; rot?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, s, rot = 0, bg = PAPER, color = INK, size = 62, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.02em", textAlign: "center", padding: "22px 40px", borderRadius: 30, whiteSpace: "pre", boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>{children}</div>
);
const Caption: React.FC<{ f: number; t: number; id: string; top: number }> = ({ f, t, id, top }) => {
  const line = L(id);
  const words = TEXT[id].split(" ");
  const total = words.join("").length + words.length;
  let acc = 0;
  const prog = Math.max(0, (t - line.start) / Math.max(0.3, (line.end - line.start) * 0.92)) * total;
  const [name, color] = WHO[line.sp];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - pop(f, line.start - 0.1, 14)) * 34}px)` }}>
      <div style={{ fontFamily: M, fontSize: 28, letterSpacing: 4, color: INK, background: color, borderRadius: 40, padding: "9px 28px", marginBottom: -14, zIndex: 1 }}>{name}</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 56, lineHeight: 1.24, letterSpacing: "-0.015em", textAlign: "center", background: "rgba(17,18,16,.92)", borderRadius: 34, padding: "38px 40px 28px", boxShadow: "0 24px 50px rgba(0,0,0,.35)" }}>
        {words.map((w, i) => { const from = acc; acc += w.length + 1; const said = prog >= from, now = said && prog < acc; return <span key={i} style={{ color: now ? ORANGE : said ? "#fff" : "rgba(255,255,255,.4)" }}>{w} </span>; })}
      </div>
    </div>
  );
};
const Log: React.FC<{ f: number; n: number; at: number }> = ({ f, n, at }) => (
  <div style={{ position: "absolute", right: 50, top: 400, background: "#fff", color: INK, borderRadius: 30, padding: "18px 30px", fontFamily: F, textAlign: "center", transform: `scale(${pop(f, at, 8)}) rotate(4deg)`, boxShadow: "0 18px 36px rgba(0,0,0,.35)" }}>
    <div style={{ fontSize: 30, fontWeight: 700 }}>📞 Missed calls</div>
    <div style={{ fontSize: 100, fontWeight: 900, color: RED, lineHeight: 1.05 }}>{n}</div>
  </div>
);

const CheapBot: React.FC<{ t: number; talk: number }> = ({ t, talk }) => (
  <g transform={`translate(0 ${Math.sin(t * 9) * 12}) rotate(${Math.sin(t * 6) * 7})`} filter="url(#soft)">
    <line x1="0" y1="-150" x2="0" y2="-200" stroke={PAPER} strokeWidth="12" />
    <circle cy="-208" r="20" fill="#ff5fa2" />
    <rect x="-170" y="-150" width="340" height="300" rx="110" fill={PAPER} />
    {[-66, 66].map((x) => (
      <g key={x} transform={`translate(${x} -20)`}>
        <circle r="46" fill={INK} />
        <path d="M0 -30C3 -10 10 -3 30 0C10 3 3 10 0 30C-3 10 -10 3 -30 0C-10 -3 -3 -10 0 -30Z" fill="#fff" transform={`rotate(${t * 120})`} />
      </g>
    ))}
    {[-108, 108].map((x) => <ellipse key={x} cx={x} cy="50" rx="32" ry="19" fill="#ff5fa2" opacity=".55" />)}
    <ellipse cy="74" rx={52 + talk * 10} ry={10 + talk * 44} fill="#5a1e24" />
  </g>
);

export const FullStory: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cur = [...LINES].reverse().find((l) => t >= l.start - 0.25) || LINES[0];
  const id = cur.id;
  const since = Math.max(0, t - (cur.start - 0.25));
  const open = (sp: Sp) => (cur.sp === sp ? MOUTH[sp][f] || 0 : 0);
  const blink = (o: number) => (t + o) % 2.7 < 0.1;
  const dave = (mood: Mood): Face => ({ open: open("D"), mood, blink: blink(0) });
  const cust = (mood: Mood): Face => ({ open: open("C"), mood, blink: blink(1.2) });
  const END = L("e").start - 0.25;
  const BOOKED = L("d").start - 0.35;
  const NO = L("q").end + 0.45;
  const BROKE = L("b6").end + 0.05;
  const zoom = 1 + Math.min(since, 4) * 0.018;
  const bob = Math.sin(t * 2.4) * 5;
  const talkD = open("D") * 18, talkC = open("C") * 14;
  const botScene = ["b2", "b3", "b4", "b5"].includes(id);
  const fixedCall = id === "a" || id === "y";
  const shake = t >= BROKE && t < BROKE + 0.6 ? Math.sin(f * 2.8) * 24 * (1 - (t - BROKE) / 0.6) : 0;
  const at = (x: number, y: number, node: React.ReactNode) => <g transform={`translate(${x} ${y + bob})`}>{node}</g>;

  const scene = (() => {
    if (id === "01") return <><Outside t={t} />{at(610, 930 - talkD, <Dave face={dave("busy")} t={t} hands="wrench" />)}</>;
    if (id === "02") return <><Garage t={t} />{at(520, 900 - talkD, <Dave face={dave("busy")} t={t} hands="parts" />)}</>;
    if (id === "03") return <><Lunch />{at(400, 960 - talkD, <Dave face={dave("chew")} t={t} hands="sandwich" />)}</>;
    if (id === "04") return <><Night />{at(520, 960 - talkD, <Dave face={dave("happy")} t={t} hands="phone" />)}</>;
    if (id === "05") return <><Home t={t} cool />{at(540, 940 - talkC, <Customer face={cust("flat")} drink />)}</>;
    if (id === "b1") return <><Garage t={t} />{at(540, 940 - talkD, <Dave face={dave("happy")} t={t} hands="phone" />)}</>;
    if (botScene) return <><Home t={t} />{at(330, 1030 - talkC, <Customer face={cust(id === "b4" ? "shock" : id === "b5" ? "happy" : "flat")} />)}<g transform="translate(810 760) scale(.95)"><CheapBot t={t} talk={open("X")} /></g></>;
    if (id === "b6") return <><Outside t={t} />{at(610, 930 - talkD, <Dave face={dave("shock")} t={t} hands="none" />)}</>;
    if (id === "n1" || id === "n2") return <><Night />{at(540, 1060, <Dave face={{ open: 0, mood: id === "n1" ? "sad" : "flat", blink: blink(0) }} t={t} hands="phone" />)}</>;
    if (fixedCall) return <><Home t={t} />{at(540, 960 - talkC, <Customer face={cust(id === "y" ? "happy" : "flat")} />)}</>;
    return <><Outside t={t} />{at(610, 930 - talkD, <Dave face={dave(id === "d" ? "shock" : "busy")} t={t} hands={id === "q" ? "wrench" : "none"} />)}</>;
  })();

  const chip = (text: string, bg: string, delay: number, color = INK) => (
    <div key={text} style={{ background: bg, color, borderRadius: 24, padding: "16px 30px", fontFamily: F, fontWeight: 900, fontSize: 46, width: "fit-content", transform: `scale(${pop(f, delay)})`, transformOrigin: "left center", boxShadow: "0 14px 30px rgba(0,0,0,.3)" }}>{text}</div>
  );

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden", color: "#fff" }}>
      <Audio src={staticFile("gcr4-mix.wav")} />
      <AbsoluteFill style={{ transform: `translateX(${shake}px) scale(${zoom})`, transformOrigin: "50% 48%", filter: id === "n1" ? "grayscale(.8) brightness(.8)" : "none" }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920"><Defs />{scene}</svg>
      </AbsoluteFill>

      {(id === "01" || id === "02" || id === "03") && <>
        <Sticker x={540} y={250} s={pop(f, id === "01" ? -0.2 : 0)}>{"You're busy.\nThey're calling."}</Sticker>
        <Log f={f} n={Number(id)} at={cur.end} />
      </>}
      {(id === "04" || id === "05") && <Sticker x={540} y={270} s={pop(f, L("04").start - 0.2)} bg="#ffd43b">{"9:00 PM"}</Sticker>}
      {id === "05" && t > cur.end && <Sticker x={540} y={640} s={pop(f, cur.end, 7)} rot={-9} bg={RED} color="#fff" size={120}>{"JOB GONE"}</Sticker>}

      {id === "b1" && <>
        <Sticker x={540} y={270} s={pop(f, cur.start - 0.2)} bg="#ff5fa2">{"So Dave got\na bot."}</Sticker>
        <Sticker x={540} y={560} s={pop(f, cur.start + 1.4)} rot={-4} size={46}>{"⚡ DIY bot: set up in 5 min"}</Sticker>
      </>}
      {botScene && <Sticker x={540} y={250} s={pop(f, L("b2").start - 0.2)} bg="#ff5fa2">{"Now the bot\nanswers."}</Sticker>}
      {(id === "b3" || id === "b4") && (
        <div style={{ position: "absolute", left: 590, top: 960, width: 430, display: "flex", flexDirection: "column", gap: 12 }}>
          {["Customer 1", "Customer 2", "Customer 3"].map((x, i) => (
            <div key={x} style={{ background: "#fff", color: INK, borderRadius: 20, padding: "14px 24px", fontFamily: F, fontWeight: 800, fontSize: 36, borderLeft: `12px solid ${RED}`, transform: `scale(${pop(f, L("b3").start + 0.5 + i * 0.35)})` }}>3:00 · {x}</div>
          ))}
        </div>
      )}
      {id === "b5" && (
        <div style={{ position: "absolute", left: 640, top: 990, width: 340, background: PAPER, color: INK, borderRadius: 30, padding: "20px 0", textAlign: "center", fontFamily: F, transform: `rotate(5deg) scale(${pop(f, cur.start)})` }}>
          <div style={{ fontFamily: M, fontSize: 28 }}>AC REPAIR</div>
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.1, color: t > cur.start + 0.55 ? RED : INK }}>{t > cur.start + 0.55 ? "$0" : "$300"}</div>
        </div>
      )}
      {id === "b6" && t >= BROKE && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: `scale(${interpolate(pop(f, BROKE, 13), [0, 1], [2.6, 1])}) rotate(-10deg)` }}>
          <div style={{ border: `16px solid ${RED}`, color: RED, borderRadius: 28, padding: "4px 54px", fontFamily: F, fontWeight: 900, fontSize: 160, background: "rgba(17,18,16,.9)" }}>BROKEN</div>
        </div>
      )}
      {id === "n1" && <Sticker x={540} y={330} s={pop(f, cur.start - 0.2)}>{"Answering is easy.\nGetting it right isn't."}</Sticker>}
      {id === "n2" && <div style={{ position: "absolute", left: 90, top: 360, display: "flex", flexDirection: "column", gap: 22 }}>
        {chip("Build it.", PAPER, cur.start + 0.2)}{chip("Break it.", ORANGE, cur.start + 0.7)}{chip("Fix it.", GREEN, cur.start + 1.2)}
      </div>}

      {fixedCall && <>
        <Sticker x={540} y={260} s={pop(f, L("a").start - 0.25)} bg={ORANGE}>{"Same Dave.\nFixed AI."}</Sticker>
        <div style={{ position: "absolute", left: 70, top: 440, display: "flex", alignItems: "center", gap: 22, background: "rgba(17,18,16,.92)", borderRadius: 60, padding: "18px 34px", fontFamily: F, fontWeight: 700, fontSize: 36 }}>
          <span style={{ width: 26, height: 26, borderRadius: 13, background: GREEN }} /> On the phone · AI
          <span style={{ display: "flex", gap: 7, alignItems: "center" }}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ width: 9, height: 10 + open("A") * 52 * Math.abs(Math.sin(f / 2 + i)), background: "#7fd2ff", borderRadius: 5 }} />)}</span>
        </div>
      </>}
      {id === "q" && (
        <div style={{ position: "absolute", left: 80, top: 330, width: 640, background: "#fff", color: INK, borderRadius: 40, padding: "30px 36px", fontFamily: F, transform: `scale(${pop(f, cur.start - 0.15)}) rotate(-2deg)`, boxShadow: "0 30px 60px rgba(0,0,0,.45)" }}>
          <div style={{ fontFamily: M, fontSize: 28, color: "#9c4a1c", letterSpacing: 2 }}>DAVE'S PHONE</div>
          <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.2, marginTop: 10 }}>3:00 booking.<br />Asks for 20% off.</div>
          <div style={{ display: "flex", gap: 18, marginTop: 24 }}>
            <div style={{ flex: 1, textAlign: "center", padding: "20px 0", borderRadius: 20, background: "#e9e8e2", fontSize: 40, fontWeight: 800, opacity: 0.55 }}>Yes</div>
            <div style={{ flex: 1, textAlign: "center", padding: "20px 0", borderRadius: 20, background: t >= NO ? RED : INK, color: "#fff", fontSize: 40, fontWeight: 900, transform: `scale(${t >= NO && t < NO + 0.22 ? 0.86 : 1})` }}>NO</div>
          </div>
        </div>
      )}
      {id === "d" && t >= BOOKED && <>
        <Sticker x={540} y={300} s={pop(f, BOOKED, 7)} rot={-5} bg={GREEN} size={104}>{"CHA-CHING"}</Sticker>
        <div style={{ position: "absolute", left: 80, top: 440, background: "#fff", color: INK, borderRadius: 34, padding: "24px 36px", fontFamily: F, transform: `scale(${pop(f, BOOKED + 0.2)})` }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: "#52544e" }}>✅ One booking, one slot</div>
          <div style={{ fontSize: 60, fontWeight: 900 }}>Today 3:00 · full price</div>
        </div>
      </>}

      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 56%, rgba(0,0,0,.38))", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 70, left: 50, display: "flex", alignItems: "center", gap: 16, background: "rgba(17,18,16,.85)", borderRadius: 60, padding: "12px 28px 12px 14px", fontFamily: F, fontWeight: 800, fontSize: 30 }}>
        <Img src={staticFile("gcr1-mark.svg")} style={{ height: 52, width: 52 }} />Groundcrew
      </div>
      <div style={{ position: "absolute", top: 90, right: 50, fontFamily: M, fontSize: 28, letterSpacing: 3, background: "rgba(17,18,16,.7)", borderRadius: 40, padding: "8px 22px" }}>EXAMPLE</div>

      {t < END && TEXT[id] && t <= cur.end + 0.45 && <Caption f={f} t={t} id={id} top={1400} />}

      {t >= END && (
        <AbsoluteFill style={{ background: INK, alignItems: "center", fontFamily: F, opacity: interpolate(t, [END, END + 0.3], [0, 1], clamp) }}>
          <Img src={staticFile("gcr1-mark.svg")} style={{ position: "absolute", top: 300, width: 180 }} />
          <div style={{ position: "absolute", top: 560, left: 60, right: 60, textAlign: "center", fontSize: 92, fontWeight: 900, letterSpacing: -4, lineHeight: 1.14 }}>
            <div style={{ transform: `scale(${pop(f, L("e").start - 0.2, 16)})` }}>Missing calls?</div>
            <div style={{ marginTop: 24, color: ORANGE, transform: `scale(${pop(f, L("e").start + 1.2, 16)})` }}>Or a bot that gets them wrong?</div>
          </div>
          <div style={{ position: "absolute", top: 1120, background: ORANGE, color: INK, borderRadius: 90, padding: "36px 66px", fontSize: 58, fontWeight: 900, transform: `scale(${pop(f, L("e").start + 2.6) * (1 + Math.sin(f / 5) * 0.02)})` }}>Free AI Audit</div>
          <div style={{ position: "absolute", top: 1300, fontSize: 52, fontWeight: 800 }}>groundcrew.studio</div>
          <div style={{ position: "absolute", top: 1390, fontSize: 38, color: "#b9bbb4", fontWeight: 600 }}>We build, break and fix AI.</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
