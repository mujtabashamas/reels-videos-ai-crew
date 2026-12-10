import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import TL from "./7x-ep1b-timeline.json";
import { Buyer, Candle, Defs, Face, Kevin, Shop, Sticker } from "./SevenX1";

// Episode 1, CRO cut: the shop mistake, then our four steps: find, see, fix, test. All screens are samples.
const font = loadFont("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const EVER = "#0B2D24", LIME = "#DCF56E", CREAM = "#F8F6F0", INK = "#14241e", RED = "#e5584a";
const FPS = 30;
type Sp = "K" | "B" | "N";
const LINES = TL.lines as { id: string; sp: Sp; start: number; end: number }[];
const MOUTH = TL.mouth as Record<Sp, number[]>;
export const SEVENX2_FRAMES = Math.round((TL.total as number) * FPS);
const L = (id: string) => LINES.find((l) => l.id === id)!;
const TEXT: Record<string, string> = {
  h: "You paid for that visitor.", q: "Hi. How much is this candle?", s: "It all began in 2019… when I smelled… a FEELING.", p: "Cool. The price?", x: "Where is it?! Under it? Behind it? Why is finding a price this hard? …I'm out.",
  c1: "First, we find where buyers drop off.", c2: "Here, they never see the price.", c3: "So we move what buyers need up top.",
  c4: "Then we test it against the old page. The data decides.", w: "Wait… they're actually BUYING?!",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, at: number, damping = 11) => spring({ frame: f - Math.round(at * FPS), fps: FPS, config: { damping, stiffness: 140 } });
const ramp = (t: number, a: number, d = 0.4) => interpolate(t, [a, a + d], [0, 1], clamp);

const Caption: React.FC<{ t: number; f: number; line: (typeof LINES)[number] }> = ({ t, f, line }) => {
  const words = TEXT[line.id].split(" "); const total = words.join("").length + words.length; let acc = 0;
  const prog = Math.max(0, (t - line.start) / Math.max(0.3, line.end - line.start)) * total;
  return <div style={{ position: "absolute", left: 70, right: 110, top: 1440, display: "flex", justifyContent: "center", transform: `translateY(${(1 - pop(f, line.start - 0.1, 14)) * 30}px)` }}>
    <div style={{ fontFamily: font, fontWeight: 700, fontSize: 54, lineHeight: 1.24, textAlign: "center", color: "#fff", background: "rgba(8,22,18,.92)", borderRadius: 32, padding: "26px 36px", border: "2px solid rgba(255,255,255,.14)" }}>
      {words.map((w, i) => { const from = acc; acc += w.length + 1; const said = prog >= from, now = said && prog < acc; return <span key={i} style={{ color: now ? LIME : said ? "#fff" : "rgba(255,255,255,.4)" }}>{w} </span>; })}
    </div></div>;
};

/** A sample product page. fix goes 0 (story first, price hidden) to 1 (price, delivery, button on top). */
const Phone: React.FC<{ fix: number; w?: number; mark?: boolean; t?: number }> = ({ fix, w = 560, mark, t = 0 }) => {
  const k = w / 560;
  return <div style={{ width: 560, height: 1000, transform: `scale(${k})`, transformOrigin: "top left", background: "#fff", borderRadius: 70, border: "16px solid #0a1512", overflow: "hidden", position: "relative", fontFamily: font, color: INK, boxShadow: "0 40px 80px rgba(0,0,0,.45)" }}>
    <div style={{ height: 330, background: "linear-gradient(135deg,#f6e3c8,#ecc9a0)", position: "relative" }}><svg width="528" height="330" viewBox="0 0 528 330"><g transform="translate(264 205) scale(1.5)"><Candle x={0} y={0} /></g></svg></div>
    <div style={{ padding: "24px 34px", position: "relative", height: 640 }}>
      <div style={{ fontSize: 42, fontWeight: 700 }}>Feeling No. 7 candle</div>
      <div style={{ position: "absolute", left: 34, right: 34, top: 92 + fix * 280, fontSize: 27, lineHeight: 1.55, color: "#7d8a84", opacity: 1 - fix * 0.35 }}>Our story began with a single wick. As a child, wax spoke to me. We believe light is a lifestyle, and every pour is a promise we keep. Our founder smelled a feeling and never looked back.</div>
      <div style={{ position: "absolute", left: 34, right: 34, top: 560 - fix * 468 }}>
        <div style={{ fontSize: 66, fontWeight: 700 }}>$28</div>
        <div style={{ fontSize: 28, color: "#3d5148", margin: "6px 0 18px", opacity: fix }}>✓ Delivery $4, arrives Friday</div>
        <div style={{ background: "#1F8A3B", color: "#fff", borderRadius: 50, textAlign: "center", padding: 24, fontSize: 34, fontWeight: 700 }}>Add to cart</div>
      </div>
    </div>
    {mark && <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, borderTop: `7px dashed ${RED}` }} />
      <div style={{ position: "absolute", right: 14, top: 742, background: RED, color: "#fff", fontSize: 28, fontWeight: 700, borderRadius: 30, padding: "9px 22px" }}>first screen ends here</div>
      <div style={{ position: "absolute", left: 14, top: 862, width: 190, height: 112, borderRadius: "50%", border: `9px solid ${RED}`, transform: `scale(${1 + Math.sin(t * 7) * 0.07})` }} />
    </>}
  </div>;
};

const STEPS: Record<string, [number, string]> = { c1: [1, "Find the leak"], c2: [2, "See why"], c3: [3, "Fix it"], c4: [4, "Test it"] };

const Cro: React.FC<{ id: string; t: number; f: number; start: number }> = ({ id, t, f, start }) => {
  const [n, title] = STEPS[id];
  return <AbsoluteFill style={{ background: EVER, backgroundImage: "linear-gradient(#ffffff0c 2px,transparent 2px),linear-gradient(90deg,#ffffff0c 2px,transparent 2px)", backgroundSize: "90px 90px", fontFamily: font, color: "#fff" }}>
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", transform: `scale(${pop(f, start - 0.15)})` }}>
      <div style={{ fontSize: 32, letterSpacing: 7, color: LIME, fontWeight: 700 }}>STEP {n} OF 4</div>
      <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -3, marginTop: 6 }}>{title}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 14 }}>{[1, 2, 3, 4].map((i) => <div key={i} style={{ width: 120, height: 12, borderRadius: 6, background: i <= n ? LIME : "rgba(255,255,255,.18)" }} />)}</div>
    </div>
    {id === "c1" && <div style={{ position: "absolute", top: 500, left: 90, right: 90 }}>
      {([["Visits the store", 1], ["Opens a product", 0.82], ["Adds to cart", 0.3], ["Buys", 0.17]] as [string, number][]).map(([label, size], i) => {
        const show = ramp(t, start + i * 0.28), hot = i === 1 && t > start + 1.4, blink = 0.75 + Math.sin(t * 9) * 0.25;
        return <div key={label} style={{ marginBottom: 56, position: "relative" }}>
          <div style={{ fontSize: 40, fontWeight: 700, marginBottom: 12, color: hot ? "#ff8d82" : "#fff" }}>{label}</div>
          <div style={{ height: 96, width: `${size * show * 100}%`, borderRadius: 24, background: hot ? RED : i === 3 ? LIME : "#3f7d68", opacity: hot ? blink : 1 }} />
          {hot && <div style={{ position: "absolute", right: 0, top: 168, background: "#fff", color: "#b3261a", borderRadius: 40, padding: "14px 28px", fontSize: 36, fontWeight: 700, transform: `rotate(-4deg) scale(${pop(f, start + 1.4)})` }}>most leave here ↑</div>}
        </div>;
      })}
    </div>}
    {id === "c2" && <div style={{ position: "absolute", left: 260, top: 440, width: 560, height: 1000 }}><Phone fix={0} mark={t > start + 0.5} t={t} /></div>}
    {id === "c3" && <>
      <div style={{ position: "absolute", left: 260, top: 440 }}><Phone fix={spring({ frame: f - Math.round((start + 0.4) * FPS), fps: FPS, config: { damping: 15, stiffness: 60 } })} /></div>
      {["Price", "Delivery", "Button"].map((x, i) => <div key={x} style={{ position: "absolute", right: 60, top: 780 + i * 130, background: LIME, color: EVER, borderRadius: 50, padding: "18px 30px", fontSize: 40, fontWeight: 700, transform: `scale(${pop(f, start + 0.6 + i * 0.45)})` }}>✓ {x}</div>)}
    </>}
    {id === "c4" && <>
      {([["A · old page", 0, 60], ["B · new page", 1, 570]] as [string, number, number][]).map(([label, fx, x], i) => <div key={label} style={{ position: "absolute", left: x, top: 520, width: 450, height: 900, transform: `translateY(${(1 - pop(f, start + i * 0.25)) * 80}px)` }}>
        <div style={{ textAlign: "center", fontSize: 40, fontWeight: 700, marginBottom: 22, color: fx ? LIME : "#fff" }}>{label}</div>
        <Phone fix={fx} w={450} />
      </div>)}
      <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ display: "flex", alignItems: "center", gap: 16, background: "#fff", color: EVER, borderRadius: 40, padding: "12px 30px", fontSize: 32, fontWeight: 700 }}><span style={{ width: 20, height: 20, borderRadius: 10, background: "#1F8A3B", opacity: 0.5 + Math.sin(t * 8) * 0.5 }} />A/B test running · half see each</div></div>
    </>}
    <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, textAlign: "center", fontSize: 28, color: "#8fac9f" }}>Sample screens, not a client result</div>
  </AbsoluteFill>;
};

export const SevenX2: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cur = [...LINES].reverse().find((l) => t >= l.start - 0.2) || LINES[0];
  const id = cur.id, cro = id in STEPS, end = id === "o";
  const open = (sp: Sp) => (cur.sp === sp ? MOUTH[sp][f] || 0 : 0);
  const blink = (o: number) => (t + o) % 2.9 < 0.1;
  const kev: Face = { open: open("K"), blink: blink(0), lids: 0, brow: 0.6, mood: "happy",
    ...(id === "h" ? { mood: "flat" as const, brow: 1 } : id === "s" ? { mood: "closed" as const, brow: -0.4 } : id === "w" ? { brow: 1.2, mood: "flat" as const } : id === "x" ? { mood: "flat" as const, brow: 1.1 } : {}) };
  const buy: Face = { open: open("B"), blink: blink(1.3), lids: 0.55, brow: 0, mood: "flat",
    ...(id === "p" ? { brow: -0.8 } : id === "x" ? { brow: -1, lids: 0.15 } : id === "w" ? { mood: "happy" as const, lids: 0, brow: 0.8 } : {}) };
  const rewind = t >= L("q").start - 0.35 && t < L("q").start - 0.02;
  // the hunt: the shopper searches left, right and under the candle, then walks out
  const hunt = id === "x" ? Math.max(0, Math.min(1, (t - cur.start) / (cur.end - cur.start))) : 0;
  const leaving = id === "x" ? interpolate(t, [cur.end - 0.35, cur.end + 0.5], [0, -700], clamp) : 0;
  const peek = id === "x" && hunt < 0.8 ? Math.sin((t - cur.start) * 5.5) * 90 : 0;
  const walk = id === "x" ? peek + leaving : id === "h" && !rewind ? interpolate(t, [0, L("h").end + 0.3], [0, -640], clamp) : 0;
  const CAM: Record<string, [number, number, number]> = { h: [1, 540, 960], q: [1.32, 330, 980], s: [1.2, 700, 900], p: [1.55, 300, 960], x: [1.12, 460, 980], w: [1.12, 620, 940] };
  const [s0, fx, fy] = CAM[id] || CAM.h;
  const scale = s0 * (1 + Math.min(t - (cur.start - 0.2), 4) * 0.012);
  const sold = id === "w";

  return (
    <AbsoluteFill style={{ background: EVER, overflow: "hidden" }}>
      <Audio src={staticFile("7x-ep1b-mix.wav")} />
      {!cro && !end && <>
        <AbsoluteFill style={{ filter: id === "s" ? "sepia(.85) saturate(1.2)" : id === "h" ? "saturate(.55)" : "none", transform: `scale(${scale})`, transformOrigin: `${fx}px ${fy}px` }}>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", filter: `blur(${scale > 1.3 ? 5 : 2}px)` }}><Defs /><Shop t={t} /></svg>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
            <Defs />
            <g transform={`translate(780 ${900 - open("K") * 22 + Math.sin(t * 2.3) * 5})`}><Kevin face={kev} t={t} wave={sold ? 1 : 0} /></g>
            <g transform={`translate(${300 + walk} ${950 - open("B") * 14 - (walk ? Math.abs(Math.sin(t * 15)) * 30 : 0)})`}><Buyer face={buy} /></g>
            <rect y="1290" width="1080" height="630" fill="url(#wood)" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 270 + 24} y="1350" width="222" height="470" rx="18" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="8" />)}
            <rect x="-20" y="1262" width="1120" height="58" rx="14" fill="url(#top)" />
            <g transform={id === "x" && hunt < 0.8 ? `rotate(${Math.sin(t * 9) * 24} 520 1180)` : undefined}><Candle x={sold ? 250 : 520} y={sold ? 1150 : id === "x" && hunt < 0.8 ? 1130 : 1206} /></g>
            {id === "x" && hunt < 0.8 && <g transform={`translate(${470 + peek * 1.4} ${960 + Math.cos(t * 6) * 60})`}><path d="M55 55L120 125" stroke="#3b2416" strokeWidth="30" strokeLinecap="round" /><circle r="76" fill="rgba(190,230,255,.35)" stroke="#e8c25a" strokeWidth="18" /></g>}
            {sold && <g transform={`translate(560 1190) rotate(-4) scale(${pop(f, cur.start - 0.15)})`}><rect x="-130" y="-70" width="260" height="140" rx="22" fill="#fff" /><text y="12" textAnchor="middle" fontFamily={font} fontWeight="700" fontSize="84" fill={INK}>$28</text><text y="52" textAnchor="middle" fontFamily={font} fontSize="26" fill="#55675f">delivery $4</text></g>}
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(0,0,0,.4))" }} />
        {id === "h" && !rewind && <Sticker x={540} y={300} s={pop(f, 0.05, 8)} bg={RED} color="#fff" size={84}>{"THERE GOES\nYOUR AD MONEY"}</Sticker>}
        {id === "q" && <Sticker x={720} y={620} s={pop(f, cur.start)} rot={8}>{"price: ???"}</Sticker>}
        {id === "s" && <Sticker x={540} y={270} s={pop(f, cur.start)} bg="#f3e2bd" color="#4a3418">{"OUR STORY\nChapter 1 of 47"}</Sticker>}
        {id === "x" && <>
          {([["under it? ✗", 300, 620, 0.18, -7], ["behind it? ✗", 780, 520, 0.38, 6], ["in the story? ✗", 360, 420, 0.58, -4]] as [string, number, number, number, number][]).map(([txt, x, y, at, rot]) => hunt >= at && <Sticker key={txt} x={x} y={y} s={pop(f, cur.start + (cur.end - cur.start) * at)} rot={rot} bg={CREAM} size={50}>{txt}</Sticker>)}
          {t > cur.end - 0.15 && <Sticker x={540} y={760} s={pop(f, cur.end - 0.15, 7)} rot={-8} bg={RED} color="#fff" size={96}>{"BUYER GONE"}</Sticker>}
        </>}
        {sold && <Sticker x={540} y={300} s={pop(f, cur.start)} rot={-5} size={88}>{"CHA-CHING"}</Sticker>}
      </>}
      {rewind && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0 10px, rgba(255,255,255,.12) 10px 22px)", backgroundPositionY: f * 40, alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: font, fontWeight: 700, fontSize: 130, color: "#fff", textShadow: "6px 0 #e5584a, -6px 0 #3cc9ff" }}>◀◀ REWIND</div></AbsoluteFill>}
      {cro && <Cro id={id} t={t} f={f} start={cur.start} />}
      {!end && <div style={{ position: "absolute", top: 60, left: 50, display: "flex", alignItems: "center", gap: 18, background: "rgba(6,25,20,.85)", borderRadius: 60, padding: "16px 28px", fontFamily: font, fontWeight: 700, fontSize: 27 }}>
        <Img src={staticFile("7x-logo.svg")} style={{ height: 34 }} /><span style={{ color: LIME }}>Real Shop · Ep 1</span>
      </div>}
      {!end && !rewind && TEXT[id] && <Caption t={t} f={f} line={cur} />}
      {end && <AbsoluteFill style={{ background: EVER, fontFamily: font, color: "#fff", alignItems: "center" }}>
        <Img src={staticFile("7x-logo.svg")} style={{ position: "absolute", top: 300, width: 600 }} />
        <div style={{ position: "absolute", top: 530, fontSize: 36, letterSpacing: 7, color: LIME, fontWeight: 700 }}>SHOPIFY CRO</div>
        <div style={{ position: "absolute", top: 610, fontSize: 112, fontWeight: 700, letterSpacing: -4, textAlign: "center", lineHeight: 1.18, transform: `scale(${pop(f, cur.start - 0.1)})` }}>Send us<br /><span style={{ background: LIME, color: EVER, borderRadius: 22, padding: "0 22px" }}>your store.</span></div>
        <div style={{ position: "absolute", top: 960, display: "flex", gap: 18 }}>{["Find", "See", "Fix", "Test"].map((x, i) => <div key={x} style={{ border: "3px solid rgba(255,255,255,.3)", borderRadius: 50, padding: "16px 30px", fontSize: 40, fontWeight: 700, transform: `scale(${pop(f, cur.start + 0.3 + i * 0.18)})` }}>{x}</div>)}</div>
        <div style={{ position: "absolute", top: 1140, background: LIME, color: EVER, borderRadius: 90, padding: "36px 60px", fontSize: 54, fontWeight: 700, transform: `scale(${pop(f, cur.start + 1.3)})` }}>3 free fixes · link in bio</div>
        <div style={{ position: "absolute", top: 1320, fontSize: 40, color: "#B9CFC5" }}>7xcommerce.com</div>
        <div style={{ position: "absolute", top: 1390, fontSize: 30, color: "#8fac9f" }}>Free for stores already selling</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
