import Image from "next/image";
import type { ReactNode } from "react";

/** Which theme's illustration style fills in when an article has no photo. */
export type ArtStyle = "a" | "b" | "c";

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** Small deterministic random generator so a slug always draws the same picture. */
function rng(seed: string) {
  let s = hash(seed) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pickOf = <T,>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length)];

/* ---------- Theme A: print engraving, ink + paper + one red ---------- */
const A_PALETTES = [
  { bg: "#111827", fg: "#e5e7eb", accent: "#d6252d" },
  { bg: "#1f2937", fg: "#f3f4f6", accent: "#f59e0b" },
  { bg: "#0f172a", fg: "#cbd5e1", accent: "#ef4444" },
  { bg: "#374151", fg: "#f9fafb", accent: "#d6252d" },
];

function artA(seed: string): ReactNode {
  const r = rng(seed);
  const p = pickOf(r, A_PALETTES);
  const motif = Math.floor(r() * 4);
  const els: ReactNode[] = [];

  if (motif === 0) {
    const cx = 85 + r() * 50;
    const cy = 30 + r() * 30;
    for (let i = 1; i <= 8; i++) {
      els.push(<circle key={i} cx={cx} cy={cy} r={i * 9} fill="none" stroke={p.fg} strokeWidth="0.7" opacity="0.8" />);
    }
    els.push(<circle key="s" cx={cx} cy={cy} r="11" fill={p.accent} />);
  } else if (motif === 1) {
    let x = 0;
    let i = 0;
    while (x < 160) {
      const w = 8 + r() * 14;
      const h = 22 + r() * 50;
      els.push(<rect key={i++} x={x} y={90 - h} width={w - 1.5} height={h} fill={i % 5 === 0 ? p.accent : p.fg} opacity={i % 5 === 0 ? 1 : 0.85} />);
      x += w;
    }
  } else if (motif === 2) {
    for (let i = -10; i < 30; i++) {
      els.push(<line key={i} x1={i * 7} y1="90" x2={i * 7 + 90} y2="0" stroke={p.fg} strokeWidth="0.9" opacity="0.7" />);
    }
    els.push(<circle key="c" cx={30 + r() * 100} cy={30 + r() * 30} r={14 + r() * 10} fill={p.accent} />);
  } else {
    for (let i = 0; i < 9; i++) {
      const y = 14 + i * 9;
      const a = 3 + r() * 5;
      els.push(
        <path
          key={i}
          d={`M0 ${y} C 30 ${y - a}, 50 ${y + a}, 80 ${y} S 130 ${y - a}, 160 ${y}`}
          fill="none"
          stroke={i === 5 ? p.accent : p.fg}
          strokeWidth={i === 5 ? 2.2 : 0.9}
          opacity={i === 5 ? 1 : 0.8}
        />,
      );
    }
  }
  return (
    <>
      <rect width="160" height="90" fill={p.bg} />
      {els}
    </>
  );
}

/* ---------- Theme B: Bauhaus blocks, loud flat colour ---------- */
const B_BG = ["#1d4ed8", "#7e22ce", "#b91c1c", "#047857", "#0f766e", "#1f2937", "#b45309"];
const B_FG = ["#ffffff", "#f3f4f6", "#111827", "#93c5fd", "#fca5a5", "#fde68a"];

function artB(seed: string): ReactNode {
  const r = rng(seed);
  const bg = pickOf(r, B_BG);
  const fgs = B_FG.filter((c) => c !== bg);
  const els: ReactNode[] = [];
  const cw = 40;
  const ch = 45;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * cw;
      const y = row * ch;
      const fill = pickOf(r, fgs);
      const kind = Math.floor(r() * 7);
      const k = `${row}${col}`;
      if (kind === 0) els.push(<circle key={k} cx={x + cw / 2} cy={y + ch / 2} r={ch / 2 - 2} fill={fill} />);
      else if (kind === 1) els.push(<path key={k} d={`M${x} ${y + ch} A${cw} ${cw} 0 0 1 ${x + cw} ${y + ch - cw} V${y + ch} Z`} fill={fill} />);
      else if (kind === 2) els.push(<path key={k} d={`M${x} ${y} L${x + cw} ${y} L${x} ${y + ch} Z`} fill={fill} />);
      else if (kind === 3) els.push(<rect key={k} x={x + 6} y={y + 6} width={cw - 12} height={ch - 12} rx="3" fill={fill} />);
      else if (kind === 4) els.push(<path key={k} d={`M${x} ${y + ch / 2} A${cw / 2} ${cw / 2} 0 0 1 ${x + cw} ${y + ch / 2} Z`} fill={fill} />);
      // kinds 5 and 6 stay empty: breathing room
    }
  }
  return (
    <>
      <rect width="160" height="90" fill={bg} />
      {els}
    </>
  );
}

/* ---------- Theme C: dusk landscape, layered hills ---------- */
const C_SCENES = [
  { sky: ["#c7d2fe", "#eef2ff"], sun: "#ffd60a", hills: ["#4f5fd8", "#2a38a8", "#10196b"] },
  { sky: ["#bfdbfe", "#eff6ff"], sun: "#ffd60a", hills: ["#2f6fe0", "#1e44a8", "#0b1f66"] },
  { sky: ["#fde68a", "#fffbeb"], sun: "#f97316", hills: ["#3b57c9", "#233a99", "#0e1a5e"] },
  { sky: ["#ddd6fe", "#f5f3ff"], sun: "#ffd60a", hills: ["#5b50d6", "#3a2fa3", "#1a1566"] },
];

function artC(seed: string): ReactNode {
  const r = rng(seed);
  const s = pickOf(r, C_SCENES);
  const id = `g${hash(seed).toString(36)}`;
  const hill = (base: number, amp: number, fill: string, key: string) => {
    const p1 = base + (r() - 0.5) * amp * 2;
    const p2 = base + (r() - 0.5) * amp * 2;
    return <path key={key} d={`M0 ${base} C 40 ${p1}, 70 ${p2}, 105 ${base} S 145 ${p1}, 160 ${p2} V90 H0 Z`} fill={fill} />;
  };
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.sky[0]} />
          <stop offset="1" stopColor={s.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#${id})`} />
      <circle cx={30 + r() * 100} cy={28 + r() * 12} r={11 + r() * 5} fill={s.sun} />
      {hill(56, 10, s.hills[0], "h0")}
      {hill(66, 9, s.hills[1], "h1")}
      {hill(77, 7, s.hills[2], "h2")}
    </>
  );
}

interface CoverProps {
  /** Image URL, or undefined to draw the theme's own illustration. */
  src?: string;
  /** Stable value (e.g. the article slug): the same seed always draws the same picture. */
  seed: string;
  alt: string;
  sizes: string;
  /** Illustration style used when there is no photo. */
  art?: ArtStyle;
  /** Set on the single above-the-fold image of a page (improves LCP). */
  priority?: boolean;
}

/**
 * Fills its parent. The parent must be `relative` and give the box its size
 * (for example `aspect-video`), which also reserves the space and avoids layout shift.
 */
export function Cover({ src, seed, alt, sizes, art = "a", priority }: CoverProps) {
  if (src) {
    // Our own uploads go through the image optimizer; an arbitrary external host cannot be allow-listed up front.
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!src.startsWith("/")} className="object-cover" />;
  }
  const drawing = art === "b" ? artB(seed) : art === "c" ? artC(seed) : artA(seed);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 90"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      focusable="false"
    >
      {drawing}
    </svg>
  );
}
