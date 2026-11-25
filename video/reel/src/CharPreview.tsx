import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { Antheon, Founder, FMouth, AMouth } from "./Chars";

const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const GOLD = "#d69a2d", TEAL_L = "#27b9b9", NAVY = "#13222c", SLATE = "#203743", DEEP = "#0d171e";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const P = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: `linear-gradient(145deg, ${NAVY}, ${SLATE} 54%, ${DEEP})` }}>
  <AbsoluteFill style={{ background: "radial-gradient(circle at 16% 16%, rgba(214,154,45,0.34), transparent 30%), radial-gradient(circle at 84% 34%, rgba(0,139,139,0.42), transparent 28%)" }} />
  <AbsoluteFill style={{ backgroundImage: "linear-gradient(90deg, rgba(0,139,139,0.10) 0 1px, transparent 1px 100%), linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 100%)", backgroundSize: "76px 76px", opacity: 0.55 }} />
  {children}
</AbsoluteFill>;

const Crop: React.FC<{ x: number; y: number; w: number; h: number; vb: string; label?: string; children: React.ReactNode }> = ({ x, y, w, h, vb, label, children }) => <g>
  <rect x={x} y={y} width={w} height={h} rx={22} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
  <svg x={x} y={y} width={w} height={h} viewBox={vb} overflow="hidden">{children}</svg>
  {label && <text x={x + w / 2} y={y + h + 26} textAnchor="middle" fontFamily={mono} fontSize={19} letterSpacing={2.5} fill="rgba(255,255,255,0.65)">{label}</text>}
</g>;

const FMOUTHS: FMouth[] = ["closed", "a", "o", "e", "grin", "frown", "m"];
const AMOUTHS: AMouth[] = ["smile", "grin", "o", "wow", "flat", "smug"];

// ---- the character sheet (still) ----
export const CharSheet: React.FC = () => <Bg>
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <text x={60} y={78} fontFamily={mono} fontSize={26} letterSpacing={6} fill={GOLD}>AIOVIX · CHARACTER SHEET · v1</text>
    {/* founder */}
    <text x={60} y={150} fontFamily={sans} fontWeight={800} fontSize={64} fill="#fff">The Founder</text>
    <text x={60} y={190} fontFamily={sans} fontWeight={500} fontSize={26} fill="rgba(255,255,255,0.7)">Deadpan. Over-caffeinated. One automation from giving up.</text>
    <Crop x={50} y={225} w={420} h={560} vb="-250 -260 500 667" label="FULL"><Founder mouth="closed" armL={14} armR={-14} /></Crop>
    <Crop x={500} y={225} w={200} h={210} vb="-200 -250 400 420" label="DEADPAN"><Founder mouth="m" brow={-0.4} /></Crop>
    <Crop x={720} y={225} w={200} h={210} vb="-200 -250 400 420" label="SHOCKED"><Founder mouth="o" brow={1} widen={1} sweat /></Crop>
    <Crop x={500} y={485} w={200} h={210} vb="-200 -250 400 420" label="CRINGE GRIN"><Founder mouth="grin" brow={0.6} sweat /></Crop>
    <Crop x={720} y={485} w={200} h={210} vb="-200 -250 400 420" label="DONE"><Founder mouth="frown" brow={-0.8} blink={0.45} tilt={-4} /></Crop>
    {FMOUTHS.map((m, i) => <Crop key={m} x={500 + i * 62} y={760} w={58} h={52} vb="-60 80 120 70"><Founder mouth={m} /></Crop>)}
    <text x={500} y={850} fontFamily={mono} fontSize={17} letterSpacing={2} fill="rgba(255,255,255,0.55)">MOUTH SHAPES: CLOSED · A · O · E · GRIN · FROWN · M</text>
    {/* antheon */}
    <text x={1010} y={150} fontFamily={sans} fontWeight={800} fontSize={64} fill="#fff">Antheon</text>
    <text x={1010} y={190} fontFamily={sans} fontWeight={500} fontSize={26} fill="rgba(255,255,255,0.7)">AIOVIX's assistant. Eager, literal. Does 10× what you asked.</text>
    <Crop x={1000} y={225} w={420} h={560} vb="-250 -300 500 667" label="FULL"><Antheon mouth="smile" sparkle handL={-6} handR={6} /></Crop>
    <Crop x={1450} y={225} w={200} h={210} vb="-170 -260 340 357" label="OVER-EAGER"><Antheon mouth="grin" sparkle /></Crop>
    <Crop x={1670} y={225} w={200} h={210} vb="-170 -260 340 357" label="WOW"><Antheon mouth="wow" /></Crop>
    <Crop x={1450} y={485} w={200} h={210} vb="-170 -260 340 357" label="SMUG"><Antheon mouth="smug" lid={0.35} /></Crop>
    <Crop x={1670} y={485} w={200} h={210} vb="-170 -260 340 357" label="BLANK"><Antheon mouth="flat" lid={0.2} lookX={-1} /></Crop>
    {AMOUTHS.map((m, i) => <Crop key={m} x={1450 + i * 72} y={760} w={66} h={52} vb="-58 -14 116 62"><Antheon mouth={m} /></Crop>)}
    <text x={1450} y={850} fontFamily={mono} fontSize={17} letterSpacing={2} fill="rgba(255,255,255,0.55)">MOUTH SHAPES: SMILE · GRIN · O · WOW · FLAT · SMUG</text>
    <text x={60} y={1010} fontFamily={mono} fontSize={20} letterSpacing={3} fill="rgba(255,255,255,0.45)">FOUNDER: SWEPT HAIR, RECT. GLASSES, BEARD, GREY SHIRT  ·  ANTHEON: GOLD RING FROM THE AIOVIX MARK</text>
  </svg>
</Bg>;

const Bubble: React.FC<{ x: number; y: number; w: number; text: string; tail: "left" | "right"; k: number; tint?: string }> = ({ x, y, w, text, tail, k, tint = "#fff" }) => <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k} style={{ transformOrigin: "center" }}>
  <rect x={0} y={0} width={w} height={150} rx={40} fill={tint} />
  <path d={tail === "left" ? `M 60 148 L 30 205 L 130 148 Z` : `M ${w - 60} 148 L ${w - 30} 205 L ${w - 130} 148 Z`} fill={tint} />
  <foreignObject x={24} y={14} width={w - 48} height={124}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 38, lineHeight: 1.12, color: DEEP, display: "flex", alignItems: "center", height: "100%", textAlign: "center", justifyContent: "center" }}>{text}</div></foreignObject>
</g>;

const Desk: React.FC = () => <g>
  <rect x={0} y={1300} width={1080} height={220} fill="#2a1d14" /><rect x={0} y={1290} width={1080} height={26} fill="#4a3322" />
  <rect x={700} y={1180} width={260} height={116} rx={8} fill="#cfd6da" /><rect x={716} y={1190} width={228} height={90} rx={4} fill="#0d171e" />
  <circle cx={830} cy={1235} r={14} fill={GOLD} opacity={0.9} />
  <rect x={120} y={1236} width={70} height={56} rx={10} fill="#f7f4ed" /><path d="M 190 1250 q 26 4 0 30" fill="none" stroke="#f7f4ed" strokeWidth={8} />
</g>;

// ---- together (still) ----
export const CharTogether: React.FC = () => <Bg>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <text x={540} y={150} textAnchor="middle" fontFamily={mono} fontSize={26} letterSpacing={6} fill={GOLD}>EP.1 · "REPLY TO THAT CLIENT"</text>
    <Bubble x={60} y={300} w={470} text="Antheon, reply to that client." tail="left" k={1} />
    <Bubble x={500} y={430} w={520} text="Done! I sent 47 follow-ups!" tail="right" k={1} tint="#fff7d8" />
    <Antheon x={780} y={960} s={1.0} mouth="grin" sparkle handL={-10} handR={10} bob={-6} />
    <Founder x={300} y={900} s={1.1} mouth="o" brow={1} widen={1} sweat armL={50} armR={-50} tilt={-3} />
    <Desk />
  </svg>
</Bg>;

// ---- animated test ----
const blinkAt = (t: number, off = 0) => { const p = (t + off) % 3.2; return p < 0.14 ? Math.sin((p / 0.14) * Math.PI) : 0; };
const talk = <T,>(t: number, set: T[], rate = 9) => set[Math.floor(t * rate) % set.length];

export const CharTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const fTalk = t > 0.9 && t < 2.7, aTalk = t > 3.0 && t < 5.0, shock = t > 5.0;
  const fMouth: FMouth = shock ? "o" : fTalk ? talk(t, ["a", "e", "closed", "o", "a", "m"] as FMouth[]) : "closed";
  const aMouth: AMouth = aTalk ? talk(t, ["grin", "o", "grin", "wow", "smile"] as AMouth[], 8) : shock ? "grin" : "smile";
  const hop = aTalk ? Math.abs(Math.sin(t * 9)) * -14 : 0;
  return <Bg>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <text x={540} y={150} textAnchor="middle" fontFamily={mono} fontSize={26} letterSpacing={6} fill={GOLD}>ANIMATION TEST · NO VOICE YET</text>
      <Antheon x={780} y={960} s={1.0} mouth={aMouth} blink={blinkAt(t, 0.6)} bob={Math.sin(t * 2.4) * 12 + hop} tilt={-4 + Math.sin(t * 1.6) * 3} handL={aTalk ? Math.sin(t * 8) * 16 : Math.sin(t * 2) * 6} handR={aTalk ? -Math.sin(t * 8) * 16 : Math.sin(t * 2 + 1) * 6} lookX={fTalk ? -0.8 : 0.4} sparkle={t > 3.2 && Math.floor(t * 4) % 2 === 0} />
      <Founder x={300} y={900} s={1.1} mouth={fMouth} blink={blinkAt(t)} bob={Math.sin(t * 2.1) * 4} brow={shock ? 1 : fTalk ? Math.sin(t * 5) * 0.4 : 0} widen={shock ? P(t, 5.0, 5.2) : 0} sweat={shock} tilt={shock ? -3 : Math.sin(t * 1.3) * 2} armL={shock ? 50 : 20 + (fTalk ? Math.sin(t * 6) * 14 : 0)} armR={shock ? -50 : -20} lookX={aTalk ? 0.9 : 0} />
      <Desk />
      <Bubble x={60} y={300} w={470} text="Antheon, reply to that client." tail="left" k={P(t, 0.9, 1.3)} />
      <Bubble x={500} y={430} w={520} text="Done! I sent 47 follow-ups!" tail="right" k={P(t, 3.0, 3.4)} tint="#fff7d8" />
    </svg>
  </Bg>;
};
