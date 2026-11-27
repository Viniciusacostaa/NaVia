import { useId } from "react";
import type { BodyStyle } from "@/data/types";
import "./render.css";

/**
 * Render de estúdio vetorial, usado quando ainda não há fotografia oficial.
 * É uma silhueta estilizada por tipo de carroceria — não uma reprodução do veículo.
 */

type Pt = [number, number];

interface Profile {
  wheels: [number, number];
  wheelR: number;
  top: Pt[];
  glass: Pt[];
  pillar?: number;
  head: Pt;
  tail: Pt;
}

const GROUND = 196;

const profiles: Record<BodyStyle, Profile> = {
  "mid-coupe": {
    wheels: [160, 452],
    wheelR: 38,
    top: [[40, 176], [38, 160], [52, 146], [110, 128], [160, 112], [215, 104], [270, 74], [320, 66], [365, 70], [420, 92], [480, 100], [530, 104], [556, 106], [562, 122], [560, 176]],
    glass: [[222, 103], [272, 76], [320, 69], [358, 73], [396, 90], [410, 104]],
    pillar: 336,
    head: [56, 146],
    tail: [558, 114],
  },
  hyper: {
    wheels: [162, 456],
    wheelR: 39,
    top: [[36, 178], [34, 164], [48, 152], [110, 134], [162, 116], [220, 106], [272, 78], [322, 70], [368, 73], [424, 94], [486, 100], [536, 100], [562, 98], [568, 118], [564, 178]],
    glass: [[230, 105], [276, 80], [322, 73], [362, 76], [398, 92], [410, 103]],
    head: [52, 150],
    tail: [564, 108],
  },
  "front-coupe": {
    wheels: [134, 442],
    wheelR: 38,
    top: [[40, 176], [38, 156], [52, 140], [132, 118], [230, 108], [282, 74], [340, 58], [400, 60], [460, 82], [530, 98], [558, 102], [564, 118], [562, 176]],
    glass: [[246, 106], [290, 77], [340, 63], [398, 65], [450, 86], [462, 102]],
    pillar: 362,
    head: [54, 140],
    tail: [560, 110],
  },
  "rear-coupe": {
    wheels: [148, 430],
    wheelR: 38,
    top: [[40, 176], [38, 156], [52, 142], [110, 128], [150, 116], [206, 108], [258, 70], [318, 56], [370, 58], [440, 80], [510, 104], [550, 116], [562, 126], [562, 176]],
    glass: [[216, 106], [262, 73], [318, 60], [364, 62], [416, 82], [430, 100]],
    pillar: 346,
    head: [56, 138],
    tail: [556, 122],
  },
  sedan: {
    wheels: [134, 446],
    wheelR: 38,
    top: [[40, 176], [38, 154], [52, 138], [134, 120], [218, 110], [272, 72], [330, 56], [420, 58], [476, 78], [530, 96], [558, 100], [564, 118], [562, 176]],
    glass: [[232, 108], [278, 75], [332, 60], [418, 62], [466, 82], [478, 102]],
    pillar: 362,
    head: [54, 138],
    tail: [560, 108],
  },
  suv: {
    wheels: [170, 432],
    wheelR: 44,
    top: [[80, 178], [78, 120], [84, 104], [120, 100], [230, 96], [240, 40], [252, 32], [500, 32], [512, 38], [516, 100], [522, 108], [524, 178]],
    glass: [[248, 94], [256, 44], [498, 44], [506, 94]],
    pillar: 376,
    head: [88, 108],
    tail: [520, 112],
  },
};

/** Catmull-Rom → Bézier cúbica: contorno suave a partir de poucos pontos. */
function smooth(points: Pt[], closed = false) {
  const p = points;
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0][0]},${p[0][1]}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return closed ? `${d} Z` : d;
}

const sill = (pr: Profile) => GROUND - (pr.wheelR > 40 ? 34 : 12);

function bodyPath(pr: Profile) {
  const cy = GROUND - pr.wheelR;
  const archR = pr.wheelR + 6;
  const bottom = sill(pr);
  const dx = Math.sqrt(archR * archR - (bottom - cy) ** 2);
  const [f, r] = pr.wheels;
  const first = pr.top[0];
  return (
    smooth(pr.top) +
    ` L${(r + dx).toFixed(1)},${bottom}` +
    ` A${archR},${archR} 0 1 0 ${(r - dx).toFixed(1)},${bottom}` +
    ` L${(f + dx).toFixed(1)},${bottom}` +
    ` A${archR},${archR} 0 1 0 ${(f - dx).toFixed(1)},${bottom}` +
    ` L${first[0]},${first[1]} Z`
  );
}

function Wheel({ cx, r, ids }: { cx: number; r: number; ids: { rim: string } }) {
  const cy = GROUND - r;
  const spokes = Array.from({ length: 10 }, (_, i) => (i * 36 * Math.PI) / 180);
  return (
    <g className="car-wheel">
      <circle cx={cx} cy={cy} r={r} fill="#07080a" />
      <circle cx={cx} cy={cy} r={r - 2.5} fill="none" stroke="#1d1f25" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r * 0.72} fill={`url(#${ids.rim})`} />
      <g className="car-spokes" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {spokes.map((a) => (
          <line
            key={a}
            x1={cx + Math.cos(a) * r * 0.16}
            y1={cy + Math.sin(a) * r * 0.16}
            x2={cx + Math.cos(a) * r * 0.68}
            y2={cy + Math.sin(a) * r * 0.68}
            stroke="#2a2d34"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="var(--caliper, #ef233c)" strokeWidth="3" strokeDasharray={`${r * 0.9} ${r * 4}`} transform={`rotate(-140 ${cx} ${cy})`} opacity="0.9" />
      <circle cx={cx} cy={cy} r={r * 0.13} fill="#3a3d45" />
    </g>
  );
}

export interface CarRenderProps {
  body: BodyStyle;
  paint: string;
  wing?: boolean;
  className?: string;
  label: string;
}

export default function CarRender({ body, paint, wing = false, className = "", label }: CarRenderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = {
    paint: `p${uid}`,
    sheen: `s${uid}`,
    glass: `g${uid}`,
    rim: `r${uid}`,
    fade: `f${uid}`,
    mask: `m${uid}`,
    clip: `c${uid}`,
  };
  const pr = profiles[body];
  const d = bodyPath(pr);
  const glass = smooth(pr.glass, true);
  const [f, r] = pr.wheels;

  const car = (
    <>
      <path d={d} fill={`url(#${ids.paint})`} />
      <g clipPath={`url(#${ids.clip})`}>
        <path d={d} fill={`url(#${ids.sheen})`} className="car-sheen" />
        {/* vinco de ombro */}
        <path
          d={`M${pr.head[0] + 24},${pr.head[1] + 6} Q${(f + r) / 2},${Math.min(pr.head[1], pr.tail[1]) + 2} ${pr.tail[0] - 12},${pr.tail[1] + 6}`}
          fill="none"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth="1.2"
        />
        <path d={`M${f + 46},${sill(pr) - 4} L${r - 46},${sill(pr) - 4}`} stroke="rgba(0,0,0,0.45)" strokeWidth="8" />
      </g>
      <path d={glass} fill={`url(#${ids.glass})`} stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" />
      {pr.pillar && (
        <line
          x1={pr.pillar}
          y1={Math.min(...pr.glass.map((p) => p[1])) - 1}
          x2={pr.pillar + (body === "suv" ? 0 : 6)}
          y2={Math.max(...pr.glass.map((p) => p[1])) + 1}
          stroke={paint}
          strokeWidth="5"
        />
      )}
      {wing && (
        <g fill="#0c0d10">
          <path d={`M${r + 12},${pr.tail[1] - 30} L${r + 120},${pr.tail[1] - 34} L${r + 122},${pr.tail[1] - 26} L${r + 14},${pr.tail[1] - 23} Z`} />
          <rect x={r + 56} y={pr.tail[1] - 26} width="4" height="22" />
          <rect x={r + 92} y={pr.tail[1] - 28} width="4" height="22" />
        </g>
      )}
      <ellipse cx={pr.head[0]} cy={pr.head[1]} rx="11" ry="2.6" fill="#fff" className="car-head" />
      <rect x={pr.tail[0] - 6} y={pr.tail[1] - 2} width="9" height="4" rx="1.5" fill="#ff1f3d" className="car-tail" />
      <Wheel cx={f} r={pr.wheelR} ids={ids} />
      <Wheel cx={r} r={pr.wheelR} ids={ids} />
    </>
  );

  return (
    <svg
      className={`car-render ${className}`}
      viewBox="0 0 600 260"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
      style={{ "--paint": paint } as React.CSSProperties}
    >
      <defs>
        <linearGradient id={ids.paint} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={paint} stopOpacity="1" />
          <stop offset="0.35" stopColor={paint} />
          <stop offset="0.36" stopColor={paint} stopOpacity="0.88" />
          <stop offset="1" stopColor="#050506" />
        </linearGradient>
        <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.58" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b3440" />
          <stop offset="0.45" stopColor="#0a0d12" />
          <stop offset="0.5" stopColor="#3d4756" />
          <stop offset="0.56" stopColor="#0a0d12" />
          <stop offset="1" stopColor="#05070a" />
        </linearGradient>
        <radialGradient id={ids.rim} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#6b707a" />
          <stop offset="0.6" stopColor="#25282e" />
          <stop offset="1" stopColor="#111317" />
        </radialGradient>
        <linearGradient id={ids.fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={ids.mask}>
          <rect x="0" y={GROUND} width="600" height="64" fill={`url(#${ids.fade})`} />
        </mask>
        <clipPath id={ids.clip}>
          <path d={d} />
        </clipPath>
      </defs>

      <ellipse cx="300" cy={GROUND + 2} rx="270" ry="9" fill="#000" opacity="0.75" className="car-shadow" />
      <g className="car-body">{car}</g>
      <g mask={`url(#${ids.mask})`} aria-hidden="true">
        <g transform={`translate(0 ${GROUND * 2}) scale(1 -1)`} opacity="0.55">
          {car}
        </g>
      </g>
    </svg>
  );
}
