import { useEffect, useMemo, type CSSProperties } from 'react'
import { PATH_CARDS, PATH_COLORS } from '../data/landing'
import { linkTo } from '../lib/router'
import EduBot, { type Mood } from './EduBot'
import HeroDemo from './HeroDemo'
import PathIcon from './PathIcon'

const CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ'

// What each path builds, for the line that keeps changing under the title.
const BUILDS = [
  ['javascript', 'a website people love'], ['csharp', 'a game with 100 levels'], ['python', 'an AI that learns'], ['kotlin', 'an Android app'],
  ['cybersecurity', 'a safer internet'], ['swift', 'an iPhone app'], ['cpp', 'a robot that moves'],
]

// The third item is the movement of the icon (the cps-* classes in index.css).
const FEATURES = [
  ['>_', 'Run code in the browser', 'cps-glow', 'JavaScript, Python and web pages, with nothing to install.'],
  ['?', 'A tutor that never gets tired', 'cps-wiggle', 'EduBot explains, hints and checks your code. English, Arabic or Franco.'],
  ['↻', 'Practice that sticks', 'cps-spin', 'Short daily practice brings back what you are about to forget.'],
  ['▲', 'See yourself improve', 'cps-bob', 'XP, streaks, daily goals, badges and certificates anyone can verify.'],
  ['◇', 'Interview training', 'cps-beat', 'Mock interviews with a scorecard and model answers.'],
  ['▦', 'Made for classrooms', 'cps-pop', 'Teachers create classes, AI-written assignments and see who needs help.'],
]

const STEPS: [string, string, Mood, string][] = [
  ['01', 'Chat with EduBot', 'idle', 'A few plain questions about what excites you. No experience needed.'],
  ['02', 'Get your path', 'thinking', 'One field and one first language, with the reasons why.'],
  ['03', 'Learn by doing', 'happy', 'Short lessons, a quiz, then real code that gets checked.'],
]

// A card's color, and its place in the row: cards in a row come in one after the other.
const card = (i: number, perRow: number, color = '#00fff7') => ({ '--i': i % perRow, '--c': color }) as CSSProperties

// The falling characters behind the page.
function Rain() {
  const columns = useMemo(() => Array.from({ length: 25 }, (_, i) => {
    // A fixed pattern per column: looks random, but stays the same between renders.
    const seed = (n: number) => ((i + 1) * 7919 * (n + 1)) % 997 / 997
    return {
      left: `${i * 4.2}%`, duration: `${3 + seed(1) * 5}s`, delay: `${-seed(2) * 8}s`,
      text: Array.from({ length: 12 }, (_, j) => CHARS[Math.floor(seed(j + 3) * CHARS.length)]).join('\n'),
    }
  }), [])
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {columns.map(c => (
        <div key={c.left} className="ld-rain" style={{ left: c.left, animationDuration: c.duration, animationDelay: c.delay }}>{c.text}</div>
      ))}
    </div>
  )
}

export default function Landing() {
  // Pictures that are not on the screen stand still, which saves battery.
  useEffect(() => {
    const watch = new IntersectionObserver(list => list.forEach(e => e.target.toggleAttribute('data-away', !e.isIntersecting)))
    document.querySelectorAll('.ld-card, .ld-hero, .ld-end').forEach(el => watch.observe(el))
    return () => watch.disconnect()
  }, [])

  return (
    <div className="ld">
      <style>{`
        .ld { background:#050d12; min-height:100vh; font-family:'Share Tech Mono',monospace; color:#00fff7; overflow-x:hidden; }
        html:has(.ld) { scroll-behavior:smooth; }
        .ld-rain { position:absolute; top:0; font-size:13px; line-height:1.5; white-space:pre; color:transparent; background:linear-gradient(transparent, #00fff726 75%, #00fff755); -webkit-background-clip:text; background-clip:text; animation:ld-fall linear infinite; }
        @keyframes ld-fall { 0%{transform:translateY(-100%);opacity:1} 70%{opacity:1} 100%{transform:translateY(105vh);opacity:0} }
        @keyframes ld-flicker { 0%,100%{opacity:1} 92%{opacity:.95} 93%{opacity:.6} 94%{opacity:1} }
        .ld-wrap { position:relative; max-width:1180px; margin:0 auto; padding:0 32px; }
        .ld-nav { display:flex; justify-content:space-between; align-items:center; gap:16px; padding:18px 0; border-bottom:1px solid #00fff733; }
        .ld-links { display:flex; gap:22px; align-items:center; }
        .ld-links a { color:#7cc4ff; font-size:13px; letter-spacing:1px; text-decoration:none; }
        .ld-links a:hover { color:#00fff7; text-decoration:underline; }
        .ld-hero { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.04fr); gap:52px; align-items:center; padding:84px 0 64px; }
        .ld-hero h1 { font-size:clamp(34px,7vw,58px); letter-spacing:4px; line-height:1.1; margin:16px 0 14px; font-weight:normal; text-shadow:0 0 30px #00fff766; animation:ld-flicker 6s infinite; }
        .ld-cta { display:flex; gap:14px; flex-wrap:wrap; margin-top:28px; }
        .ld-builds { height:34px; overflow:hidden; margin-bottom:16px; font-size:clamp(19px,2.4vw,23px); line-height:34px; letter-spacing:1px; }
        .ld-builds div { animation:ld-builds 17.5s cubic-bezier(.7,0,.2,1) infinite; }
        .ld-builds span { display:block; height:34px; white-space:nowrap; }
        @keyframes ld-builds { 0%,10%{transform:none} 14.3%,24.3%{transform:translateY(-12.5%)} 28.6%,38.6%{transform:translateY(-25%)} 42.9%,52.9%{transform:translateY(-37.5%)} 57.1%,67.1%{transform:translateY(-50%)} 71.4%,81.4%{transform:translateY(-62.5%)} 85.7%,95.7%{transform:translateY(-75%)} 100%{transform:translateY(-87.5%)} }
        .ld-sub { color:#9fd0f5; font-size:15px; line-height:1.8; }
        .ld-kicker { color:#7cc4ff; font-size:13px; letter-spacing:3px; }
        .ld-btn { background:transparent; border:1px solid #00fff7; color:#00fff7; padding:14px 18px; font:inherit; font-size:14px; letter-spacing:1.5px; text-decoration:none; display:inline-block; transition:transform .18s, box-shadow .18s, background .18s; }
        .ld-btn:hover { background:#00fff720; transform:translateY(-3px); box-shadow:0 8px 24px #00fff733; }
        .ld-btn:active { transform:scale(.97); }
        .ld-btn.main { background:#08302f; }
        .ld-btn.main:hover { box-shadow:0 8px 34px #00fff766; }
        .ld-btn.alt { border-color:#7cc4ff; color:#7cc4ff; }
        .ld-section { padding:44px 0; border-top:1px solid #00fff722; scroll-margin-top:12px; }
        .ld-section h2 { font-size:22px; letter-spacing:2px; font-weight:normal; margin:8px 0 24px; }
        .ld-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; }
        .ld-card { background:#070f18; border:1px solid #00fff72e; padding:20px; color:inherit; text-decoration:none; transition:transform .2s, border-color .2s, box-shadow .2s; }
        .ld-card:hover { border-color:var(--c); transform:translateY(-5px); box-shadow:0 12px 34px color-mix(in srgb, var(--c) 22%, transparent); }
        .ld-top { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; min-height:56px; }
        .ld-icon { display:inline-block; font-size:24px; line-height:1; }
        [data-still] .ld-rain { display:none; }
        [data-away] :is(svg *, .ld-icon, .ld-builds div), [data-away] .cp-shine::after { animation-play-state:paused !important; }
        /* Cards and titles come in while they scroll into view. Browsers without this just show them. */
        @supports (animation-timeline: view()) {
          :root:not([data-still]) .ld-section :is(h2, .ld-kicker, .ld-card) { animation:ld-in linear backwards; animation-timeline:view(); animation-range:entry calc(var(--i, 0) * 14%) entry calc(85% + var(--i, 0) * 25%); }
        }
        @keyframes ld-in { from { opacity:0; transform:translateY(46px) scale(.95); } }

        .ld-demo { position:relative; text-align:left; background:#060f17; border:1px solid #00fff755; box-shadow:0 0 60px #00fff71f; }
        .ld-peek { position:absolute; right:26px; top:-76px; }
        .ld-bar { display:flex; align-items:center; gap:7px; padding:9px 14px; border-bottom:1px solid #00fff72e; background:#040b10; color:#7cc4ff; font-size:12px; letter-spacing:1px; position:relative; }
        .ld-bar i { width:10px; height:10px; border-radius:50%; }
        .ld-bar span { margin-left:6px; }
        .ld-bar button { margin-left:auto; width:32px; height:24px; background:none; border:1px solid #7cc4ff66; color:#7cc4ff; font-size:12px; line-height:1; cursor:pointer; }
        .ld-bar button:hover { border-color:#00fff7; color:#00fff7; }
        .ld-play { height:372px; padding:16px; display:flex; flex-direction:column; align-items:flex-start; gap:10px; font-size:14px; line-height:1.6; overflow:hidden; }
        .ld-play > * { animation:cp-pop-in .35s ease-out; }
        .ld-say { max-width:86%; border:1px solid #00fff733; background:#0a1a24; padding:8px 13px; }
        .ld-say.me { align-self:flex-end; background:#0d2436; border-color:#7cc4ff66; color:#b9dcff; }
        .ld-code { width:100%; min-height:91px; border-left:3px solid; background:#02080d; color:#d9fbff; padding:11px 14px; font:inherit; white-space:pre-wrap; transition:border-color .3s; }
        .ld-out { color:#9fd0f5; }
        .ld-won { position:relative; width:100%; margin-top:auto; display:flex; justify-content:space-between; border:1px solid #00ff88; background:#00ff8818; color:#00ff88; padding:10px 14px; letter-spacing:1px; }
        .ld-won b { font-weight:normal; color:#ffd27a; }
        .ld-end { display:flex; flex-direction:column; align-items:center; gap:16px; text-align:center; }
        .ld-card h3 { font-size:16px; letter-spacing:1px; margin:10px 0 8px; font-weight:normal; }
        .ld-card p { color:#9fd0f5; font-size:14px; line-height:1.7; }
        .ld-tag { color:#7cc4ff; font-size:13px; letter-spacing:1px; }
        @media (max-width:980px) { .ld-hero{grid-template-columns:minmax(0,1fr); gap:96px; text-align:center} .ld-cta{justify-content:center} }
        @media (max-width:760px) { .ld-wrap{padding:0 18px} .ld-hero{padding:40px 0 44px} .ld-links a.sect{display:none} .ld-btn{width:100%; text-align:center} .ld-play{height:384px} .ld-rain:nth-child(even){display:none} }
      `}</style>
      <Rain />
      <div className="ld-wrap">
        <nav className="ld-nav" aria-label="Main">
          <div style={{ fontSize: '17px', letterSpacing: '3px' }}>CODE_PATH<span className="cp-cursor" /></div>
          <div className="ld-links">
            <a className="sect" href="#how">[ HOW IT WORKS ]</a>
            <a className="sect" href="#paths">[ PATHS ]</a>
            <a className="sect" href="#features">[ FEATURES ]</a>
            <a {...linkTo('/login')}>[ LOGIN ]</a>
          </div>
        </nav>

        <header className="ld-hero">
          <div>
            <div className="ld-kicker">&gt;&gt; FIND YOUR PROGRAMMING PATH</div>
            <h1>WHAT WILL<br />YOU BUILD?</h1>
            {/* The first one is there again at the end, so the line can start over unnoticed. */}
            <div className="ld-builds"><div>{[...BUILDS, BUILDS[0]].map(([id, text], i) => <span key={i} aria-hidden={i === BUILDS.length || undefined} style={{ color: PATH_COLORS[id] }}>&gt; {text}</span>)}</div></div>
            <p className="ld-sub">Chat with EduBot. Get your field and first language.<br />Then follow your own roadmap, from zero to real projects.</p>
            <div className="ld-cta">
              <a className="ld-btn main cp-shine" {...linkTo('/start')}>[ START_NOW ]</a>
              <a className="ld-btn" {...linkTo('/login')}>[ LOGIN ]</a>
              <a className="ld-btn alt" {...linkTo('/teachers')}>[ I'M A TEACHER ]</a>
            </div>
            <p className="ld-tag" style={{ marginTop: '20px' }}>Free · about 2 minutes · no experience needed</p>
          </div>
          <HeroDemo />
        </header>

        <section className="ld-section" id="how">
          <div className="ld-kicker">[ HOW IT WORKS ]</div>
          <h2>From "I don't know" to your first code</h2>
          <div className="ld-grid">
            {STEPS.map(([n, title, mood, text], i) => (
              <div className="ld-card" key={n} style={card(i, 3)}><div className="ld-top"><span className="ld-tag">{n}</span><EduBot size={58} mood={mood} /></div><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </section>

        <section className="ld-section" id="paths">
          <div className="ld-kicker">[ AVAILABLE PATHS ]</div>
          <h2>{PATH_CARDS.length} paths, 5 steps each</h2>
          <div className="ld-grid">
            {PATH_CARDS.map((p, i) => (
              <div className="ld-card" key={p.id} style={card(i, 4, PATH_COLORS[p.id])}><div className="ld-top"><span className="ld-tag">PATH_{String(i + 1).padStart(2, '0')}<br />{p.language}</span><PathIcon id={p.id} /></div><h3 style={{ color: PATH_COLORS[p.id] }}>{p.field}</h3><p>{p.desc}</p></div>
            ))}
            <a className="ld-card" {...linkTo('/start')} style={{ ...card(7, 4), borderColor: '#00fff788' }}><div className="ld-top"><span className="ld-tag">NOT SURE?</span><EduBot size={56} mood="thinking" /></div><h3>Let EduBot choose with you →</h3><p>Answer a few questions and get one clear recommendation.</p></a>
          </div>
        </section>

        <section className="ld-section" id="features">
          <div className="ld-kicker">[ FEATURES ]</div>
          <h2>Everything a beginner needs, in one place</h2>
          <div className="ld-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))' }}>
            {FEATURES.map(([icon, title, move, text], i) => (
              <div className="ld-card" key={title} style={card(i, 3)}><span aria-hidden="true" className={`ld-icon ${move}`}>{icon}</span><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </section>

        <footer className="ld-section ld-end">
          <EduBot size={96} mood="happy" />
          <p className="ld-sub">&gt;&gt; Pick your path. Build something real.</p>
          <a className="ld-btn main cp-shine" {...linkTo('/start')}>[ START_NOW ]</a>
          <p><a {...linkTo('/verify')} style={{ color: '#7cc4ff', fontSize: '13px' }}>Check a CodePath certificate</a></p>
        </footer>
      </div>
    </div>
  )
}
