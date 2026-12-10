import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import TL from "./7x-ep1-timeline.json";

// 7xCommerce skit 1: "If your store was a real shop". Its own look; shares nothing visible with other brands here.
const font = loadFont("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const EVER = "#0B2D24", LIME = "#DCF56E", CREAM = "#F8F6F0", INK = "#14241e", PINK = "#ff6f61";
const FPS = 30;
type Sp = "K" | "B" | "N";
const LINES = TL.lines as { id: string; sp: Sp; start: number; end: number }[];
const MOUTH = TL.mouth as Record<Sp, number[]>;
export const SEVENX1_FRAMES = Math.round((TL.total as number) * FPS);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const TEXT: Record<string, string> = {
  "01": "Welcome, bestie! Welcome to our BRAND JOURNEY!", "02": "Hi. How much is this candle?",
  "03": "It all began in 2019… when I smelled… a FEELING.", "04": "Cool. The price?",
  "05": "Add it to your cart… and you shall see.", "06": "Fine. Added.",
  "07": "Yay! Plus shipping! Plus handling! Plus a VIBE FEE!", "08": "Now make an account! First pet's name?",
  "09": "I'm buying it somewhere else.", "10": "NO! WAIT! 10% off! SPIN THE WHEEL! PLEASE!",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, at: number, damping = 9) => spring({ frame: f - Math.round(at * FPS), fps: FPS, config: { damping, stiffness: 140 } });

export type Face = { open: number; brow: number; lids: number; mood: "happy" | "flat" | "cry" | "closed" | "sly"; blink: boolean };

const Mouth: React.FC<{ open: number; mood: Face["mood"] }> = ({ open, mood }) => {
  if (open > 0.12) return <g><ellipse cx="0" cy="62" rx={34 + open * 14} ry={8 + open * 36} fill="#5a1e24" /><ellipse cx="0" cy={62 + open * 24} rx={18 + open * 8} ry={open * 12} fill={PINK} /></g>;
  const d = mood === "happy" ? "M-48 50Q0 105 48 50" : mood === "cry" ? "M-40 78Q0 40 40 78" : mood === "sly" ? "M-36 66Q10 78 44 46" : "M-30 64H30";
  return <path d={d} fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />;
};
const Eyes: React.FC<{ f: Face; skin: string }> = ({ f, skin }) => (
  <g>
    {[-52, 52].map((x) => f.mood === "closed" || f.mood === "cry" || f.blink ? (
      <path key={x} d={`M${x - 24} -14Q${x} ${f.mood === "closed" ? 8 : -34} ${x + 24} -14`} fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    ) : (
      <g key={x}>
        <ellipse cx={x} cy="-14" rx="27" ry="30" fill="#fff" />
        <circle cx={x + (f.mood === "sly" ? 9 : 0)} cy="-11" r="15" fill="#4a2c1d" /><circle cx={x + (f.mood === "sly" ? 9 : 0)} cy="-11" r="8" fill="#120b08" /><circle cx={x + 6} cy="-18" r="5" fill="#fff" />
        {f.lids > 0 && <path d={`M${x - 31} -46H${x + 31}V${-44 + f.lids * 34}Q${x} ${-38 + f.lids * 34} ${x - 31} ${-44 + f.lids * 34}Z`} fill={skin} />}
        <path d={`M${x - 28} ${f.lids > 0 ? -44 + f.lids * 34 : -34}Q${x} ${f.lids > 0 ? -39 + f.lids * 34 : -50} ${x + 28} ${f.lids > 0 ? -44 + f.lids * 34 : -34}`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      </g>
    ))}
    <path d={`M-84 ${-62 - f.brow * 20}Q-52 ${-80 - f.brow * 26} -24 ${-64 + (f.brow < 0 ? -f.brow * 22 : 0)}`} fill="none" stroke="#2a180f" strokeWidth="12" strokeLinecap="round" />
    <path d={`M24 ${-64 + (f.brow < 0 ? -f.brow * 22 : 0)}Q52 ${-80 - f.brow * 26} 84 ${-62 - f.brow * 20}`} fill="none" stroke="#2a180f" strokeWidth="12" strokeLinecap="round" />
    <path d="M-4 0Q-18 30 6 32" fill="none" stroke="rgba(90,40,20,.4)" strokeWidth="7" strokeLinecap="round" />
  </g>
);

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="skinK" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#f7c39c" /><stop offset="1" stopColor="#d4906a" /></radialGradient>
    <radialGradient id="skinB" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#c98a62" /><stop offset="1" stopColor="#9a5f3d" /></radialGradient>
    <linearGradient id="shirtK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffa25c" /><stop offset="1" stopColor="#dd6420" /></linearGradient>
    <linearGradient id="shirtB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9789ff" /><stop offset="1" stopColor="#5646bf" /></linearGradient>
    <linearGradient id="hairK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a422a" /><stop offset="1" stopColor="#2d1a10" /></linearGradient>
    <linearGradient id="hairB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#45335f" /><stop offset="1" stopColor="#170f27" /></linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#184a3b" /><stop offset="1" stopColor="#2f7560" /></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a96a38" /><stop offset="1" stopColor="#4e2c17" /></linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3ab6e" /><stop offset="1" stopColor="#a96b36" /></linearGradient>
    <radialGradient id="glow"><stop offset="0" stopColor="#ffe6ad" stopOpacity=".75" /><stop offset="1" stopColor="#ffe6ad" stopOpacity="0" /></radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9ed7ea" /><stop offset="1" stopColor="#f6ecd2" /></linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#000" floodOpacity=".32" /></filter>
  </defs>
);

/** Kevin, the far too keen store owner. */
export const Kevin: React.FC<{ face: Face; wave: number; t: number }> = ({ face, wave, t }) => {
  const hx = 255 + Math.sin(t * 14) * wave * 24, hy = 190 - wave * 170;
  return (
    <g filter="url(#soft)">
      <path d={`M130 300Q235 ${330 - wave * 40} ${hx} ${hy + 40}`} fill="none" stroke="url(#shirtK)" strokeWidth="64" strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy}) rotate(${wave * Math.sin(t * 14) * 14})`}><circle r="38" fill="url(#skinK)" />{[-22, -4, 14].map((x) => <rect key={x} x={x} y="-60" width="16" height="40" rx="8" fill="url(#skinK)" />)}</g>
      <path d="M-175 540Q-180 205 -60 188H60Q180 205 175 540Z" fill="url(#shirtK)" />
      <path d="M-135 290Q-200 390 -128 452" fill="none" stroke="#e06e28" strokeWidth="62" strokeLinecap="round" /><circle cx="-122" cy="458" r="34" fill="url(#skinK)" />
      <rect x="-36" y="150" width="72" height="66" rx="24" fill="#c9835f" />
      <path d="M-62 190L0 236L62 190" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="20" strokeLinejoin="round" />
      <path d="M-62 232L-94 270V540H94V270L62 232" fill={EVER} /><path d="M-62 232V200M62 232V200" stroke={EVER} strokeWidth="16" />
      <rect x="-68" y="312" width="136" height="48" rx="12" fill={LIME} /><text x="0" y="345" textAnchor="middle" fontSize="28" fontWeight="700" fill={EVER} fontFamily={font}>FOUNDER</text>
      <circle cx="-166" cy="46" r="32" fill="#d4906a" /><circle cx="166" cy="46" r="32" fill="#d4906a" />
      <path d="M-166 20Q-170 -135 0 -140Q170 -135 166 20Q172 190 0 205Q-172 190 -166 20Z" fill="url(#skinK)" />
      <path d="M-170 10Q-192 -190 -10 -178Q30 -252 108 -190Q196 -160 170 12Q150 -62 118 -88Q40 -64 -40 -104Q-96 -56 -146 -66Q-166 -34 -170 10Z" fill="url(#hairK)" />
      <path d="M-70 -150Q-10 -190 70 -168" fill="none" stroke="#8d5c3c" strokeWidth="12" strokeLinecap="round" opacity=".7" />
      <ellipse cx="-108" cy="62" rx="30" ry="20" fill="#f2866b" opacity=".45" /><ellipse cx="108" cy="62" rx="30" ry="20" fill="#f2866b" opacity=".45" />
      <g transform="translate(0 22)"><Eyes f={face} skin="#e9ab84" /><Mouth open={face.open} mood={face.mood} /></g>
      {face.mood === "cry" && [-60, 60].map((x) => <path key={x} d={`M${x} 40Q${x * 2.6} ${40 + Math.sin(t * 18) * 12} ${x * 3.4} 320`} fill="none" stroke="#7fd2ff" strokeWidth="22" strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={-t * 260} />)}
    </g>
  );
};

/** The shopper, who only wants the price. */
export const Buyer: React.FC<{ face: Face }> = ({ face }) => (
  <g filter="url(#soft)">
    <path d="M-180 220Q-250 -170 0 -178Q250 -170 180 220Q130 250 100 190H-100Q-130 250 -180 220Z" fill="url(#hairB)" />
    <path d="M-158 540Q-165 218 -52 200H52Q165 218 158 540Z" fill="url(#shirtB)" />
    <rect x="-32" y="140" width="64" height="80" rx="22" fill="#9a5f3d" />
    <path d="M-52 200Q0 250 52 200" fill="none" stroke="#c9bfff" strokeWidth="14" strokeLinecap="round" />
    <path d="M-148 30Q-150 -118 0 -122Q150 -118 148 30Q150 172 0 186Q-150 172 -148 30Z" fill="url(#skinB)" />
    <path d="M-158 20Q-168 -164 10 -160Q168 -156 160 40Q126 -34 62 -76Q-6 -4 -158 20Z" fill="url(#hairB)" />
    <path d="M-60 -128Q20 -150 90 -112" fill="none" stroke="#6b548f" strokeWidth="11" strokeLinecap="round" opacity=".8" />
    <circle cx="-150" cy="78" r="15" fill="none" stroke={LIME} strokeWidth="7" /><circle cx="150" cy="78" r="15" fill="none" stroke={LIME} strokeWidth="7" />
    <ellipse cx="-92" cy="66" rx="24" ry="15" fill="#d9694f" opacity=".35" /><ellipse cx="92" cy="66" rx="24" ry="15" fill="#d9694f" opacity=".35" />
    <g transform="translate(0 30) scale(.92)"><Eyes f={face} skin="#b3774f" /><Mouth open={face.open} mood={face.mood} /></g>
    <path d="M84 232Q128 330 120 410" fill="none" stroke={CREAM} strokeWidth="14" /><path d="M62 396H196L186 540H72Z" fill={CREAM} /><circle cx="129" cy="462" r="26" fill={LIME} />
  </g>
);

export const Candle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-50" y="-70" width="100" height="130" rx="18" fill="#ffd9a8" /><rect x="-50" y="-10" width="100" height="40" fill={EVER} /><path d="M0 -70V-88" stroke={INK} strokeWidth="6" /><path d="M0 -130Q24 -100 0 -86Q-24 -100 0 -130Z" fill="#ffab2e" /></g>
);

const Jar: React.FC<{ x: number; y: number; c: string; h?: number }> = ({ x, y, c, h = 90 }) => (
  <g transform={`translate(${x} ${y})`}><rect x="-34" y={-h} width="68" height={h} rx="16" fill={c} /><rect x="-26" y={-h - 16} width="52" height="20" rx="6" fill="#3b2416" /><rect x="-34" y={-h * 0.62} width="68" height={h * 0.3} fill="rgba(255,255,255,.75)" /><rect x="-24" y={-h + 10} width="9" height={h - 24} rx="4" fill="rgba(255,255,255,.35)" /></g>
);
export const Shop: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width="1080" height="1920" fill="url(#wall)" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 128 + 20} y="0" width="3" height="1300" fill="#fff" opacity=".05" />)}
    <rect x="348" y="470" width="384" height="400" rx="190" fill="#6b4327" /><rect x="368" y="490" width="344" height="364" rx="172" fill="url(#sky)" /><path d="M540 490V854M368 700H712" stroke="#6b4327" strokeWidth="14" />
    <circle cx="640" cy="590" r="34" fill="#ffd36b" /><path d="M368 800Q450 740 520 800T712 790V854H368Z" fill="#7fb08a" />
    {[[40, 610], [770, 610], [40, 880], [770, 880]].map(([x, y]) => <g key={`${x}-${y}`}><rect x={x} y={y} width="270" height="20" rx="6" fill="url(#wood)" /><Jar x={x + 55} y={y} c="#f2b27a" /><Jar x={x + 135} y={y} c="#e9dcc3" h={120} /><Jar x={x + 215} y={y} c="#a8c8b0" h={78} /></g>)}
    {[190, 890].map((x, i) => <g key={x}><path d={`M${x} 0V200`} stroke="#0d1f19" strokeWidth="7" /><path d={`M${x - 66} 268Q${x} 150 ${x + 66} 268Z`} fill="#0d1f19" /><circle cx={x} cy="278" r="190" fill="url(#glow)" opacity={0.85 + Math.sin(t * 3 + i * 2) * 0.06} /><circle cx={x} cy="268" r="20" fill="#fff0c2" /></g>)}
    <rect x="318" y="352" width="444" height="92" rx="46" fill="#0d1f19" /><text x="540" y="413" textAnchor="middle" fontFamily={font} fontWeight="700" fontSize="42" fill={LIME} style={{ filter: "drop-shadow(0 0 10px #DCF56E)" }}>KEVIN'S CANDLES</text>
  </g>
);

export const Sticker: React.FC<{ x: number; y: number; s: number; rot?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, s, rot = 0, bg = LIME, color = EVER, size = 56, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: font, fontWeight: 700, fontSize: size, lineHeight: 1.15, textAlign: "center", padding: "22px 38px", borderRadius: 30, whiteSpace: "pre", boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>{children}</div>
);

export const SevenX1: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cur = [...LINES].reverse().find((l) => t >= l.start - 0.12) || LINES[0];
  const id = cur.id;
  const open = (sp: Sp) => (cur.sp === sp ? MOUTH[sp][f] || 0 : 0);
  const blink = (o: number) => (t + o) % 2.9 < 0.1;
  const kev: Face = { open: open("K"), blink: blink(0), lids: 0, brow: 0.6, mood: "happy",
    ...(id === "02" || id === "04" ? { brow: 0.9 } : id === "03" ? { mood: "closed" as const, brow: -0.4 } : id === "05" ? { mood: "sly" as const, brow: -0.6, lids: 0.4 } : id === "09" ? { mood: "flat" as const, brow: 1 } : id === "10" ? { mood: "cry" as const, brow: -1 } : {}) };
  const buy: Face = { open: open("B"), blink: blink(1.3), lids: 0.55, brow: 0, mood: "flat",
    ...(id === "01" ? { lids: 0.3, brow: 0.4 } : id === "04" ? { brow: -0.8, lids: 0.5 } : id === "06" ? { brow: -0.4, lids: 0.7 } : id === "07" ? { brow: 1, lids: 0 } : id === "09" ? { brow: -0.9, lids: 0.65 } : {}) };

  // camera punch-ins: [scale, focus x, focus y]
  const CAM: Record<string, [number, number, number]> = { "01": [1, 540, 960], "02": [1.35, 330, 980], "03": [1.2, 700, 900], "04": [1.6, 300, 960], "05": [1.85, 760, 900], "06": [1.25, 380, 1040], "07": [1, 540, 960], "08": [1, 540, 960], "09": [1.35, 330, 990], "10": [1.15, 700, 940] };
  const prev = LINES[Math.max(0, LINES.findIndex((l) => l.id === id) - 1)].id;
  const since = t - (cur.start - 0.12);
  const ease = spring({ frame: Math.round(since * FPS), fps: FPS, config: { damping: 18, stiffness: 150 } });
  const a = CAM[prev] || [1, 540, 960], b = CAM[id] || [1, 540, 960];
  const [s0, fx, fy] = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * ease);
  const scale = s0 * (1 + Math.min(since, 4) * 0.012);
  const s7 = L("07"), step = (s7.end - s7.start) / 4;
  const feeN = id === "07" || id === "08" ? Math.min(3, Math.max(0, Math.floor((t - s7.start) / step))) : 0;
  const shake = id === "07" && feeN > 0 && (t - s7.start) % step < 0.22 ? Math.sin(f * 2.7) * 18 : id === "10" ? Math.sin(f * 2.9) * 7 : 0;
  const walk = id === "09" ? interpolate(t, [L("09").end - 0.1, L("09").end + 0.55], [0, -560], clamp) : id === "10" || id === "11" ? -900 : 0;
  const toCart = id === "06" ? interpolate(t, [L("06").start + 0.4, L("06").start + 1.1], [0, 1], clamp) : ["07", "08"].includes(id) ? 1 : 0;
  const filter = id === "03" ? "sepia(.85) saturate(1.2)" : id === "05" ? "brightness(.62) saturate(1.4)" : id === "09" && t > L("09").end ? "grayscale(.9)" : "none";
  const end = t >= L("11").start - 0.25;
  const total = 28 + [0, 9, 13, 20][feeN];

  return (
    <AbsoluteFill style={{ background: "#2b6b57", overflow: "hidden" }}>
      <Audio src={staticFile("7x-ep1-mix.wav")} />
      <AbsoluteFill style={{ filter, transform: `translate(${shake}px, ${shake * 0.4}px) scale(${scale})`, transformOrigin: `${fx}px ${fy}px` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", filter: `blur(${scale > 1.3 ? 5 : 2}px)` }}><Defs /><Shop t={t} /></svg>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
          <Defs />
          <g transform={`translate(780 ${900 - (cur.sp === "K" ? open("K") * 22 : 0) + Math.sin(t * 2.3) * 5}) rotate(${id === "03" ? Math.sin(t * 2) * 4 : cur.sp === "K" ? Math.sin(t * 7) * 2 : 0})`}><Kevin face={kev} t={t} wave={id === "01" || id === "07" || id === "10" ? 1 : 0} /></g>
          <g transform={`translate(${300 + walk} ${950 - (cur.sp === "B" ? open("B") * 14 : 0) + Math.sin(t * 1.9 + 2) * 4 - (walk ? Math.abs(Math.sin(t * 16)) * 30 : 0)})`}><Buyer face={buy} /></g>
          <rect y="1290" width="1080" height="630" fill="url(#wood)" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 270 + 24} y="1350" width="222" height="470" rx="18" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="8" />)}
          <rect x="-20" y="1262" width="1120" height="58" rx="14" fill="url(#top)" /><rect x="-20" y="1316" width="1120" height="14" fill="#000" opacity=".25" />
          <g transform="translate(985 1262)"><path d="M-52 0Q-52 -62 0 -62Q52 -62 52 0Z" fill="#e8c25a" /><rect x="-9" y="-80" width="18" height="22" rx="8" fill="#b8932f" /><path d="M-30 -22Q-24 -46 -2 -50" stroke="#fff3c4" strokeWidth="7" fill="none" strokeLinecap="round" /></g>
          <ellipse cx={520 - toCart * 400} cy={1268} rx="70" ry="12" fill="#000" opacity=".25" />
          <Candle x={520 - toCart * 400} y={1206 + toCart * 40} />
          <g transform="translate(120 1250)" opacity={toCart > 0 ? 1 : 0}><path d="M-90 -20H90L68 80H-68Z" fill="none" stroke={CREAM} strokeWidth="14" strokeLinejoin="round" /></g>
        </svg>
      </AbsoluteFill>

      {id === "01" && <>
        <Sticker x={540} y={232} s={pop(f, 0.05)} size={62} bg={CREAM}>{"POV: your online store\nis a real shop"}</Sticker>
      </>}
      {id === "02" && <Sticker x={720} y={620} s={pop(f, cur.start)} rot={8}>{"price: ???"}</Sticker>}
      {id === "03" && <>
        <Sticker x={540} y={260} s={pop(f, cur.start)} bg="#f3e2bd" color="#4a3418">{"OUR STORY\nChapter 1 of 47"}</Sticker>
        <div style={{ position: "absolute", left: 60, top: 520, width: 330, height: interpolate(t, [cur.start, cur.end], [80, 760], clamp), background: "#f3e2bd", borderRadius: 14, padding: 26, overflow: "hidden", fontFamily: font, fontSize: 30, lineHeight: 1.7, color: "#7a603a", boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>As a child, wax spoke to me. My journey began humbly. I remember the first wick. My mother wept. My dog also wept. We believe light is a lifestyle. Every pour is a promise. In 2020, we pivoted to feelings. Our values are warmth, wax and vibes. Chapter two. The wick returns.</div>
      </>}
      {id === "05" && <><AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 30%, rgba(0,0,0,.75))" }} /><Sticker x={540} y={300} s={pop(f, cur.start + 0.4)} rot={-4}>{"ADD TO CART…"}</Sticker></>}
      {id === "06" && <Sticker x={300} y={560} s={pop(f, cur.start + 1.0)} rot={-7} bg={CREAM}>{"1 item. price: still ???"}</Sticker>}
      {(id === "07" || id === "08") && <div style={{ position: "absolute", left: 90, top: 170, width: 620, background: "#fff", borderRadius: 26, padding: "34px 40px", fontFamily: font, color: INK, boxShadow: "0 30px 60px rgba(0,0,0,.4)", transform: `rotate(-3deg) scale(${pop(f, s7.start)})`, transformOrigin: "top left" }}>
        {[["Candle", "$28", true], ["Shipping. SURPRISE!", "+$9", feeN >= 1], ["Handling", "+$4", feeN >= 2], ["Vibe fee", "+$7", feeN >= 3]].map(([a, b, on]) => on ? <div key={a as string} style={{ display: "flex", justifyContent: "space-between", fontSize: 42, fontWeight: 700, padding: "9px 0", color: a === "Candle" ? INK : "#c0392b" }}><span>{a}</span><span>{b}</span></div> : null)}
        <div style={{ borderTop: `5px dashed ${INK}`, marginTop: 14, paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 60, fontWeight: 700 }}><span>TOTAL</span><span>${total + (feeN >= 1 ? 0 : 0)}</span></div>
      </div>}
      {id === "08" && <div style={{ position: "absolute", left: 130, right: 130, top: 600, background: "#fff", borderRadius: 36, padding: 46, fontFamily: font, color: INK, boxShadow: "0 0 0 2000px rgba(0,0,0,.55)", transform: `scale(${pop(f, cur.start)})` }}>
        <div style={{ fontSize: 56, fontWeight: 700, textAlign: "center" }}>Create account<br />to continue</div>
        {["Password (12 symbols, 1 emoji)", "First pet's name", "Your star sign"].map((x) => <div key={x} style={{ border: "3px solid #cdd3cf", borderRadius: 18, padding: "20px 26px", fontSize: 34, color: "#79857f", marginTop: 22 }}>{x}</div>)}
        <div style={{ background: EVER, color: "#fff", borderRadius: 60, textAlign: "center", padding: 24, fontSize: 38, fontWeight: 700, marginTop: 28 }}>Verify your email first</div>
      </div>}
      {id === "09" && t > L("09").end && <Sticker x={540} y={640} s={pop(f, L("09").end + 0.05, 7)} rot={-9} bg="#c0392b" color="#fff" size={92}>{"CART\nABANDONED"}</Sticker>}
      {id === "10" && <>
        <div style={{ position: "absolute", left: 80, top: 430, width: 440, height: 440, borderRadius: "50%", background: `conic-gradient(${LIME} 0 60deg, ${PINK} 60deg 120deg, #7c6cf2 120deg 180deg, ${LIME} 180deg 240deg, ${PINK} 240deg 300deg, #7c6cf2 300deg)`, border: "18px solid #fff", transform: `scale(${pop(f, cur.start + 1.2)}) rotate(${t * 640}deg)` }} />
        <Sticker x={300} y={930} s={pop(f, cur.start + 1.5)} bg={CREAM}>{"SPIN TO WIN!!!"}</Sticker>
        <Sticker x={540} y={235} s={pop(f, cur.start + 0.6)} rot={4}>{"10% OFF*"}</Sticker>
      </>}

      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(0,0,0,.38))", pointerEvents: "none" }} />
      {!end && <div style={{ position: "absolute", top: 70, left: 50, display: "flex", alignItems: "center", gap: 18, background: "rgba(6,25,20,.82)", borderRadius: 60, padding: "16px 28px", fontFamily: font, fontWeight: 700, fontSize: 27, color: "#fff" }}>
        <Img src={staticFile("7x-logo.svg")} style={{ height: 34 }} /><span style={{ color: LIME }}>Real Shop · Ep 1</span>
      </div>}
      {!end && TEXT[id] && t <= cur.end + 0.3 && (() => {
        const words = TEXT[id].split(" "); const total = words.join("").length + words.length;
        let acc = 0; const prog = Math.max(0, (t - cur.start) / Math.max(0.3, cur.end - cur.start)) * total;
        const who = cur.sp === "K" ? "#ff9a4f" : "#8f80ff";
        return <div style={{ position: "absolute", left: 70, right: 110, top: 1400, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - pop(f, cur.start - 0.1, 14)) * 30}px)` }}>
          <div style={{ fontFamily: font, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: "#0b1a15", background: who, borderRadius: 40, padding: "8px 26px", marginBottom: -14, zIndex: 1 }}>{cur.sp === "K" ? "KEVIN" : "SHOPPER"}</div>
          <div style={{ fontFamily: font, fontWeight: 700, fontSize: 54, lineHeight: 1.24, textAlign: "center", background: "rgba(8,22,18,.9)", borderRadius: 32, padding: "36px 36px 24px", boxShadow: "0 24px 50px rgba(0,0,0,.35)", border: "2px solid rgba(255,255,255,.12)" }}>
            {words.map((w, i) => { const from = acc; acc += w.length + 1; const said = prog >= from, now = said && prog < acc; return <span key={i} style={{ color: now ? LIME : said ? "#fff" : "rgba(255,255,255,.38)" }}>{w} </span>; })}
          </div>
        </div>;
      })()}

      {end && <AbsoluteFill style={{ background: EVER, fontFamily: font, color: "#fff", alignItems: "center", opacity: interpolate(t, [L("11").start - 0.25, L("11").start], [0, 1], clamp) }}>
        <Img src={staticFile("7x-logo.svg")} style={{ position: "absolute", top: 380, width: 620 }} />
        <div style={{ position: "absolute", top: 640, fontSize: 124, fontWeight: 700, letterSpacing: -4, textAlign: "center", lineHeight: 1.15, transform: `scale(${pop(f, L("11").start)})` }}>Don't be<br /><span style={{ background: LIME, color: EVER, borderRadius: 22, padding: "0 22px" }}>Kevin.</span></div>
        <div style={{ position: "absolute", top: 1010, fontSize: 60, opacity: interpolate(t, [L("11").start + 1.0, L("11").start + 1.3], [0, 1], clamp) }}>Show the price.</div>
        <div style={{ position: "absolute", top: 1200, background: LIME, color: EVER, borderRadius: 90, padding: "34px 56px", fontSize: 50, fontWeight: 700, transform: `scale(${pop(f, L("11").start + 2.2)})` }}>3 free fixes · link in bio</div>
        <div style={{ position: "absolute", top: 1380, fontSize: 40, color: "#B9CFC5" }}>7xcommerce.com</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
