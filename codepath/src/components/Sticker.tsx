import type { ReactElement } from 'react'
import { stickerLabel } from '../lib/stickers'

// CodePath's own animated stickers, drawn as SVG so they match the app's neon style and need no
// image files. The animations are the cps-* classes in index.css (paused for reduced motion).

const FONT = "'Share Tech Mono', monospace"
const DARK = '#07131b'
const C = { cyan: '#00fff7', green: '#00ff88', orange: '#ff6b2b', yellow: '#ffd23f', gold: '#ffb02e', purple: '#b46cff', blue: '#4aa8ff', pink: '#ff4fa3', red: '#ff4d6d', cream: '#fff3c4' }

const Frame = ({ color }: { color: string }) => <rect x="8" y="8" width="144" height="144" rx="30" fill={DARK} stroke={color} strokeWidth="5" />

const Label = ({ text, color, y = 132, size = 20 }: { text: string; color: string; y?: number; size?: number }) => (
  <text x="80" y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fontWeight="bold" letterSpacing="1" fill={color}>{text}</text>
)

// A four-pointed sparkle centred on (x, y).
const Sparkle = ({ x, y, s, color, delay = '0s' }: { x: number; y: number; s: number; color: string; delay?: string }) => (
  <path className="cps-twinkle" style={{ animationDelay: delay }} fill={color}
    d={`M${x} ${y - s} L${x + s / 3} ${y - s / 3} L${x + s} ${y} L${x + s / 3} ${y + s / 3} L${x} ${y + s} L${x - s / 3} ${y + s / 3} L${x - s} ${y} L${x - s / 3} ${y - s / 3} Z`} />
)

const DRAWINGS: Record<string, { color: string; draw: () => ReactElement }> = {
  'hello-world': {
    color: C.cyan,
    draw: () => <>
      <Frame color={C.cyan} />
      <rect x="32" y="26" width="96" height="66" rx="8" fill="#03101a" stroke={C.cyan} strokeWidth="3" />
      <line x1="32" y1="40" x2="128" y2="40" stroke={C.cyan} strokeWidth="2" opacity="0.5" />
      <circle cx="42" cy="33" r="3" fill="#ff5f57" /><circle cx="52" cy="33" r="3" fill="#ffbd2e" /><circle cx="62" cy="33" r="3" fill="#28c840" />
      <text x="42" y="76" fontFamily={FONT} fontSize="26" fill={C.cyan}>&gt;</text>
      <rect className="cps-blink" x="62" y="58" width="12" height="20" fill={C.cyan} />
      <Label text="HELLO" color={C.cyan} y={118} size={19} />
      <Label text="WORLD" color={C.cyan} y={140} size={19} />
    </>,
  },
  'it-works': {
    color: C.green,
    draw: () => <>
      <Frame color={C.green} />
      <g className="cps-pop">
        <circle cx="80" cy="64" r="32" fill="#00ff8822" stroke={C.green} strokeWidth="5" />
        <path d="M64 64 L76 77 L98 51" fill="none" stroke={C.green} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Label text="IT WORKS!" color={C.green} />
    </>,
  },
  'bug-fixed': {
    color: C.orange,
    draw: () => <>
      <Frame color={C.orange} />
      <g className="cps-wiggle">
        <g stroke={C.orange} strokeWidth="4" strokeLinecap="round">
          <line x1="65" y1="56" x2="50" y2="47" /><line x1="63" y1="68" x2="46" y2="68" /><line x1="65" y1="80" x2="50" y2="90" />
          <line x1="95" y1="56" x2="110" y2="47" /><line x1="97" y1="68" x2="114" y2="68" /><line x1="95" y1="80" x2="110" y2="90" />
          <line x1="76" y1="34" x2="70" y2="24" /><line x1="84" y1="34" x2="90" y2="24" />
        </g>
        <circle cx="80" cy="40" r="9" fill={C.orange} />
        <ellipse cx="80" cy="68" rx="18" ry="24" fill={C.orange} />
        <line x1="80" y1="48" x2="80" y2="91" stroke={DARK} strokeWidth="3" />
      </g>
      <circle cx="113" cy="96" r="14" fill={C.green} />
      <path d="M106 96 L111 101 L120 90" fill="none" stroke={DARK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <Label text="BUG FIXED" color={C.orange} size={19} />
    </>,
  },
  help: {
    color: C.yellow,
    draw: () => <>
      <Frame color={C.yellow} />
      <g className="cps-bob">
        <path d="M40 30 h80 a12 12 0 0 1 12 12 v38 a12 12 0 0 1 -12 12 h-46 l-16 14 v-14 h-18 a12 12 0 0 1 -12 -12 v-38 a12 12 0 0 1 12 -12 z" fill="#1a1606" stroke={C.yellow} strokeWidth="4" strokeLinejoin="round" />
        <text x="80" y="80" textAnchor="middle" fontFamily={FONT} fontSize="48" fontWeight="bold" fill={C.yellow}>?</text>
      </g>
      <Label text="HELP!" color={C.yellow} size={22} />
    </>,
  },
  'on-fire': {
    color: C.orange,
    draw: () => <>
      <Frame color={C.orange} />
      <g className="cps-flicker">
        <path d="M80 20 C92 38 110 50 106 76 C103 96 92 104 80 104 C66 104 54 96 54 78 C54 62 64 56 68 42 C74 52 78 56 80 20 Z" fill="#ff4d2b" />
        <path d="M80 54 C87 64 95 70 93 84 C91 96 85 100 80 100 C73 100 67 95 67 86 C67 77 73 74 75 66 C78 70 80 72 80 54 Z" fill={C.yellow} />
      </g>
      <Label text="ON FIRE" color={C.orange} size={21} />
    </>,
  },
  'level-up': {
    color: C.gold,
    draw: () => <>
      <Frame color={C.gold} />
      <polygon className="cps-pop" points="80,26 88.2,46.7 110.4,48.1 93.3,62.3 98.8,83.9 80,72 61.2,83.9 66.7,62.3 49.6,48.1 71.8,46.7" fill={C.gold} stroke={C.cream} strokeWidth="2" strokeLinejoin="round" />
      <Sparkle x={38} y={34} s={8} color={C.cream} />
      <Sparkle x={124} y={30} s={6} color={C.cream} delay="0.5s" />
      <Sparkle x={124} y={96} s={5} color={C.cream} delay="0.9s" />
      <Label text="LEVEL UP" color={C.gold} />
    </>,
  },
  gg: {
    color: C.purple,
    draw: () => <>
      <Frame color={C.purple} />
      <text className="cps-glow" x="80" y="92" textAnchor="middle" fontFamily={FONT} fontSize="66" fontWeight="bold" fill="#e7d4ff" stroke={C.purple} strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">GG</text>
      <Label text="GOOD GAME" color="#e7d4ff" size={16} />
    </>,
  },
  thinking: {
    color: C.blue,
    draw: () => <>
      <Frame color={C.blue} />
      <ellipse cx="82" cy="54" rx="42" ry="28" fill="#061a2b" stroke={C.blue} strokeWidth="4" />
      <circle cx="52" cy="92" r="7" fill="#061a2b" stroke={C.blue} strokeWidth="3" />
      <circle cx="40" cy="105" r="4" fill={C.blue} />
      <circle className="cps-dot" cx="66" cy="54" r="6" fill={C.blue} />
      <circle className="cps-dot" style={{ animationDelay: '0.2s' }} cx="82" cy="54" r="6" fill={C.blue} />
      <circle className="cps-dot" style={{ animationDelay: '0.4s' }} cx="98" cy="54" r="6" fill={C.blue} />
      <Label text="THINKING" color={C.blue} size={19} />
    </>,
  },
  'coffee-break': {
    color: C.gold,
    draw: () => <>
      <Frame color={C.gold} />
      {[66, 80, 94].map((x, i) => (
        <path key={x} className="cps-rise" style={{ animationDelay: `${i * 0.6}s` }} d={`M${x} ${i === 1 ? 50 : 52} c-6 -7 6 -11 0 -19`} stroke={C.cream} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      ))}
      <path d="M52 58 h50 v18 a20 20 0 0 1 -20 20 h-10 a20 20 0 0 1 -20 -20 z" fill="#2b1a0c" stroke={C.gold} strokeWidth="4" strokeLinejoin="round" />
      <path d="M102 64 h6 a9 9 0 0 1 0 18 h-7" fill="none" stroke={C.gold} strokeWidth="4" />
      <path d="M46 104 h62" stroke={C.gold} strokeWidth="4" strokeLinecap="round" />
      <Label text="COFFEE BREAK" color={C.gold} size={15} />
    </>,
  },
  deployed: {
    color: C.pink,
    draw: () => <>
      <Frame color={C.pink} />
      <g className="cps-bob">
        <path className="cps-flicker" d="M71 84 Q80 112 89 84 Z" fill={C.gold} />
        <path d="M64 68 L51 90 L66 84 Z" fill={C.pink} />
        <path d="M96 68 L109 90 L94 84 Z" fill={C.pink} />
        <path d="M80 20 C95 32 99 54 96 84 L64 84 C61 54 65 32 80 20 Z" fill="#1c0a16" stroke={C.pink} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="80" cy="50" r="8" fill={C.cyan} stroke="#e7f9ff" strokeWidth="2" />
      </g>
      <Label text="DEPLOYED" color={C.pink} />
    </>,
  },
  'great-job': {
    color: C.gold,
    draw: () => <>
      <Frame color={C.gold} />
      <g className="cps-bob">
        <path d="M58 28 h44 v16 a22 22 0 0 1 -44 0 z" fill={C.gold} />
        <path d="M58 34 h-10 a10 10 0 0 0 12 18" fill="none" stroke={C.gold} strokeWidth="4" />
        <path d="M102 34 h10 a10 10 0 0 1 -12 18" fill="none" stroke={C.gold} strokeWidth="4" />
        <rect x="75" y="64" width="10" height="14" fill={C.gold} />
        <rect x="62" y="78" width="36" height="10" rx="3" fill={C.gold} />
        <polygon points="80,34 82.1,39.2 87.6,39.5 83.3,43.1 84.7,48.5 80,45.5 75.3,48.5 76.7,43.1 72.4,39.5 77.9,39.2" fill={DARK} />
      </g>
      <Sparkle x={36} y={30} s={7} color={C.cream} delay="0.3s" />
      <Sparkle x={126} y={84} s={6} color={C.cream} delay="0.8s" />
      <Label text="GREAT JOB" color={C.gold} size={19} />
    </>,
  },
  'thank-you': {
    color: C.red,
    draw: () => <>
      <Frame color={C.red} />
      <path className="cps-beat" d="M80 98 C44 76 42 44 63 37 C72 34 78 39 80 46 C82 39 88 34 97 37 C118 44 116 76 80 98 Z" fill={C.red} stroke="#ffd0d9" strokeWidth="2" />
      <Label text="THANK YOU" color={C.red} size={18} />
    </>,
  },
  brb: {
    color: C.blue,
    draw: () => <>
      <Frame color={C.blue} />
      <circle cx="80" cy="60" r="32" fill="#061a2b" stroke={C.blue} strokeWidth="5" />
      <g stroke={C.blue} strokeWidth="3" strokeLinecap="round">
        <line x1="80" y1="33" x2="80" y2="38" /><line x1="107" y1="60" x2="102" y2="60" /><line x1="80" y1="87" x2="80" y2="82" /><line x1="53" y1="60" x2="58" y2="60" />
      </g>
      <line x1="80" y1="60" x2="80" y2="44" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
      <line className="cps-spin" style={{ transformOrigin: '80px 60px', transformBox: 'view-box' }} x1="80" y1="60" x2="99" y2="60" stroke="#e7f3ff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="60" r="4" fill="#e7f3ff" />
      <Label text="BRB" color={C.blue} y={134} size={26} />
    </>,
  },
  'missing-semicolon': {
    color: C.yellow,
    draw: () => <>
      <Frame color={C.yellow} />
      <text className="cps-shake" x="80" y="98" textAnchor="middle" fontFamily={FONT} fontSize="86" fontWeight="bold" fill={C.yellow}>;</text>
      <circle cx="114" cy="40" r="13" fill="#ff4d4d" />
      <text x="114" y="47" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="bold" fill="#fff">!</text>
      <Label text="MISSING ;" color={C.yellow} size={18} />
    </>,
  },
  yalla: {
    color: C.green,
    draw: () => <>
      <Frame color={C.green} />
      <g stroke={C.green} strokeWidth="4" strokeLinecap="round">
        <line className="cps-speed" x1="26" y1="58" x2="40" y2="58" />
        <line className="cps-speed" style={{ animationDelay: '0.25s' }} x1="22" y1="69" x2="38" y2="69" />
        <line className="cps-speed" style={{ animationDelay: '0.5s' }} x1="28" y1="80" x2="40" y2="80" />
      </g>
      <text className="cps-pop" x="92" y="79" textAnchor="middle" fontFamily={FONT} fontSize="27" fontWeight="bold" fontStyle="italic" fill={C.green} stroke="#c9ffe6" strokeWidth="1">YALLA!</text>
      <Label text="LET'S GO" color="#c9ffe6" size={16} />
    </>,
  },
  bravo: {
    color: C.gold,
    draw: () => <>
      <Frame color={C.gold} />
      <text className="cps-pop" x="80" y="80" textAnchor="middle" fontFamily={FONT} fontSize="32" fontWeight="bold" fill={C.gold} stroke={C.cream} strokeWidth="1">BRAVO!</text>
      <Sparkle x={34} y={36} s={8} color={C.cream} />
      <Sparkle x={126} y={38} s={7} color={C.cream} delay="0.4s" />
      <Sparkle x={122} y={100} s={6} color={C.cream} delay="0.8s" />
      <Sparkle x={38} y={100} s={5} color={C.cream} delay="1.1s" />
      <Label text="WELL DONE" color={C.cream} size={16} />
    </>,
  },
}

export default function Sticker({ id, size = 120 }: { id: string; size?: number }) {
  const sticker = DRAWINGS[id]
  if (!sticker) return <span style={{ fontSize: '12px', opacity: 0.7 }}>[sticker: {id}]</span>
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} role="img" aria-label={stickerLabel(id)}
      style={{ display: 'block', overflow: 'visible', filter: `drop-shadow(0 0 ${size > 80 ? 6 : 3}px ${sticker.color}66)` }}>
      {sticker.draw()}
    </svg>
  )
}
