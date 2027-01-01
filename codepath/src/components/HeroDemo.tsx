import { useEffect, useRef, useState } from 'react'
import { LAST_LINE, STORIES, after, type Moment } from '../data/demo'
import { PATH_COLORS } from '../data/landing'
import { applyMotion, moving } from '../lib/motion'
import Burst from './Burst'
import EduBot, { type Mood } from './EduBot'

const MOODS: Mood[] = ['idle', 'thinking', 'happy', 'idle', 'idle', 'happy']

// Strings, keywords and numbers in color, like in an editor.
const colored = (code: string) => code.split(/("[^"\n]*"?|\b(?:for|int|const)\b|\b\d+\b)/).map((part, i) => (
  i % 2 ? <span key={i} style={{ color: part[0] === '"' ? '#7dffb8' : /\d/.test(part) ? '#ffd27a' : '#ff8fc7' }}>{part}</span> : part
))

// How CodePath works, playing by itself in the hero. Its button pauses everything that moves on the site.
export default function HeroDemo() {
  const [on, setOn] = useState(moving)
  const [now, setNow] = useState<Moment>({ story: 0, line: on ? 0 : LAST_LINE, chars: 0 })
  const box = useRef<HTMLDivElement>(null)
  const { line, chars } = now
  const story = STORIES[now.story]

  useEffect(() => {
    if (!on) return
    const [next, wait] = after(now)
    // Scrolled past (Landing marks what is off the screen): stay at this moment and look again later.
    const away = box.current?.closest('[data-away]')
    const timer = setTimeout(() => setNow(away ? { ...now } : next), away ? 500 : wait)
    return () => clearTimeout(timer)
  }, [now, on])

  function toggle() {
    applyMotion(on ? 'off' : 'on')
    setOn(!on)
  }

  return (
    <div className="ld-demo" ref={box}>
      <div className="ld-peek"><EduBot size={92} mood={MOODS[line]} /></div>
      <div className="ld-bar">
        {['#ff5f57', '#ffbd2e', '#28c840'].map(c => <i key={c} style={{ background: c }} />)}
        <span>codepath</span>
        <button onClick={toggle} aria-label={on ? 'Pause all animations' : 'Play the animations'} title={on ? 'Pause all animations' : 'Play the animations'}>{on ? '❚❚' : '▶'}</button>
      </div>
      <p className="cp-sr">EduBot asks what you enjoy, suggests one path, and you write and run your first code.</p>
      <div className="ld-play" aria-hidden="true" key={now.story}>
        <div className="ld-say">What do you enjoy?</div>
        {line >= 1 && <div className="ld-say me">{line > 1 ? story.likes : story.likes.slice(0, chars)}{line === 1 && <span className="cp-cursor" />}</div>}
        {line >= 2 && <div className="ld-say">{story.answer}</div>}
        {line >= 3 && <pre className="ld-code" style={{ borderColor: PATH_COLORS[story.path] }}>{colored(line > 3 ? story.code : story.code.slice(0, chars))}{line === 3 && <span className="cp-cursor" />}</pre>}
        {line >= 4 && <div className="ld-out">&gt; {story.prints}</div>}
        {line >= LAST_LINE && <div className="ld-won">✓ LEVEL COMPLETE <b>+50 XP</b><Burst /></div>}
      </div>
    </div>
  )
}
