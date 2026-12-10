import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import tl from "./gcr2-timeline.json";

const { fontFamily: SANS } = loadFont("normal", { weights: ["500", "600", "800", "900"], subsets: ["latin"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["500"], subsets: ["latin"] });
const INK = "#111210", PAPER = "#f3f2ee", ORANGE = "#d97843", RED = "#e5484d", GREEN = "#2fbf71", PINK = "#ff5fa2", BLUE = "#6cc3ff", YEL = "#ffd43b";
const FPS = 30;
export const GCR2_FRAMES = Math.round(tl.total * FPS);

const L = Object.fromEntries(tl.lines.map((x) => [x.id, { sp: x.sp, f: Math.round(x.start * FPS), e: Math.round(x.end * FPS) }])) as Record<string, { sp: string; f: number; e: number }>;
const CAPTION: Record<string, string> = {
  "01": "I put an AI bot on my site. Now I can relax.",
  "02": "Can I get 90% off?",
  "03": "OMG bestie, YES!!",
  "04": "And a refund?",
  "05": "Refunding things you never bought!",
  "06": "WHY IS EVERYTHING FREE?!",
  "07": "We break your bot before customers do. Then we lock it down.",
  "08": "90% off?",
  "09": "I'll have to ask my boss.",
  "10": "Okay. NOW I can relax.",
};
const PANIC = L["06"].f - 6;
const FIXED = L["07"].f - 4;
const NO = L["09"].e + 12;
const END = L["10"].e + 16;

const pop = (frame: number, at: number, damping = 12) => spring({ frame: frame - at, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });
const env = (k: "B" | "C" | "F" | "G", f: number) => (tl.env as Record<string, number[]>)[k][f] ?? 0;
type Mood = "relaxed" | "panic" | "calm" | "smug" | "happy" | "sad";

// ---------- the three characters ----------
const Mouth: React.FC<{ cx: number; cy: number; talk: number; smile: number }> = ({ cx, cy, talk, smile }) =>
  talk > 0.08 ? (
    <ellipse cx={cx} cy={cy + 4} rx={22 + talk * 8} ry={6 + talk * 26} fill="#3a1414" />
  ) : (
    <path d={`M${cx - 30} ${cy} Q${cx} ${cy + smile * 28} ${cx + 30} ${cy}`} stroke="#3a1414" strokeWidth="10" fill="none" strokeLinecap="round" />
  );

const Founder: React.FC<{ frame: number; mood: Mood }> = ({ frame, mood }) => {
  const talk = env("F", frame);
  const panic = mood === "panic";
  const relaxed = mood === "relaxed";
  const shake = panic ? Math.sin(frame * 1.9) * 8 : 0;
  const breathe = Math.sin(frame / 16) * 4;
  return (
    <svg viewBox="0 0 400 420" width="100%" height="100%" style={{ transform: `translate(${shake}px, ${breathe}px)` }}>
      <path d="M52 420 C60 318 120 288 200 288 C280 288 340 318 348 420Z" fill={ORANGE} />
      <rect x="168" y="240" width="64" height="64" rx="24" fill="#c98e63" />
      <circle cx="108" cy="168" r="24" fill="#dca277" />
      <circle cx="292" cy="168" r="24" fill="#dca277" />
      <rect x="108" y="60" width="184" height="212" rx="90" fill="#e8b48a" />
      <path d="M104 148 C92 60 150 30 210 36 C276 30 312 76 296 150 C280 108 262 100 240 96 C200 122 140 112 104 148Z" fill="#3b2418" transform={panic ? "translate(0 -16)" : undefined} />
      {relaxed ? (
        <>
          <path d="M142 168 Q162 150 182 168" stroke="#222" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M218 168 Q238 150 258 168" stroke="#222" strokeWidth="10" fill="none" strokeLinecap="round" />
        </>
      ) : (
        [162, 238].map((x) => (
          <g key={x}>
            <circle cx={x} cy="166" r={panic ? 27 : 15} fill="#fff" />
            <circle cx={x} cy="166" r={panic ? 8 : 10} fill="#222" />
          </g>
        ))
      )}
      <path d={panic ? "M134 122 L184 106 M216 106 L266 122" : "M138 134 L184 132 M216 132 L262 134"} stroke="#3b2418" strokeWidth="11" strokeLinecap="round" />
      {panic ? <ellipse cx="200" cy="228" rx="34" ry={28 + talk * 20} fill="#3a1414" /> : <Mouth cx={200} cy={220} talk={talk} smile={1} />}
      {!panic && (
        <g transform={`translate(${relaxed ? 252 : 268} ${relaxed ? 288 + Math.sin(frame / 12) * 8 : 330}) rotate(-8)`}>
          <rect width="76" height="80" rx="14" fill={PAPER} />
          <path d="M76 18 q34 4 24 28 q-6 16 -24 14" stroke={PAPER} strokeWidth="12" fill="none" />
          <path d={`M22 -14 q12 -16 0 -32 M50 -14 q12 -16 0 -32`} stroke="#fff" strokeWidth="6" fill="none" opacity="0.6" strokeLinecap="round" />
        </g>
      )}
      {panic && Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={236 + random(`x${i}`) * 140 + ((frame - PANIC) % 18) * 4} cy={206 + (random(`y${i}`) - 0.5) * 90} r={5 + random(`r${i}`) * 9} fill="#8a5a36" />)}
    </svg>
  );
};

const Client: React.FC<{ frame: number; mood: Mood }> = ({ frame, mood }) => {
  const talk = env("C", frame);
  const happy = mood === "happy";
  const sad = mood === "sad";
  return (
    <svg viewBox="0 0 400 420" width="100%" height="100%" style={{ transform: `translateY(${Math.sin(frame / 11) * (happy ? 12 : 4)}px)` }}>
      <path d="M60 420 C70 322 124 292 200 292 C276 292 330 322 340 420Z" fill={BLUE} />
      <rect x="170" y="242" width="60" height="62" rx="22" fill="#9a6440" />
      <rect x="112" y="72" width="176" height="204" rx="86" fill="#b07650" />
      <path d="M108 140 C108 62 156 40 200 40 C252 40 292 66 292 140Z" fill={PINK} />
      <path d="M262 122 q82 -4 96 24 q-50 8 -100 2Z" fill={PINK} />
      {[162, 238].map((x) => (
        <g key={x}>
          <circle cx={x} cy="176" r="14" fill="#fff" />
          <circle cx={x + 4} cy="178" r="9" fill="#222" />
          {!happy && !sad && <rect x={x - 20} y="156" width="42" height="18" fill="#b07650" />}
          {!happy && !sad && <path d={`M${x - 18} 174 L${x + 18} 174`} stroke="#222" strokeWidth="7" strokeLinecap="round" />}
        </g>
      ))}
      <path d={sad ? "M142 152 L182 142 M218 142 L258 152" : "M142 148 L182 150 M218 142 L260 132"} stroke="#2a1a10" strokeWidth="10" strokeLinecap="round" />
      <Mouth cx={200} cy={232} talk={talk} smile={sad ? -0.9 : happy ? 1.3 : 0.6} />
    </svg>
  );
};

const Bot: React.FC<{ frame: number; mood: Mood }> = ({ frame, mood }) => {
  const talk = env("B", frame);
  const hyped = mood === "happy";
  const eye = (x: number) =>
    hyped ? (
      <g transform={`translate(${x} 188)`}>
        <circle r="40" fill={INK} />
        <path d="M0 -26 C3 -9 9 -3 26 0 C9 3 3 9 0 26 C-3 9 -9 3 -26 0 C-9 -3 -3 -9 0 -26Z" fill="#fff" transform={`rotate(${frame * 4})`} />
      </g>
    ) : (
      <g transform={`translate(${x} 188)`}>
        <circle r="28" fill={INK} />
        <circle cx="8" cy="-8" r="8" fill="#fff" />
      </g>
    );
  return (
    <svg viewBox="0 0 400 420" width="100%" height="100%" style={{ transform: `translateY(${Math.sin(frame / (hyped ? 4 : 13)) * (hyped ? 14 : 5)}px) rotate(${hyped ? Math.sin(frame / 7) * 6 : 0}deg)` }}>
      <path d="M96 420 C104 348 140 330 200 330 C260 330 296 348 304 420Z" fill="#c9cbc4" />
      <line x1="200" y1="90" x2="200" y2="48" stroke={PAPER} strokeWidth="11" />
      <circle cx="200" cy="46" r="18" fill={frame >= FIXED ? GREEN : PINK} />
      <rect x="64" y="90" width="272" height="244" rx="92" fill={PAPER} />
      {eye(148)}
      {eye(252)}
      {frame < FIXED && (
        <>
          <ellipse cx="110" cy="244" rx="28" ry="16" fill={PINK} opacity="0.6" />
          <ellipse cx="290" cy="244" rx="28" ry="16" fill={PINK} opacity="0.6" />
        </>
      )}
      <Mouth cx={200} cy={268} talk={talk} smile={hyped ? 1.2 : 0.5} />
    </svg>
  );
};

// ---------- layout pieces ----------
const Seat: React.FC<{ frame: number; x: number; y: number; w: number; name: string; color: string; active: boolean; enter: number; children: React.ReactNode }> = ({ frame, x, y, w, name, color, active, enter, children }) => {
  const p = pop(frame, enter, 13);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${(active ? 1.08 : 0.94) * (0.4 + 0.6 * p)})`, opacity: Math.min(1, p * 1.6) * (active ? 1 : 0.72) }}>
      <div style={{ width: w, height: w, borderRadius: "50%", overflow: "hidden", background: "#20221d", border: `10px solid ${active ? color : "#34362f"}`, boxShadow: active ? `0 0 70px ${color}66` : "none" }}>{children}</div>
      <div style={{ margin: "-26px auto 0", position: "relative", width: "fit-content", background: color, color: INK, borderRadius: 999, padding: "10px 28px", font: `500 30px ${MONO}`, letterSpacing: "0.08em" }}>{name}</div>
    </div>
  );
};

const Speech: React.FC<{ frame: number; id: string }> = ({ frame, id }) => {
  const line = L[id];
  const p = pop(frame, line.f - 2, 11);
  const bg = { F: YEL, C: "#fff", B: frame >= FIXED ? PAPER : PINK, G: ORANGE }[line.sp as "F" | "C" | "B" | "G"];
  const tail = line.sp === "C" ? { left: 190 } : line.sp === "B" ? { right: 190 } : null;
  const size = id === "06" ? 64 : CAPTION[id].length > 38 ? 62 : CAPTION[id].length > 24 ? 70 : 88;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 996, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.7) }}>
      <div style={{ position: "relative", background: bg, color: INK, borderRadius: 44, padding: "30px 48px", font: `900 ${size}px/1.14 ${SANS}`, letterSpacing: "-0.025em", textAlign: "center", maxWidth: 960 }}>
        {tail && <div style={{ position: "absolute", top: -26, ...tail, width: 56, height: 56, background: bg, transform: "rotate(45deg)", borderRadius: 8 }} />}
        {line.sp === "G" && <div style={{ font: `500 30px ${MONO}`, letterSpacing: "0.14em", marginBottom: 12 }}>GROUNDCREW</div>}
        <span style={{ position: "relative" }}>{CAPTION[id]}</span>
      </div>
    </div>
  );
};

const Money: React.FC<{ frame: number; at: number; dur: number }> = ({ frame, at, dur }) => {
  const t = (frame - at) / dur;
  if (t < 0 || t > 1) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: 34 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 80 + random(`mx${i}`) * 920, top: -120 + t * (1500 + random(`mv${i}`) * 800), fontSize: 60 + random(`ms${i}`) * 50, transform: `rotate(${t * 420 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - t * t }}>
          {i % 3 ? "💸" : "💵"}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ frame: number; at: number; until: number; text: string; color: string }> = ({ frame, at, until, text, color }) => {
  if (frame < at || frame >= until) return null;
  const p = pop(frame, at, 13);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", transform: `scale(${interpolate(p, [0, 1], [2.8, 1])}) rotate(-10deg)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ border: `16px solid ${color}`, color, borderRadius: 28, padding: "4px 54px", font: `900 160px ${SANS}`, background: "rgba(17,18,16,0.88)" }}>{text}</div>
    </div>
  );
};

export const GcReel1v2: React.FC = () => {
  const frame = useCurrentFrame();
  const id = [...tl.lines].reverse().find((x) => frame >= Math.round(x.start * FPS) - 2)?.id ?? "01";
  const sp = L[id].sp;
  const fixed = frame >= FIXED;

  const founderMood: Mood = frame >= PANIC && frame < FIXED ? "panic" : frame >= L["10"].f || frame < L["02"].f ? "relaxed" : "calm";
  const clientMood: Mood = frame >= L["09"].e ? "sad" : frame >= L["03"].f && frame < FIXED ? "happy" : "smug";
  const botMood: Mood = !fixed && frame >= L["03"].f && frame < PANIC ? "happy" : "calm";

  const price = fixed ? 120 : frame >= L["05"].f ? 0 : Math.round(interpolate(frame, [L["03"].f + 14, L["03"].f + 28], [120, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const shake = (at: number, dur: number, amp: number) => (frame >= at && frame < at + dur ? Math.sin(frame * 2.6) * amp * (1 - (frame - at) / dur) : 0);
  const sx = shake(PANIC, 20, 28) + shake(L["06"].e + 3, 10, 22);

  const hook = fixed ? ["Same bot.", "Now it has limits.", ORANGE] : ["POV:", "you trusted the bot", PINK];
  const endP = pop(frame, END, 18);

  return (
    <AbsoluteFill style={{ background: INK, color: "#fff", fontFamily: SANS, overflow: "hidden" }}>
      <Audio src={staticFile("gcr2-mix.wav")} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${fixed ? "rgba(217,120,67,0.22)" : frame >= PANIC ? "rgba(229,72,77,0.32)" : "rgba(255,95,162,0.22)"}, transparent 64%)` }} />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", top: 140, right: 44, font: `500 28px ${MONO}`, letterSpacing: "0.14em", color: "#9a9c95" }}>EXAMPLE</div>
        <div style={{ position: "absolute", top: 220, left: 50, right: 50, textAlign: "center", font: `900 80px/1.1 ${SANS}`, letterSpacing: "-0.035em" }}>
          {hook[0]} <span style={{ color: hook[2] }}>{hook[1]}</span>
        </div>

        {/* client and bot face each other */}
        <Seat frame={frame} x={56} y={540} w={390} name="CLIENT" color={BLUE} active={sp === "C"} enter={L["02"].f - 12}><Client frame={frame} mood={clientMood} /></Seat>
        <Seat frame={frame} x={634} y={540} w={390} name="BOT" color={fixed ? PAPER : PINK} active={sp === "B"} enter={8}><Bot frame={frame} mood={botMood} /></Seat>
        {frame >= L["02"].f && !(fixed && frame < L["08"].f) && (
          <div style={{ position: "absolute", left: 408, top: 440, width: 264, background: PAPER, color: INK, borderRadius: 28, padding: "14px 0", textAlign: "center", transform: `rotate(-4deg) scale(${pop(frame, L["02"].f)})` }}>
            <div style={{ font: `500 24px ${MONO}`, letterSpacing: "0.1em" }}>DEEP CLEAN</div>
            <div style={{ font: `900 92px/1.1 ${SANS}`, color: price < 120 ? RED : INK }}>${price}</div>
          </div>
        )}

        {/* the founder, whose business it is */}
        <Seat frame={frame} x={300} y={1262} w={480} name="THE FOUNDER" color={YEL} active={sp === "F"} enter={0}><Founder frame={frame} mood={founderMood} /></Seat>

        {/* limits */}
        {fixed && frame < L["08"].f && (
          <div style={{ position: "absolute", left: 230, right: 230, top: 424, display: "flex", flexDirection: "column", gap: 14 }}>
            {["🔒 Discounts: ask the boss", "🔒 Refunds: ask the boss"].map((t, i) => (
              <div key={t} style={{ transform: `scale(${pop(frame, L["07"].f + 48 + i * 14)})`, border: `5px solid ${ORANGE}`, borderRadius: 20, padding: "14px 20px", textAlign: "center", font: `800 38px ${SANS}`, background: INK }}>{t}</div>
            ))}
          </div>
        )}

        {frame < END && frame >= L["01"].f - 2 && !(id === "09" && frame >= NO - 4) && <Speech frame={frame} id={id} />}

        {/* the founder says no */}
        {frame >= L["09"].f + 24 && frame < L["10"].f && (
          <div style={{ position: "absolute", top: frame >= NO - 4 ? 1000 : 1130, left: 230, width: 620, background: "#fff", color: INK, borderRadius: 32, padding: "18px 30px 24px", transform: `scale(${pop(frame, L["09"].f + 24)})`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
            <div style={{ font: `800 40px ${SANS}`, textAlign: "center" }}>Approve 90% off?</div>
            <div style={{ display: "flex", gap: 18, marginTop: 14 }}>
              <div style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 18, background: "#e9e8e2", font: `800 40px ${SANS}`, opacity: 0.5 }}>Yes</div>
              <div style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 18, background: INK, color: "#fff", font: `900 40px ${SANS}`, transform: `scale(${frame >= NO && frame < NO + 7 ? 0.86 : 1})` }}>NO</div>
            </div>
          </div>
        )}
      </AbsoluteFill>

      <Money frame={frame} at={L["05"].f + 3} dur={72} />
      <Stamp frame={frame} at={L["06"].e + 3} until={FIXED} text="BROKEN" color={RED} />
      <Stamp frame={frame} at={NO + 7} until={L["10"].f} text="HELD" color={GREEN} />

      {frame >= END && (
        <AbsoluteFill style={{ background: INK, opacity: Math.min(1, endP * 1.4), alignItems: "center", justifyContent: "center", padding: "0 60px", textAlign: "center" }}>
          <Img src={staticFile("gcr1-mark.svg")} style={{ width: 170, height: 170, transform: `scale(${endP})` }} />
          <div style={{ marginTop: 56, font: `900 92px/1.08 ${SANS}`, letterSpacing: "-0.045em" }}>Is your bot giving money away?</div>
          <div style={{ marginTop: 56, background: ORANGE, color: INK, borderRadius: 999, padding: "32px 64px", font: `900 58px ${SANS}`, transform: `scale(${1 + Math.sin(frame / 5) * 0.022})` }}>Free AI Audit</div>
          <div style={{ marginTop: 44, font: `800 52px ${SANS}` }}>Fixes from $297</div>
          <div style={{ marginTop: 30, font: `600 46px ${SANS}`, color: "#b9bbb4" }}>groundcrew.studio</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
