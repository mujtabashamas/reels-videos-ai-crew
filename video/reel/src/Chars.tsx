import React from "react";

// Puppet characters for the AIOVIX skits. Everything is separate parts so it can be animated: head tilt, blink, brows, mouth shapes, arms.
export type FMouth = "closed" | "a" | "o" | "e" | "grin" | "frown" | "m";
export type AMouth = "smile" | "grin" | "o" | "flat" | "wow" | "smug";

const GOLD = "#d69a2d", GOLD_L = "#f0c25a", TEAL = "#0a8a8c", TEAL_D = "#04666a", TEAL_L = "#35c3c0", NAVY = "#0d171e", SKIN = "#d9a273", SKIN_D = "#b9814f";

// ---------------- THE FOUNDER ----------------
export const Founder: React.FC<{
  x?: number; y?: number; s?: number; mouth?: FMouth; blink?: number; brow?: number; widen?: number; lookX?: number; tilt?: number; armL?: number; armR?: number; bob?: number; sweat?: boolean;
}> = ({ x = 0, y = 0, s = 1, mouth = "closed", blink = 0, brow = 0, widen = 0, lookX = 0, tilt = 0, armL = 20, armR = -20, bob = 0, sweat = false }) => {
  const lid = (cx: number) => <rect x={cx - 24} y={-40} width={48} height={blink * 36 + 2} rx={8} fill={SKIN} opacity={blink > 0.02 ? 1 : 0} />;
  const eye = (cx: number) => <g>
    <ellipse cx={cx} cy={-22} rx={20 + widen * 3} ry={15 + widen * 6} fill="#fff" />
    <circle cx={cx + lookX * 7} cy={-22} r={9 + widen} fill="#5a3820" /><circle cx={cx + lookX * 7} cy={-22} r={4.8} fill="#120c08" /><circle cx={cx + lookX * 7 + 3} cy={-26} r={2.4} fill="#fff" />
    {lid(cx)}
  </g>;
  const mouthEl = () => {
    switch (mouth) {
      case "a": return <g><ellipse cx={0} cy={0} rx={32} ry={25} fill="#3a0f12" /><rect x={-26} y={-24} width={52} height={11} rx={4} fill="#fff" /><ellipse cx={0} cy={14} rx={18} ry={9} fill="#c0504f" /></g>;
      case "o": return <g><ellipse cx={0} cy={4} rx={17} ry={22} fill="#3a0f12" /><ellipse cx={0} cy={14} rx={10} ry={7} fill="#c0504f" /></g>;
      case "e": return <g><rect x={-40} y={-12} width={80} height={28} rx={14} fill="#3a0f12" /><rect x={-36} y={-12} width={72} height={11} rx={4} fill="#fff" /></g>;
      case "grin": return <g><path d="M -48 -10 Q 0 36 48 -10 Q 0 6 -48 -10 Z" fill="#3a0f12" stroke="#c97b6b" strokeWidth={5} strokeLinejoin="round" /><path d="M -40 -6 Q 0 26 40 -6 Q 0 4 -40 -6 Z" fill="#fff" /><line x1={-14} y1={-3} x2={-14} y2={12} stroke="#ccc" strokeWidth={2} /><line x1={0} y1={-1} x2={0} y2={16} stroke="#ccc" strokeWidth={2} /><line x1={14} y1={-3} x2={14} y2={12} stroke="#ccc" strokeWidth={2} /></g>;
      case "frown": return <path d="M -34 12 Q 0 -10 34 12" fill="none" stroke="#c97b6b" strokeWidth={9} strokeLinecap="round" />;
      case "m": return <path d="M -30 2 L 30 2" stroke="#c97b6b" strokeWidth={9} strokeLinecap="round" />;
      default: return <path d="M -32 -2 Q 0 14 32 -2" fill="none" stroke="#c97b6b" strokeWidth={9} strokeLinecap="round" />;
    }
  };
  const arm = (side: -1 | 1, ang: number) => <g transform={`translate(${side * 205} 262) rotate(${ang})`}>
    <rect x={-32} y={-24} width={64} height={170} rx={32} fill="#9aa1a6" /><rect x={-32} y={96} width={64} height={30} rx={14} fill="#858c91" />
    <circle cx={0} cy={158} r={32} fill={SKIN} /><path d="M -22 142 Q 0 128 22 142" fill="none" stroke={SKIN_D} strokeWidth={4} strokeLinecap="round" />
  </g>;
  return <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
    {/* body */}
    {arm(-1, armL)}{arm(1, armR)}
    <path d="M -235 340 C -235 238 -150 202 -62 196 L 62 196 C 150 202 235 238 235 340 L 235 560 L -235 560 Z" fill="#a7adb1" />
    <path d="M -110 260 C -118 330 -120 420 -110 520 M 110 260 C 118 330 120 420 110 520" stroke="#8d9397" strokeWidth={6} fill="none" opacity={0.5} />
    <path d="M -52 192 L 0 276 L 52 192 Z" fill={SKIN_D} />
    <path d="M -62 194 L -4 268 L -78 252 Z" fill="#c2c7ca" /><path d="M 62 194 L 4 268 L 78 252 Z" fill="#c2c7ca" />
    <line x1={0} y1={276} x2={0} y2={560} stroke="#8d9397" strokeWidth={5} />
    {[330, 410, 490].map((yy) => <circle key={yy} cx={0} cy={yy} r={8} fill="#6f7579" />)}
    {/* head */}
    <g transform={`translate(0 0) rotate(${tilt} 0 150)`}>
      <ellipse cx={-146} cy={8} rx={20} ry={30} fill={SKIN_D} /><ellipse cx={146} cy={8} rx={20} ry={30} fill={SKIN_D} />
      <ellipse cx={0} cy={0} rx={150} ry={168} fill={SKIN} />
      {/* beard */}
      <path d="M -152 6 C -158 120 -86 196 0 198 C 86 196 158 120 152 6 C 128 74 82 88 0 88 C -82 88 -128 74 -152 6 Z" fill="#17110e" />
      <path d="M -70 70 C -30 54 30 54 70 70 C 44 94 -44 94 -70 70 Z" fill="#17110e" />
      <ellipse cx={0} cy={160} rx={26} ry={20} fill="#17110e" />
      {/* nose */}
      <path d="M -9 6 C -17 38 -8 48 0 48 C 8 48 17 38 9 6" fill="none" stroke={SKIN_D} strokeWidth={6} strokeLinecap="round" />
      {/* mouth */}
      <g transform="translate(0 112)">{mouthEl()}</g>
      {/* eyes + glasses */}
      {eye(-65)}{eye(65)}
      <g fill="rgba(255,255,255,0.10)" stroke="#0e0e0e" strokeWidth={7} strokeLinejoin="round">
        <rect x={-114} y={-58} width={98} height={70} rx={16} /><rect x={16} y={-58} width={98} height={70} rx={16} />
      </g>
      <path d="M -16 -42 Q 0 -50 16 -42 M -16 -30 Q 0 -36 16 -30" stroke="#0e0e0e" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -114 -40 L -148 -30 M 114 -40 L 148 -30" stroke="#0e0e0e" strokeWidth={6} strokeLinecap="round" />
      <path d="M -100 -48 L -80 -20 M 30 -48 L 50 -20" stroke="#fff" strokeWidth={5} opacity={0.25} strokeLinecap="round" />
      {/* brows */}
      <g transform={`translate(0 ${-brow * 16})`}>
        <path d={`M -112 -80 Q -66 ${-98 - brow * 4} -18 -78`} stroke="#120d0b" strokeWidth={15} fill="none" strokeLinecap="round" />
        <path d={`M 18 -78 Q 66 ${-98 - brow * 4} 112 -80`} stroke="#120d0b" strokeWidth={15} fill="none" strokeLinecap="round" />
      </g>
      {/* hair */}
      <path d="M -164 -30 C -186 -150 -96 -236 14 -238 C 130 -244 204 -166 168 -34 C 158 -88 128 -124 64 -128 C 10 -150 -92 -122 -164 -30 Z" fill="#15110f" />
      <path d="M -150 -60 C -140 -150 -60 -200 20 -204 C 100 -204 160 -160 164 -60 C 140 -122 100 -150 50 -150 C -20 -170 -100 -140 -150 -60 Z" fill="#1c1714" />
      <path d="M -60 -190 C -20 -214 40 -214 90 -196 M -100 -150 C -70 -176 -30 -188 10 -188" stroke="#3a312c" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
      {sweat && <path d="M 150 -90 C 140 -60 140 -48 150 -40 C 160 -48 160 -60 150 -90 Z" fill="#7fd4ee" opacity={0.9} />}
    </g>
  </g>;
};

// ---------------- ANTHEON ----------------
export const Antheon: React.FC<{
  x?: number; y?: number; s?: number; mouth?: AMouth; blink?: number; lookX?: number; lookY?: number; lid?: number; bob?: number; tilt?: number; handL?: number; handR?: number; sparkle?: boolean;
}> = ({ x = 0, y = 0, s = 1, mouth = "smile", blink = 0, lookX = 0, lookY = 0, lid = 0, bob = 0, tilt = -4, handL = 0, handR = 0, sparkle = false }) => {
  const mouthEl = () => {
    switch (mouth) {
      case "grin": return <g><path d="M -52 -4 Q 0 50 52 -4 Q 0 14 -52 -4 Z" fill="#0a0f13" stroke={GOLD} strokeWidth={7} strokeLinejoin="round" /><rect x={-34} y={0} width={14} height={14} rx={3} fill={GOLD_L} /><rect x={-17} y={5} width={14} height={14} rx={3} fill={GOLD_L} /><rect x={0} y={5} width={14} height={14} rx={3} fill={GOLD_L} /><rect x={17} y={0} width={14} height={14} rx={3} fill={GOLD_L} /></g>;
      case "o": return <ellipse cx={0} cy={12} rx={18} ry={22} fill="#0a0f13" stroke={GOLD} strokeWidth={7} />;
      case "wow": return <ellipse cx={0} cy={14} rx={30} ry={30} fill="#0a0f13" stroke={GOLD} strokeWidth={7} />;
      case "flat": return <path d="M -34 8 L 34 8" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />;
      case "smug": return <path d="M -36 10 Q 10 12 40 -6" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />;
      default: return <path d="M -40 0 Q 0 34 40 0" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />;
    }
  };
  const hand = (side: -1 | 1, off: number) => <g transform={`translate(${side * 188} ${34 + off}) rotate(${side * 10 + off * 0.3})`}>
    <rect x={-30} y={-30} width={60} height={60} rx={16} fill={GOLD} /><rect x={-30} y={-30} width={60} height={26} rx={16} fill={GOLD_L} opacity={0.55} />
    <rect x={-8} y={-52} width={16} height={26} rx={7} fill={GOLD} />
  </g>;
  return <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
    <ellipse cx={0} cy={262 - bob * 0.4} rx={110 - bob * 0.5} ry={16} fill="#000" opacity={0.28} />
    <g transform={`rotate(${tilt})`}>
      {/* antenna */}
      <line x1={0} y1={-186} x2={0} y2={-244} stroke={TEAL_D} strokeWidth={10} strokeLinecap="round" />
      <circle cx={0} cy={-258} r={17} fill="none" stroke={GOLD} strokeWidth={8} /><circle cx={0} cy={-258} r={6} fill={GOLD_L} />
      {hand(-1, handL)}{hand(1, handR)}
      {/* body */}
      <defs>
        <linearGradient id="abody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={TEAL_L} /><stop offset="0.45" stopColor={TEAL} /><stop offset="1" stopColor={TEAL_D} /></linearGradient>
        <radialGradient id="aglow" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#1b3a47" /><stop offset="1" stopColor={NAVY} /></radialGradient>
      </defs>
      <rect x={-135} y={-190} width={270} height={450} rx={125} fill="url(#abody)" />
      <path d="M -110 -120 C -112 -170 -70 -184 -30 -184" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.35} />
      <rect x={-135} y={110} width={270} height={30} fill={TEAL_D} opacity={0.55} />
      <rect x={-135} y={120} width={270} height={10} fill={GOLD} opacity={0.9} />
      {/* face */}
      <rect x={-98} y={-150} width={196} height={190} rx={64} fill="url(#aglow)" stroke={TEAL_L} strokeWidth={5} strokeOpacity={0.7} />
      <g transform={`translate(0 -64)`}>
        <circle r={46} fill="none" stroke={GOLD} strokeWidth={15} /><circle r={36} fill="#1a4a58" />
        <circle cx={lookX * 10} cy={lookY * 10} r={17} fill="#06161c" /><circle cx={lookX * 10 + 6} cy={lookY * 10 - 7} r={6} fill="#fff" />
        {/* lids: top (mood) and blink */}
        <path d={`M -48 ${-48 + (lid + blink) * 48} L 48 ${-48 + (lid + blink) * 48} L 48 -50 L -48 -50 Z`} fill="#0f2a33" opacity={lid + blink > 0.02 ? 1 : 0} />
      </g>
      <ellipse cx={-72} cy={-20} rx={15} ry={9} fill={GOLD} opacity={0.35} /><ellipse cx={72} cy={-20} rx={15} ry={9} fill={GOLD} opacity={0.35} />
      <g transform="translate(0 4)">{mouthEl()}</g>
      {/* badge */}
      <rect x={-62} y={56} width={124} height={40} rx={12} fill={GOLD} /><text x={0} y={83} textAnchor="middle" fontFamily="Plus Jakarta Sans, Arial, sans-serif" fontWeight={800} fontSize={20} letterSpacing={3} fill={NAVY}>ANTHEON</text>
      {sparkle && <g fill={GOLD_L}><path d="M 150 -150 l 8 20 l 20 8 l -20 8 l -8 20 l -8 -20 l -20 -8 l 20 -8 Z" /><path d="M -160 -90 l 6 14 l 14 6 l -14 6 l -6 14 l -6 -14 l -14 -6 l 14 -6 Z" /></g>}
    </g>
  </g>;
};
