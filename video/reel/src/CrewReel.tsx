import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// "I built 5 AI crews to run my day" - crew cards first, the dashboard only as a whole screen near the end.
// Groundcrew slate + orange.
const DISPLAY = loadArchivo("normal", { weights: ["700", "800", "900"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const SANS = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;
const BG = "#080b0f", FG = "#e6ebf0", ICE = "#c3ccd6", ORANGE = "#d97843", MUTED = "#7d8996", GREEN = "#4fb58e";
const FPS = 30;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Crew = { name: string; color: string; line: string; short: string; tasks: string[] };
const CREWS: Crew[] = [
  { name: "Business Development", color: "#c3ccd6", short: "projects, clients, outreach", line: "Finds projects and clients everywhere.",
    tasks: ["Finds leads on LinkedIn, X, job sites", "Scores and shortlists them", "Sends outreach and proposals", "Follows up until they reply"] },
  { name: "Freelance", color: "#4fb58e", short: "every freelance platform", line: "Works every platform I'm on.",
    tasks: ["Checks Upwork, Fiverr, Contra, Arc.dev", "Screens new jobs", "Drafts proposals for my OK", "Logs replies and interviews"] },
  { name: "E-commerce", color: "#6fc7c0", short: "Shopify + eBay stores", line: "Runs my Shopify and eBay stores.",
    tasks: ["Lists new products on Shopify", "Syncs eBay prices and stock", "Tracks orders and shipping", "Answers customer messages"] },
  { name: "Content", color: "#a98bd8", short: "reels and posts", line: "Turns ideas into posted reels.",
    tasks: ["Writes the script", "Voices and renders the reel", "Posts it", "Tracks views and replies"] },
  { name: "Trading", color: "#d97843", short: "disciplined trading", line: "Keeps my trading disciplined.",
    tasks: ["Morning chart analysis", "Checks each trade against my rules", "Journals every trade", "Stops at the daily loss limit"] },
];

type Variant = "personal" | "groundcrew";
type Copy = {
  crews: Crew[]; liveTag: string; hook: [string, number, string][]; crewTag: string;
  dashA: [string, string]; dashB: [string, string]; termQ: string; termA: string; termPath: string;
  endTop: string; endA: string; endB: string; endAsk: string; endPill: string; endFoot: string; coverPill: string;
};
const GC_CREWS: Crew[] = [
  { ...CREWS[0], line: "Finds projects and clients, everywhere.", tasks: CREWS[0].tasks },
  { ...CREWS[1], line: "Works every freelance platform.", tasks: ["Checks Upwork, Fiverr, Contra, Arc.dev", "Screens new jobs", "Drafts proposals for approval", "Logs replies and interviews"] },
  { ...CREWS[2], line: "Runs Shopify and eBay stores.", tasks: CREWS[2].tasks },
  { ...CREWS[3], line: "Turns ideas into posted reels.", tasks: CREWS[3].tasks },
  { ...CREWS[4], line: "Keeps trading disciplined.", tasks: ["Morning chart analysis", "Checks each trade against the rules", "Journals every trade", "Stops at the daily loss limit"] },
];
const COPY: Record<Variant, Copy> = {
  personal: {
    crews: CREWS, liveTag: "LIVE · AI CREWS", hook: [["STOP HIRING.", 118, FG], ["START AUTOMATING.", 82, ORANGE], ["(DM ME BEFORE YOUR COMPETITOR DOES)", 40, ICE]], crewTag: "AI CREW",
    dashA: ["One dashboard", "for all of it."], dashB: ["Every task, every day.", "Logged."],
    termQ: "This reel too?", termA: "Made by a crew.", termPath: "content crew / agentic-status",
    endTop: "5 CREWS · ONLINE", endA: "Open source", endB: "soon.", endAsk: "Want your own AI crew?", endPill: "DM ME", endFoot: "", coverPill: "OPEN SOURCE SOON",
  },
  groundcrew: {
    crews: GC_CREWS, liveTag: "GROUNDCREW · LIVE", hook: [["ONE OPERATOR.", 100, FG], ["5 AI CREWS.", 136, ORANGE], ["ZERO BUSYWORK.", 96, FG]], crewTag: "CREW",
    dashA: ["Every crew.", "One console."], dashB: ["Every task.", "Logged daily."],
    termQ: "This reel?", termA: "Made by a crew.", termPath: "content crew / agentic-status",
    endTop: "GROUNDCREW · AI CREWS", endA: "AI that gets", endB: "the work done.", endAsk: "Want a crew for your business?", endPill: "GROUNDCREW.STUDIO", endFoot: "crew console · open source soon", coverPill: "GROUNDCREW.STUDIO",
  },
};
const CopyCtx = createContext<Copy>(COPY.personal);
const useCopy = () => useContext(CopyCtx);

// Timeline (seconds)
type Timing = { T_HOOK: number; T_CREWS: number; CREW_DUR: number; T_DASH: number; TAB_DUR: number; T_DASH2: number; T_TERM: number; T_END: number; TOTAL: number; TICK0: number; STEP: number };
const makeTiming = (hook: number, crew: number, tab: number, term: number, end: number, tick0: number, step: number): Timing => {
  const T_DASH = hook + crew * 5, T_TERM = T_DASH + tab * 6, T_END = T_TERM + term;
  return { T_HOOK: 0, T_CREWS: hook, CREW_DUR: crew, T_DASH, TAB_DUR: tab, T_DASH2: T_DASH + tab * 3, T_TERM, T_END, TOTAL: T_END + end, TICK0: tick0, STEP: step };
};
// Groundcrew: the voiced cut. Personal: on the beat of "Montagem Ahora" (second drop at 1:00.42, 90.6 BPM, beat 0.6621 s; bass drops on the first crew card).
const BEAT = 0.6621;
const TIMING = {
  groundcrew: makeTiming(2.8, 2.9, 1.4, 2.8, 4, 18, 11),
  personal: makeTiming(BEAT * 4, BEAT * 4, BEAT * 2, BEAT * 4, BEAT * 8, BEAT * 30, BEAT * 15),
};
const TimingCtx = createContext<Timing>(TIMING.groundcrew);
const useT = () => useContext(TimingCtx);
export const crewReelFrames = (v: "personal" | "groundcrew") => s(TIMING[v].TOTAL);
const TABS: [string, string][] = [["Overview", "d-overview"], ["Calendar", "d-calendar"], ["Daily logs", "d-logs"], ["Tasks", "d-tasks"], ["Analytics", "d-analytics"], ["Crews", "d-crews"]];
export const CREWREEL_FRAMES = s(TIMING.groundcrew.TOTAL);

const Grid: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(rgba(195,204,214,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(195,204,214,.07) 1px, transparent 1px)`,
        backgroundSize: "54px 54px", backgroundPosition: `0 ${(f * 0.6) % 54}px`,
      }} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 700px at 85% 8%, rgba(217,120,67,.20), transparent 60%), radial-gradient(800px 700px at 10% 100%, rgba(195,204,214,.07), transparent 60%)" }} />
    </AbsoluteFill>
  );
};

const Pulse: React.FC<{ color?: string; size?: number }> = ({ color = GREEN, size = 16 }) => {
  const f = useCurrentFrame();
  const p = (f % 45) / 45;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: size, background: color }} />
      <div style={{ position: "absolute", inset: -p * size, borderRadius: 60, border: `3px solid ${color}`, opacity: 1 - p }} />
    </div>
  );
};

const LiveTag: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 30, letterSpacing: 5, color: ICE }}>
    <Pulse size={18} />{label}
  </div>
);

const Corners: React.FC<{ r?: number; color?: string }> = ({ r = 30, color = ORANGE }) => (
  <>
    {[[0, 0], [1, 1]].map(([right, bottom]) => (
      <div key={right} style={{
        position: "absolute", width: 56, height: 56, [right ? "right" : "left"]: -6, [bottom ? "bottom" : "top"]: -6,
        borderColor: color, borderStyle: "solid", borderWidth: 0,
        [bottom ? "borderBottomWidth" : "borderTopWidth"]: 5, [right ? "borderRightWidth" : "borderLeftWidth"]: 5,
        [`border${bottom ? "Bottom" : "Top"}${right ? "Right" : "Left"}Radius`]: r,
        filter: `drop-shadow(0 0 10px ${color})`,
      } as React.CSSProperties} />
    ))}
  </>
);

const Glitch: React.FC<{ local: number }> = ({ local }) => {
  if (local > 5) return null;
  const k = 1 - local / 5;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const y = random(`gy${local}-${i}`) * 1920, h = 4 + random(`gh${local}-${i}`) * 36;
        const x = (random(`gx${local}-${i}`) - 0.5) * 120 * k;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 1080, height: h, background: i % 2 ? ORANGE : ICE, opacity: 0.4 * k, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- Hook: the claim + the five crews coming online ---------- */
const SMALL: React.CSSProperties = { fontFamily: MONO, fontWeight: 500, letterSpacing: 1, lineHeight: 1.3, marginTop: 18 };
const Hook: React.FC<{ local: number }> = ({ local }) => {
  const C = useCopy();
  const lines = C.hook;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 236 }}>
        <LiveTag label={C.liveTag} />
        <div style={{ marginTop: 18 }}>
          {lines.map(([w, size, color], i) => {
            const p = spring({ frame: local - i * 5, fps: FPS, config: { damping: 11, stiffness: 200 } });
            return <div key={w} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, color, opacity: p,
              transform: `translateY(${(1 - p) * 60}px)`, textShadow: color === ORANGE ? "0 0 46px rgba(217,120,67,.5)" : "none", ...(size < 60 ? { ...SMALL, fontSize: 34 } : {}) }}>{w}</div>;
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "grid", gap: 16 }}>
        {C.crews.map((c, i) => {
          const p = spring({ frame: local - 16 - i * 5, fps: FPS, config: { damping: 14, stiffness: 170 } });
          return (
            <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 24, padding: "24px 28px", borderRadius: 22,
              background: "rgba(20,26,33,.92)", border: "2px solid rgba(195,204,214,.14)", opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
              <div style={{ width: 8, alignSelf: "stretch", borderRadius: 4, background: c.color, boxShadow: `0 0 14px ${c.color}` }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: FG, textTransform: "uppercase", letterSpacing: -1 }}>{c.name}</div>
                <div style={{ fontFamily: MONO, fontSize: 27, color: MUTED, marginTop: 4 }}>{c.short}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: GREEN }}>
                <Pulse size={14} />ONLINE
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- One crew: what it is and what it does ---------- */
const CrewCard: React.FC<{ crew: Crew; i: number; local: number; dur: number }> = ({ crew, i, local, dur }) => {
  const C = useCopy();
  const head = spring({ frame: local, fps: FPS, config: { damping: 14, stiffness: 160 } });
  const line = spring({ frame: local - 8, fps: FPS, config: { damping: 14 } });
  const card = spring({ frame: local - 4, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const exit = interpolate(local, [dur - 6, dur], [0, 1], clamp);
  const { TICK0, STEP } = useT();
  const done = crew.tasks.filter((_, k) => local >= TICK0 + k * STEP + 6).length;
  const nameSize = Math.min(124, Math.floor(960 / (crew.name.length * 0.7)));
  return (
    <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateX(${-exit * 80}px)` }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 250 }}>
        <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: ORANGE, opacity: head }}>◆ {C.crewTag} 0{i + 1} / 05</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: nameSize, lineHeight: 1, letterSpacing: -3, color: FG, textTransform: "uppercase", marginTop: 14,
          opacity: head, transform: `translateY(${(1 - head) * 50}px)` }}>{crew.name}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, lineHeight: 1.12, color: ORANGE, marginTop: 18, maxWidth: 940,
          opacity: line, transform: `translateY(${(1 - line) * 24}px)`, textShadow: "0 0 30px rgba(217,120,67,.35)" }}>{crew.line}</div>
      </div>

      <div style={{ position: "absolute", left: 60, right: 60, top: 660, opacity: card, transform: `translateY(${(1 - card) * 90}px) scale(${interpolate(card, [0, 1], [0.94, 1])})` }}>
        <div style={{ position: "relative", borderRadius: 30, background: "rgba(14,20,26,.95)", border: "2px solid rgba(195,204,214,.18)",
          boxShadow: `0 40px 120px rgba(0,0,0,.55), 0 0 70px ${crew.color}33`, overflow: "hidden" }}>
          <div style={{ height: 6, background: crew.color, boxShadow: `0 0 20px ${crew.color}` }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "28px 36px 20px" }}>
            <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 5, color: MUTED }}>DAILY TASKS</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: GREEN }}><Pulse size={14} />ACTIVE</div>
          </div>
          {crew.tasks.map((t, k) => {
            const at = TICK0 + k * STEP;
            const row = spring({ frame: local - (6 + k * 4), fps: FPS, config: { damping: 14 } });
            const tick = spring({ frame: local - at, fps: FPS, config: { damping: 10, stiffness: 220 } });
            return (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 26, padding: "30px 36px", borderTop: "1px solid rgba(195,204,214,.08)",
                opacity: row, transform: `translateX(${(1 - row) * 40}px)` }}>
                <div style={{ width: 48, height: 48, borderRadius: 24, flex: "none", border: `3px solid ${tick > 0.5 ? GREEN : "rgba(195,204,214,.3)"}`,
                  background: `rgba(79,181,142,${0.18 * tick})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" style={{ transform: `scale(${tick})` }}>
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={GREEN} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 43, lineHeight: 1.2, color: tick > 0.5 ? FG : ICE }}>{t}</div>
              </div>
            );
          })}
          <div style={{ padding: "22px 36px 30px", borderTop: "1px solid rgba(195,204,214,.08)" }}>
            <div style={{ height: 12, borderRadius: 8, background: "#1a222b", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${interpolate(local, [TICK0, TICK0 + STEP * 3 + 8], [0, 100], clamp)}%`, background: crew.color, boxShadow: `0 0 14px ${crew.color}` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: MUTED }}>
              <span>agentic-status/tasks.md</span><span style={{ color: done === 4 ? GREEN : ICE }}>{done}/4 DONE</span>
            </div>
          </div>
          <Corners />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- The dashboard: whole screen, no zoom ---------- */
const Dashboard: React.FC<{ local: number }> = ({ local }) => {
  const { T_DASH, T_DASH2, TAB_DUR } = useT();
  const second = local >= s(T_DASH2 - T_DASH);
  const l2 = local - s(T_DASH2 - T_DASH);
  const enter = spring({ frame: local, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const tab = Math.min(TABS.length - 1, Math.floor(local / (TAB_DUR * FPS)));
  const tLocal = local - tab * TAB_DUR * FPS;
  const fadeIn = tab === 0 ? 1 : interpolate(tLocal, [0, 6], [0, 1], clamp);
  const C = useCopy();
  const [q, a] = second ? C.dashB : C.dashA;
  const tIn = spring({ frame: second ? l2 : local, fps: FPS, config: { damping: 12, stiffness: 170 } });
  const W = 988, H = Math.round((W * 1800) / 2880);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 92, lineHeight: 0.98, letterSpacing: -2, color: FG, textTransform: "uppercase", opacity: tIn, transform: `translateY(${(1 - tIn) * 30}px)` }}>{q}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 120, lineHeight: 1.02, letterSpacing: -3, color: ORANGE, textTransform: "uppercase", marginTop: 6,
          opacity: tIn, textShadow: "0 0 40px rgba(217,120,67,.45)" }}>{a}</div>
      </div>
      <div style={{ position: "absolute", left: 46, top: 800, width: W, perspective: 1800 }}>
        <div style={{ position: "relative", borderRadius: 22, border: "2px solid rgba(195,204,214,.22)", background: "#0e141a",
          boxShadow: "0 40px 120px rgba(0,0,0,.6), 0 0 80px rgba(217,120,67,.22)",
          transform: `rotateX(${interpolate(enter, [0, 1], [16, 0])}deg) translateY(${Math.sin(local / 18) * 5}px)`, transformOrigin: "50% 0%", opacity: enter }}>
          <div style={{ display: "flex", gap: 10, padding: "14px 18px", borderBottom: "1px solid rgba(195,204,214,.12)" }}>
            {["#e5655b", "#e3b04b", GREEN].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
            <div style={{ marginLeft: 12, fontFamily: MONO, fontSize: 20, color: MUTED, letterSpacing: 2 }}>127.0.0.1:4747 · agentic status</div>
          </div>
          <div style={{ position: "relative", width: W - 4, height: H, overflow: "hidden", borderRadius: "0 0 20px 20px" }}>
            {tab > 0 && <Img src={staticFile(`crew-reel/${TABS[tab - 1][1]}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
            <Img src={staticFile(`crew-reel/${TABS[tab][1]}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: fadeIn,
              transform: `translateX(${(1 - fadeIn) * 30}px)` }} />
          </div>
          <Corners r={22} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 34, justifyContent: "center" }}>
          {TABS.map(([c], i) => {
            const p = spring({ frame: local - 14 - i * 4, fps: FPS, config: { damping: 14 } });
            const on = i === tab;
            return <div key={c} style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 2, padding: "12px 22px", borderRadius: 40, opacity: p,
              border: `2px solid ${on ? ORANGE : "rgba(195,204,214,.2)"}`, color: on ? FG : ICE, background: on ? "rgba(217,120,67,.15)" : "transparent" }}>{c}</div>;
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: 26, fontFamily: MONO, fontSize: 26, color: MUTED, opacity: spring({ frame: local - 34, fps: FPS }) }}>
          plain markdown files · no database
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Terminal: React.FC<{ local: number }> = ({ local }) => {
  const C = useCopy();
  const cmd = `log.py 1 x "Reel made by the crew."`;
  const typed = Math.floor(interpolate(local, [10, 40], [0, cmd.length], clamp));
  const ok = spring({ frame: local - 46, fps: FPS, config: { damping: 12 } });
  const enter = spring({ frame: local, fps: FPS, config: { damping: 16 } });
  const head = spring({ frame: local - 50, fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 92, lineHeight: 0.98, letterSpacing: -2, color: FG, textTransform: "uppercase", opacity: enter }}>{C.termQ}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 100, lineHeight: 1.02, letterSpacing: -3, color: ORANGE, textTransform: "uppercase", marginTop: 8, whiteSpace: "nowrap",
          transform: `scale(${interpolate(head, [0, 1], [1.1, 1])})`, transformOrigin: "0 50%", opacity: interpolate(head, [0, 0.3], [0, 1], clamp), textShadow: "0 0 40px rgba(217,120,67,.45)" }}>{C.termA}</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, borderRadius: 26, border: "2px solid rgba(195,204,214,.22)", background: "rgba(14,20,26,.95)",
        boxShadow: "0 0 70px rgba(217,120,67,.2)", transform: `translateY(${(1 - enter) * 80}px)`, opacity: enter, overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 12, padding: "20px 26px", borderBottom: "1px solid rgba(195,204,214,.12)", alignItems: "center" }}>
          {["#e5655b", "#e3b04b", GREEN].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
          <div style={{ marginLeft: 14, fontFamily: MONO, fontSize: 24, color: MUTED, letterSpacing: 3 }}>{C.termPath}</div>
        </div>
        <div style={{ padding: "34px 30px 40px", fontFamily: MONO, fontSize: 36, lineHeight: 1.55, color: FG }}>
          <span style={{ color: ORANGE }}>$ </span>python3 {cmd.slice(0, typed)}
          <span style={{ opacity: Math.floor(local / 8) % 2 ? 1 : 0, color: ORANGE }}>▌</span>
          <div style={{ marginTop: 26, opacity: ok, transform: `translateY(${(1 - ok) * 16}px)`, display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ padding: "8px 16px", borderRadius: 40, background: "rgba(79,181,142,.16)", color: GREEN, fontSize: 26, letterSpacing: 4 }}>DONE</span>
            <span style={{ color: ICE }}>Content · task 1</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC<{ local: number }> = ({ local }) => {
  const C = useCopy();
  const g = spring({ frame: local, fps: FPS, config: { damping: 14 } });
  const a = spring({ frame: local - 8, fps: FPS, config: { damping: 11, stiffness: 170 } });
  const b = spring({ frame: local - 34, fps: FPS, config: { damping: 13 } });
  const c = spring({ frame: local - 50, fps: FPS, config: { damping: 13 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ position: "absolute", top: 330 }}><LiveTag label={C.endTop} /></div>
      <Img src={staticFile("crew-reel/glyph.svg")} style={{ width: 170, height: 170, marginTop: -260, opacity: g, transform: `rotate(${local * 1.5}deg) scale(${g})`, filter: `drop-shadow(0 0 30px ${ORANGE})` }} />
      <div style={{ marginTop: 60, fontFamily: DISPLAY, fontWeight: 900, fontSize: Math.min(150, Math.floor(960 / (Math.max(C.endA.length, C.endB.length) * 0.66))), lineHeight: 0.92, letterSpacing: -4, color: FG, textTransform: "uppercase", opacity: a, transform: `translateY(${(1 - a) * 50}px)` }}>
        {C.endA}<br /><span style={{ color: ORANGE, textShadow: "0 0 50px rgba(217,120,67,.55)" }}>{C.endB}</span>
      </div>
      <div style={{ marginTop: 64, fontFamily: DISPLAY, fontWeight: 800, fontSize: 58, color: FG, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>{C.endAsk}</div>
      <div style={{ marginTop: 26, padding: "22px 46px", borderRadius: 80, background: ORANGE, color: "#10151b", fontFamily: MONO, fontWeight: 500, fontSize: 44, letterSpacing: 3,
        opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.7, 1])})`, boxShadow: "0 0 60px rgba(217,120,67,.5)" }}>{C.endPill}</div>
      {C.endFoot && <div style={{ marginTop: 34, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: MUTED, opacity: c }}>{C.endFoot}</div>}
    </AbsoluteFill>
  );
};

export const CrewReel: React.FC<{ variant?: Variant }> = ({ variant = "personal" }) => (
  <TimingCtx.Provider value={TIMING[variant]}><CopyCtx.Provider value={COPY[variant]}><CrewReelBody /></CopyCtx.Provider></TimingCtx.Provider>
);
const CrewReelBody: React.FC = () => {
  const C = useCopy();
  const { T_HOOK, T_CREWS, CREW_DUR, T_DASH, T_TERM, T_END, TOTAL } = useT();
  const f = useCurrentFrame();
  const t = f / FPS;
  let body: React.ReactNode, cut: number;
  if (t < T_CREWS) { cut = f - s(T_HOOK); body = <Hook local={cut} />; }
  else if (t < T_DASH) {
    const i = Math.min(C.crews.length - 1, Math.floor((t - T_CREWS) / CREW_DUR));
    cut = f - s(T_CREWS + i * CREW_DUR);
    body = <CrewCard crew={C.crews[i]} i={i} local={cut} dur={s(CREW_DUR)} />;
  }
  else if (t < T_TERM) { cut = f - s(T_DASH); body = <Dashboard local={cut} />; }
  else if (t < T_END) { cut = f - s(T_TERM); body = <Terminal local={cut} />; }
  else { cut = f - s(T_END); body = <End local={cut} />; }
  const prog = f / s(TOTAL);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Grid />
      {body}
      <Glitch local={cut} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${prog * 100}%`, background: ORANGE, boxShadow: `0 0 16px ${ORANGE}` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,.5))", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: BG, opacity: interpolate(f, [0, 4], [1, 0], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// Cover: designed for every Instagram crop. Everything sits inside the 4:5 feed crop (y 285-1635).
export const CrewReelCover: React.FC<{ variant?: Variant }> = ({ variant = "personal" }) => (
  <CopyCtx.Provider value={COPY[variant]}><CoverBody /></CopyCtx.Provider>
);
const CoverBody: React.FC = () => {
  const C = useCopy();
  return (
  <AbsoluteFill style={{ background: BG }}>
    <Grid />
    <AbsoluteFill style={{ background: "radial-gradient(700px 520px at 50% 34%, rgba(217,120,67,.16), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 330 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <LiveTag label={C.liveTag} />
        <Img src={staticFile("crew-reel/glyph.svg")} style={{ width: 64, height: 64, filter: `drop-shadow(0 0 16px ${ORANGE})` }} />
      </div>
      <div style={{ marginTop: 26, fontFamily: DISPLAY, fontWeight: 900, letterSpacing: -4, lineHeight: 0.95 }}>
        {C.hook.map(([w, size, color]) => (
          <div key={w} style={{ fontSize: Math.min(Math.round(size * 1.1), Math.floor(940 / (w.length * 0.74))), color, textShadow: color === ORANGE ? "0 0 50px rgba(217,120,67,.5)" : "none", ...(size < 60 ? { ...SMALL, fontSize: 34 } : {}) }}>{w}</div>
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 900, display: "grid", gap: 14 }}>
      {C.crews.map((c) => (
        <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 20,
          background: "rgba(20,26,33,.94)", border: "2px solid rgba(195,204,214,.14)" }}>
          <div style={{ width: 8, height: 50, borderRadius: 4, background: c.color, boxShadow: `0 0 14px ${c.color}` }} />
          <div style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, color: FG, textTransform: "uppercase", letterSpacing: -1 }}>{c.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: GREEN }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: GREEN, boxShadow: `0 0 10px ${GREEN}` }} />ONLINE
          </div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1525, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "18px 40px", borderRadius: 60, background: ORANGE, color: "#10151b", fontFamily: MONO, fontWeight: 500, fontSize: 34, letterSpacing: 4,
        boxShadow: "0 0 50px rgba(217,120,67,.5)" }}>{C.coverPill}</div>
    </div>
  </AbsoluteFill>
  );
};
