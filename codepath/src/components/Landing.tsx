import { useMemo } from 'react'
import { PATH_CARDS } from '../data/landing'
import { linkTo } from '../lib/router'

const CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ'

const FEATURES = [
  ['>_', 'Run code in the browser', 'JavaScript, Python and web pages, with nothing to install.'],
  ['?', 'A tutor that never gets tired', 'EduBot explains, hints and checks your code. English, Arabic or Franco.'],
  ['↻', 'Practice that sticks', 'Short daily practice brings back what you are about to forget.'],
  ['▲', 'See yourself improve', 'XP, streaks, daily goals, badges and certificates anyone can verify.'],
  ['◇', 'Interview training', 'Mock interviews with a scorecard and model answers.'],
  ['▦', 'Made for classrooms', 'Teachers create classes, AI-written assignments and see who needs help.'],
]

const STEPS = [
  ['01', 'Chat with EduBot', 'A few plain questions about what excites you. No experience needed.'],
  ['02', 'Get your path', 'One field and one first language, with the reasons why.'],
  ['03', 'Learn by doing', 'Short lessons, a quiz, then real code that gets checked.'],
]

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
  return (
    <div className="ld">
      <style>{`
        .ld { background:#050d12; min-height:100vh; font-family:'Share Tech Mono',monospace; color:#00fff7; overflow-x:hidden; }
        .ld-rain { position:absolute; top:0; color:#00fff722; font-size:12px; line-height:1.5; white-space:pre; animation:ld-fall linear infinite; }
        @keyframes ld-fall { 0%{transform:translateY(-100%);opacity:1} 100%{transform:translateY(1000%);opacity:0} }
        @keyframes ld-flicker { 0%,100%{opacity:1} 92%{opacity:.95} 93%{opacity:.6} 94%{opacity:1} }
        .ld-wrap { position:relative; max-width:1180px; margin:0 auto; padding:0 32px; }
        .ld-nav { display:flex; justify-content:space-between; align-items:center; gap:16px; padding:18px 0; border-bottom:1px solid #00fff733; }
        .ld-links { display:flex; gap:22px; align-items:center; }
        .ld-links a { color:#7cc4ff; font-size:13px; letter-spacing:1px; text-decoration:none; }
        .ld-links a:hover { color:#00fff7; text-decoration:underline; }
        .ld-hero { text-align:center; padding:72px 0 56px; }
        .ld-hero h1 { font-size:clamp(34px,7vw,56px); letter-spacing:4px; line-height:1.1; margin:18px 0 20px; font-weight:normal; text-shadow:0 0 30px #00fff744; animation:ld-flicker 6s infinite; }
        .ld-sub { color:#9fd0f5; font-size:15px; line-height:1.8; }
        .ld-kicker { color:#7cc4ff; font-size:13px; letter-spacing:3px; }
        .ld-btn { background:transparent; border:1px solid #00fff7; color:#00fff7; padding:14px 30px; font:inherit; font-size:14px; letter-spacing:2px; text-decoration:none; display:inline-block; }
        .ld-btn:hover { background:#00fff720; }
        .ld-btn.main { background:#00fff71f; }
        .ld-btn.alt { border-color:#7cc4ff; color:#7cc4ff; }
        .ld-section { padding:44px 0; border-top:1px solid #00fff722; scroll-margin-top:12px; }
        .ld-section h2 { font-size:22px; letter-spacing:2px; font-weight:normal; margin:8px 0 24px; }
        .ld-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; }
        .ld-card { background:#070f18; border:1px solid #00fff72e; padding:20px; color:inherit; text-decoration:none; }
        .ld-card:hover { border-color:#00fff788; }
        .ld-card h3 { font-size:16px; letter-spacing:1px; margin:10px 0 8px; font-weight:normal; }
        .ld-card p { color:#9fd0f5; font-size:14px; line-height:1.7; }
        .ld-tag { color:#7cc4ff; font-size:13px; letter-spacing:1px; }
        @media (max-width:760px) { .ld-wrap{padding:0 18px} .ld-hero{padding:44px 0 36px} .ld-links a.sect{display:none} .ld-btn{width:100%; text-align:center} }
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
          <div className="ld-kicker">&gt;&gt; FIND YOUR PROGRAMMING PATH</div>
          <h1>WHAT WILL<br />YOU BUILD?</h1>
          <p className="ld-sub">Chat with EduBot. Get your field and first language.<br />Then follow your own roadmap, from zero to real projects.</p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '34px' }}>
            <a className="ld-btn main" {...linkTo('/start')}>[ START_NOW ]</a>
            <a className="ld-btn" {...linkTo('/login')}>[ LOGIN ]</a>
            <a className="ld-btn alt" {...linkTo('/teachers')}>[ I'M A TEACHER ]</a>
          </div>
          <p className="ld-tag" style={{ marginTop: '22px' }}>Free · about 2 minutes · no experience needed</p>
        </header>

        <section className="ld-section" id="how">
          <div className="ld-kicker">[ HOW IT WORKS ]</div>
          <h2>From "I don't know" to your first code</h2>
          <div className="ld-grid">
            {STEPS.map(([n, title, text]) => (
              <div className="ld-card" key={n}><span className="ld-tag">{n}</span><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </section>

        <section className="ld-section" id="paths">
          <div className="ld-kicker">[ AVAILABLE PATHS ]</div>
          <h2>{PATH_CARDS.length} paths, 5 steps each</h2>
          <div className="ld-grid">
            {PATH_CARDS.map((p, i) => (
              <div className="ld-card" key={p.id}><span className="ld-tag">PATH_{String(i + 1).padStart(2, '0')} // {p.language}</span><h3>{p.field}</h3><p>{p.desc}</p></div>
            ))}
            <a className="ld-card" {...linkTo('/start')} style={{ borderColor: '#00fff788' }}><span className="ld-tag">NOT SURE?</span><h3>Let EduBot choose with you →</h3><p>Answer a few questions and get one clear recommendation.</p></a>
          </div>
        </section>

        <section className="ld-section" id="features">
          <div className="ld-kicker">[ FEATURES ]</div>
          <h2>Everything a beginner needs, in one place</h2>
          <div className="ld-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))' }}>
            {FEATURES.map(([icon, title, text]) => (
              <div className="ld-card" key={title}><span aria-hidden="true" style={{ fontSize: '20px' }}>{icon}</span><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </section>

        <footer className="ld-section" style={{ textAlign: 'center' }}>
          <p className="ld-sub">&gt;&gt; Pick your path. Build something real.</p>
          <p style={{ marginTop: '14px' }}><a {...linkTo('/verify')} style={{ color: '#7cc4ff', fontSize: '13px' }}>Check a CodePath certificate</a></p>
        </footer>
      </div>
    </div>
  )
}
