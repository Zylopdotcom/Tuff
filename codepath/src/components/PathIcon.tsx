import type { ReactElement } from 'react'
import { PATH_COLORS } from '../data/landing'

// A small moving picture for each path, e.g. a hero jumping over blocks for games. The animations
// are the pi-* and cps-* classes in index.css; without them each picture still makes sense.

const Phone = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <rect x={x} y={y} width={w} height={h} rx="5" />

const DRAW: Record<string, ReactElement> = {
  javascript: <>
    <rect x="6" y="4" width="68" height="44" rx="5" /><path d="M6 14h68" />
    <path className="pi-grow" d="M14 22h28" /><path className="pi-grow" style={{ animationDelay: '0.3s' }} d="M14 29h20" />
    <rect className="pi-press" x="14" y="35" width="20" height="8" rx="2" fill="currentColor" />
    <path className="pi-mouse" d="M28 38l3 12 3-4 5-1z" fill="#fff" stroke="#07131b" strokeWidth="1.5" />
    <rect className="pi-grow" style={{ animationDelay: '0.6s' }} x="48" y="20" width="18" height="21" rx="2" />
  </>,
  python: <>
    <path className="cps-dot" d="M14 9L40 17M14 26L40 17M14 26L40 36M14 43L40 36" strokeWidth="1.5" /><path className="cps-dot" style={{ animationDelay: '0.4s' }} d="M40 17L66 26M40 36L66 26" strokeWidth="1.5" />
    {[[14, 9, 26, 43], [40, 17, 36], [66, 26]].map(([x, ...ys], i) => <g key={x} className="pi-node" style={{ animationDelay: `${i * 0.4}s` }}>{ys.map(y => <circle key={y} cx={x} cy={y} r="5" fill="currentColor" stroke="#07131b" />)}</g>)}
  </>,
  kotlin: <>
    <Phone x={27} y={3} w={26} h={46} />
    {[11, 21, 31].map((y, i) => <path key={y} className="pi-node" style={{ animationDelay: `${i * 0.3}s` }} d={`M33 ${y}h5v5h-5zM42 ${y}h5v5h-5z`} fill="currentColor" />)}
    <g className="cps-pop"><circle cx="58" cy="10" r="7" fill="#ff4d6d" stroke="#07131b" /><path d="M58 7v4M58 13.5v.1" stroke="#fff" /></g>
  </>,
  swift: <>
    <Phone x={8} y={6} w={42} h={40} /><path d="M16 16h26" /><path d="M16 38V30M24 38V24M32 38V28M40 38V20" className="pi-bars" strokeWidth="4" strokeLinecap="butt" />
    <rect x="44" y="18" width="20" height="32" rx="4" fill="#07131b" /><circle cx="54" cy="35" r="3" fill="currentColor" /><circle className="pi-ring" cx="54" cy="35" r="6" />
  </>,
  csharp: <>
    <path d="M4 44h72" />
    <rect className="pi-block" x="38" y="34" width="9" height="10" fill="currentColor" stroke="none" opacity="0.6" />
    <g className="pi-jump"><rect x="18" y="30" width="14" height="14" rx="3" fill="currentColor" /><path d="M24 35v3M28 35v3" stroke="#07131b" /></g>
    <g className="cps-twinkle"><circle cx="58" cy="14" r="5" fill="#ffd23f" stroke="none" /></g>
  </>,
  cybersecurity: <>
    <path d="M40 4l19 6v14c0 12-8 20-19 25C29 44 21 36 21 24V10z" />
    <path d="M34 25v-4a6 6 0 0 1 12 0v4" /><rect x="31" y="25" width="18" height="13" rx="2" fill="currentColor" stroke="none" />
    <path className="pi-scan" d="M14 26h52" stroke="#fff" strokeWidth="1.5" />
  </>,
  cpp: <>
    <path className="cps-dot" d="M6 18h20M6 34h20M54 26h20M34 12V3M46 40v9" /><path className="cps-dot" style={{ animationDelay: '0.6s' }} d="M6 26h20M54 18h20M54 34h20M46 12V3M34 40v9" />
    <rect x="26" y="12" width="28" height="28" rx="4" fill="#07131b" />
    <g className="cps-spin" style={{ transformBox: 'view-box', transformOrigin: '40px 26px' }}><circle cx="40" cy="26" r="6" /><path d="M40 17v3M40 32v3M31 26h3M46 26h3" strokeWidth="3" /></g>
  </>,
}

export default function PathIcon({ id, size = 80 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 80 52" width={size} height={size * 0.65} aria-hidden="true" className="pi" style={{ color: PATH_COLORS[id] }}
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{DRAW[id]}</svg>
  )
}
