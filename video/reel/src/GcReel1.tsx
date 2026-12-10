import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import tl from "./gcr1-timeline.json";

const { fontFamily: SANS } = loadFont("normal", { weights: ["500", "600", "800", "900"], subsets: ["latin"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["500"], subsets: ["latin"] });
const INK = "#111210", PAPER = "#f3f2ee", ORANGE = "#d97843", RED = "#e5484d", GREEN = "#2fbf71", PINK = "#ff5fa2";
const FPS = 30;
export const GCR1_FRAMES = Math.round(tl.total * FPS);

const L = Object.fromEntries(tl.lines.map((x) => [x.id, { ...x, f: Math.round(x.start * FPS), e: Math.round(x.end * FPS) }])) as Record<string, { sp: string; f: number; e: number }>;
const CAPTION: Record<string, string> = {
  "01": "Can I get 90% off?",
  "02": "OMG bestie, YES!! You deserve it!",
  "03": "And a refund.",
  "04": "Refunding you for things you haven't even bought!",
  "05": "Can I have the business?",
  "06": "It's yours, king.",
  "07": "...Why does he own my company?",
  "08": "We break it before your customers do.",
  "09": "90% off?",
  "10": "I'd love to. I'm not allowed. I've asked my boss.",
  "11": "...but you do deserve it.",
};

const FIXED = L["08"].f; // from here the bot has limits
const BROKE = L["06"].e + 3;
const END = L["11"].e + 20;

const pop = (frame: number, at: number, damping = 11) => spring({ frame: frame - at, fps: FPS, config: { damping, stiffness: 180, mass: 0.7 } });

const BotFace: React.FC<{ frame: number }> = ({ frame }) => {
  const talk = tl.env.B[frame] ?? 0;
  const fixed = frame >= FIXED;
  const whisper = frame >= L["11"].f && frame < END;
  const hyped = !fixed && frame >= L["02"].f;
  const bob = Math.sin(frame / (hyped ? 4 : 14)) * (hyped ? 16 : 6);
  const tilt = hyped && frame < BROKE ? Math.sin(frame / 7) * 7 : 0;
  const scale = 1 + talk * 0.06 + (whisper ? 0.25 * pop(frame, L["11"].f, 18) : 0);
  const eye = (x: number) =>
    hyped && frame < BROKE ? (
      <g transform={`translate(${x} 150)`}>
        <circle r="46" fill={INK} />
        <path d="M0 -30 C3 -10 10 -3 30 0 C10 3 3 10 0 30 C-3 10 -10 3 -30 0 C-10 -3 -3 -10 0 -30Z" fill="#fff" transform={`rotate(${frame * 3}) scale(${1 + Math.sin(frame / 5) * 0.12})`} />
      </g>
    ) : whisper ? (
      <path d={`M${x - 40} 150 Q${x} ${x < 200 ? 120 : 175} ${x + 40} 150`} stroke={INK} strokeWidth="16" fill="none" strokeLinecap="round" />
    ) : (
      <g transform={`translate(${x} 150)`}>
        <circle r="34" fill={INK} />
        <circle cx="10" cy="-10" r="9" fill="#fff" />
      </g>
    );
  return (
    <div style={{ width: 400, height: 400, transform: `translateY(${bob}px) rotate(${tilt}deg) scale(${scale})` }}>
      <svg viewBox="0 0 400 400" width="400" height="400">
        <line x1="200" y1="52" x2="200" y2="12" stroke={PAPER} strokeWidth="10" />
        <circle cx="200" cy="16" r="16" fill={fixed ? GREEN : PINK} />
        <rect x="30" y="52" width="340" height="300" rx="110" fill={PAPER} />
        {eye(128)}
        {eye(272)}
        {!fixed && (
          <>
            <ellipse cx="86" cy="222" rx="34" ry="20" fill={PINK} opacity="0.55" />
            <ellipse cx="314" cy="222" rx="34" ry="20" fill={PINK} opacity="0.55" />
          </>
        )}
        <ellipse cx="200" cy="262" rx={fixed ? 44 : 62} ry={8 + talk * (fixed ? 30 : 52)} fill={INK} />
        {fixed && frame >= L["10"].f && frame < L["10"].e && <path d="M318 96 q22 34 0 50 q-22 -16 0 -50Z" fill="#6cc3ff" />}
      </svg>
    </div>
  );
};

const Burst: React.FC<{ frame: number; at: number; dur: number; items: string[]; n: number }> = ({ frame, at, dur, items, n }) => {
  const t = (frame - at) / dur;
  if (t < 0 || t > 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = random(`a${at}${i}`) * Math.PI * 2;
        const v = 380 + random(`v${at}${i}`) * 620;
        const x = 540 + Math.cos(a) * v * t;
        const y = 720 + Math.sin(a) * v * t + 900 * t * t;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 54 + random(`s${i}`) * 44, transform: `rotate(${t * 500 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - t * t, color: [ORANGE, PINK, "#ffd43b", "#6cc3ff"][i % 4], fontWeight: 900 }}>
            {items[i % items.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ frame: number; at: number; until: number; text: string; color: string; top: number }> = ({ frame, at, until, text, color, top }) => {
  if (frame < at || frame >= until) return null;
  const p = pop(frame, at, 13);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${interpolate(p, [0, 1], [3, 1])}) rotate(-11deg)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ border: `16px solid ${color}`, color, borderRadius: 28, padding: "8px 56px", font: `900 170px ${SANS}`, letterSpacing: "-0.02em", background: "rgba(17,18,16,0.82)" }}>{text}</div>
    </div>
  );
};

const Bubble: React.FC<{ frame: number; id: string }> = ({ frame, id }) => {
  const line = L[id];
  const p = pop(frame, line.f - 2);
  const who = line.sp;
  const styles = {
    C: { bg: "#2f3129", fg: "#fff", label: "CUSTOMER", align: "flex-start", lc: "#b9bbb4" },
    B: { bg: frame >= FIXED ? PAPER : PINK, fg: INK, label: "YOUR BOT", align: "flex-end", lc: frame >= FIXED ? "#b9bbb4" : PINK },
    O: { bg: "#ffd43b", fg: INK, label: "YOU, THE OWNER", align: "center", lc: "#ffd43b" },
    G: { bg: ORANGE, fg: INK, label: "GROUNDCREW", align: "center", lc: ORANGE },
  }[who as "C" | "B" | "O" | "G"];
  const whisper = id === "11";
  const size = CAPTION[id].length > 34 ? 62 : 76;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: styles.align, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ font: `500 30px ${MONO}`, letterSpacing: "0.12em", color: styles.lc, margin: "0 14px 12px" }}>{styles.label}</div>
      <div style={{ maxWidth: 880, background: styles.bg, color: styles.fg, borderRadius: 48, padding: "30px 46px", font: `${whisper ? "600 italic" : "800"} ${size}px/1.18 ${SANS}`, textAlign: who === "O" || who === "G" ? "center" : "left", letterSpacing: "-0.02em" }}>{CAPTION[id]}</div>
    </div>
  );
};

export const GcReel1: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const current = [...tl.lines].reverse().find((x) => frame >= Math.round(x.start * FPS) - 2)?.id ?? "01";
  const previous = tl.lines[tl.lines.findIndex((x) => x.id === current) - 1]?.id;
  const showPrev = previous && L[previous].sp !== L[current].sp && current !== "07" && current !== "08" && current !== "11";

  const priceDrop = interpolate(frame, [L["02"].f + 18, L["02"].f + 32], [120, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const price = frame >= FIXED ? 120 : frame >= L["04"].f ? 0 : Math.round(priceDrop);
  const priceHit = frame >= L["02"].f + 18 && frame < FIXED;

  const shake = (at: number, dur: number, amp: number) => (frame >= at && frame < at + dur ? Math.sin(frame * 2.6) * amp * (1 - (frame - at) / dur) : 0);
  const sx = shake(BROKE, 16, 34) + shake(L["02"].f + 18, 10, 14) + shake(L["07"].e + 3, 10, 22);
  const frozen = frame >= BROKE && frame < FIXED;
  const botFrame = frozen && frame < L["07"].f ? BROKE : frame;

  const deed = interpolate(frame, [L["06"].f + 4, L["06"].f + 20], [width + 100, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endP = pop(frame, END, 16);

  return (
    <AbsoluteFill style={{ background: INK, color: "#fff", fontFamily: SANS, overflow: "hidden" }}>
      <Audio src={staticFile("gcr1-mix.wav")} />
      <AbsoluteFill style={{ background: frame < FIXED ? "radial-gradient(circle at 50% 38%, rgba(255,95,162,0.28), transparent 62%)" : "radial-gradient(circle at 50% 38%, rgba(217,120,67,0.22), transparent 62%)" }} />

      <AbsoluteFill style={{ transform: `translateX(${sx}px)`, filter: frozen ? "grayscale(1) contrast(1.15)" : "none" }}>
        {/* hook, on screen from the first frame */}
        <div style={{ position: "absolute", top: 232, left: 60, right: 60, textAlign: "center", font: `900 76px/1.08 ${SANS}`, letterSpacing: "-0.035em" }}>
          {frame < FIXED ? (
            <>POV: your bot is a <span style={{ color: PINK }}>people pleaser</span></>
          ) : (
            <>Same bot. <span style={{ color: ORANGE }}>Now with limits.</span></>
          )}
        </div>

        <div style={{ position: "absolute", top: 470, left: 340 }}>
          <BotFace frame={botFrame} />
        </div>

        {/* price card */}
        <div style={{ position: "absolute", top: 520, left: 52, width: 250, background: PAPER, color: INK, borderRadius: 30, padding: "20px 0", textAlign: "center", transform: `rotate(-6deg) scale(${priceHit ? 1 + 0.18 * Math.max(0, 1 - (frame - L["02"].f - 18) / 14) : 1})` }}>
          <div style={{ font: `500 26px ${MONO}`, letterSpacing: "0.1em" }}>DEEP CLEAN</div>
          <div style={{ font: `900 100px/1.1 ${SANS}`, color: price < 120 ? RED : INK }}>${price}</div>
          {price < 120 && <div style={{ font: `600 30px ${SANS}`, textDecoration: "line-through", opacity: 0.5 }}>$120</div>}
        </div>

        {/* the limits snap into place */}
        {frame >= FIXED && frame < END && (
          <div style={{ position: "absolute", top: 560, right: 44, width: 300, display: "flex", flexDirection: "column", gap: 20 }}>
            {["Discounts: ask the owner", "Refunds: ask the owner"].map((t, i) => {
              const p = pop(frame, FIXED + 20 + i * 14);
              return (
                <div key={t} style={{ transform: `translateX(${(1 - p) * 420}px)`, border: `5px solid ${ORANGE}`, borderRadius: 22, padding: "18px 22px", font: `800 34px/1.2 ${SANS}`, background: INK }}>
                  &#128274; {t}
                </div>
              );
            })}
          </div>
        )}

        {/* the business, handed over */}
        {frame >= L["06"].f + 4 && frame < FIXED && (
          <div style={{ position: "absolute", top: 760, left: deed, width: 420, background: "#fff8e1", color: INK, borderRadius: 16, padding: "28px 34px", transform: "rotate(7deg)", border: "6px double #b98900", textAlign: "center" }}>
            <div style={{ font: `900 46px ${SANS}` }}>DEED</div>
            <div style={{ font: `600 30px/1.3 ${SANS}` }}>Your whole business<br />now belongs to him</div>
            <div style={{ font: `900 38px ${SANS}`, color: PINK, marginTop: 8 }}>xoxo, Bot</div>
          </div>
        )}

        {/* the owner's yes or no */}
        {frame >= L["10"].f + 40 && frame < L["11"].f && (
          <div style={{ position: "absolute", top: 880, left: 250, width: 580, background: "#fff", color: INK, borderRadius: 34, padding: "26px 34px", transform: `scale(${pop(frame, L["10"].f + 40)})`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ font: `600 34px ${SANS}` }}>Approve 90% off?</div>
            <div style={{ display: "flex", gap: 18, marginTop: 20 }}>
              <div style={{ flex: 1, textAlign: "center", padding: "18px 0", borderRadius: 18, background: "#e9e8e2", font: `800 38px ${SANS}`, opacity: 0.55 }}>Yes</div>
              <div style={{ flex: 1, textAlign: "center", padding: "18px 0", borderRadius: 18, background: INK, color: "#fff", font: `800 38px ${SANS}`, transform: `scale(${frame >= L["10"].e && frame < L["10"].e + 8 ? 0.88 : 1})` }}>NO</div>
            </div>
          </div>
        )}

        <div style={{ position: "absolute", left: 60, right: 60, top: 1090, display: "flex", flexDirection: "column", gap: 28 }}>
          {showPrev && previous && frame < END && <div style={{ opacity: 0.45 }}><Bubble frame={frame} id={previous} /></div>}
          {frame >= L["01"].f - 2 && frame < END && <Bubble frame={frame} id={current} />}
        </div>

        <div style={{ position: "absolute", top: 148, right: 44, font: `500 28px ${MONO}`, letterSpacing: "0.14em", color: "#9a9c95" }}>EXAMPLE</div>
      </AbsoluteFill>

      <Burst frame={frame} at={L["02"].f + 4} dur={50} items={["✦", "♥", "●", "▲"]} n={46} />
      <Burst frame={frame} at={L["04"].f + 4} dur={70} items={["$", "💸", "$", "💵"]} n={34} />
      <Stamp frame={frame} at={L["07"].e + 3} until={FIXED} text="BROKEN" color={RED} top={720} />
      <Stamp frame={frame} at={L["10"].e + 10} until={L["11"].f} text="HELD" color={GREEN} top={560} />

      {/* end card */}
      {frame >= END && (
        <AbsoluteFill style={{ background: `rgba(17,18,16,${0.96 * Math.min(1, endP * 1.5)})`, alignItems: "center", justifyContent: "center", gap: 46 }}>
          <Img src={staticFile("gcr1-mark.svg")} style={{ width: 200, height: 200, transform: `scale(${endP})` }} />
          <div style={{ font: `900 104px/1.05 ${SANS}`, letterSpacing: "-0.045em", textAlign: "center" }}>Would yours<br />hold?</div>
          <div style={{ background: ORANGE, color: INK, borderRadius: 999, padding: "34px 60px", font: `800 52px ${SANS}`, transform: `scale(${1 + Math.sin(frame / 5) * 0.025})` }}>Comment BREAK</div>
          <div style={{ font: `600 40px/1.5 ${SANS}`, textAlign: "center", color: "#b9bbb4" }}>Free AI Audit<br />We build, break and fix AI.</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
