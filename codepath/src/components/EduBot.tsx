export type Mood = 'idle' | 'thinking' | 'happy' | 'oops'

const EYES: Record<Mood, string> = {
  idle: 'M39 43v9M61 43v9',
  thinking: 'M42 40v7M64 40v7',
  happy: 'M33 50q6 -9 12 0M55 50q6 -9 12 0',
  oops: 'M35 42l8 5l-8 5M65 42l-8 5l8 5',
}
const MOUTH: Record<Mood, string> = { idle: 'M43 59q7 6 14 0', thinking: 'M46 60h8', happy: 'M42 57q8 13 16 0z', oops: 'M42 61q4 -4 8 0t8 0' }

// EduBot's face, in the color of the text around it. It floats, blinks and looks around by itself
// (the .bot classes in index.css). Decoration only: the words next to it always say the same.
export default function EduBot({ size = 48, mood = 'idle' }: { size?: number; mood?: Mood }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`bot ${mood}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="50" cy="94" rx="20" ry="3" fill="currentColor" stroke="none" opacity="0.22" />
      <g className="bot-body">
        <path d="M50 22V13" />
        <circle className="bot-lamp" cx="50" cy="9" r="5" fill="#ffb02e" stroke="none" />
        <path d="M9 44v14M91 44v14" strokeWidth="7" />
        <rect x="15" y="22" width="70" height="58" rx="20" fill="#0a1a24" />
        <rect x="24" y="31" width="52" height="40" rx="12" fill="#02080d" stroke="none" />
        <path className="bot-eyes" d={EYES[mood]} strokeWidth={mood === 'happy' || mood === 'oops' ? 5 : 9} />
        <path d={MOUTH[mood]} fill={mood === 'happy' ? 'currentColor' : undefined} />
      </g>
    </svg>
  )
}

export const Loading = () => <div className="cp-late" role="status"><Thinking>Loading</Thinking></div>
export const Splash = () => <div className="cp-splash"><Thinking>LOADING CODEPATH</Thinking></div>

// Shown while EduBot works on an answer.
export function Thinking({ children = 'EduBot is thinking' }: { children?: string }) {
  return (
    <span className="cp-thinking"><EduBot size={30} mood="thinking" />
      <span>{children}{[0, 1, 2].map(i => <i key={i} className="cps-dot" style={{ animationDelay: `${i * 0.2}s` }}>.</i>)}</span>
    </span>
  )
}
