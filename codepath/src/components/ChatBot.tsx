import { useEffect, useRef, useState } from 'react'
import { languages } from '../data/languages'
import { type ChatMessage, aiErrorText, streamEduBot } from '../lib/ai'

type Props = {
  onBack: () => void
  onComplete: (language: string) => Promise<void>
}

const VERDICT_RE = new RegExp(`VERDICT:\\s*(${Object.keys(languages).join('|')})\\b`, 'i')
const START: ChatMessage = { role: 'user', content: 'Start with a short terminal boot-up line, then ask your first question.' }

const verdictIn = (text: string) => text.match(VERDICT_RE)?.[1].toLowerCase() ?? null

// What the person sees: no verdict line (also not while it is still being written), and none of the
// markdown the model sometimes adds, because the chat shows plain text.
function clean(text: string) {
  return text
    .replace(VERDICT_RE, '')
    .replace(/\n\s*V(E(R(D(I(C(T(:\s*\w*)?)?)?)?)?)?)?$/, '')
    .replace(/^\s*```[a-z]*\s*$/gim, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// The conversation that finds someone's field and first language.
export default function ChatBot({ onBack, onComplete }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [partial, setPartial] = useState('') // the answer while it is being written
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const lastRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  // The latest verdict counts: EduBot may change its mind when the person disagrees.
  const verdict = messages.reduce<string | null>((v, m) => (m.role === 'assistant' ? verdictIn(m.content) ?? v : v), null)
  const path = verdict ? languages[verdict] : null

  async function ask(history: ChatMessage[]) {
    setLoading(true)
    setError('')
    setPartial('')
    try {
      const reply = await streamEduBot([START, ...history], setPartial)
      setMessages([...history, { role: 'assistant', content: reply }])
    } catch (e) {
      setError(aiErrorText(e, 'Connection failed.'))
    }
    setPartial('')
    setLoading(false)
  }

  // StrictMode runs effects twice in development; without this guard EduBot greets twice.
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    const timer = setTimeout(() => ask([]), 0)
    return () => { if (!started.current) clearTimeout(timer) }
  }, [])

  // Follow the conversation down, but show a recommendation from its first line.
  const recommending = verdict !== null && !loading && messages.at(-1)?.role === 'assistant'
  useEffect(() => {
    if (recommending) lastRef.current?.scrollIntoView({ block: 'start' })
    else bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, loading, partial, recommending])

  async function accept() {
    if (!verdict || saving) return
    setSaving(true)
    setError('')
    try {
      await onComplete(verdict)
    } catch (e) {
      setError(`[ ERROR ] ${(e as Error).message}`)
      setSaving(false)
    }
  }

  function send() {
    if (loading) return
    const text = input.trim()
    if (!text) { accept(); return }
    const history: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(history)
    setInput('')
    ask(history)
  }

  const bubble = (role: 'user' | 'assistant', text: string, key: string | number) => (
    <div key={key} ref={key === messages.length - 1 ? lastRef : undefined} className={`eb-msg ${role}`}>
      <div className="eb-who">{role === 'user' ? '[ YOU ]' : '[ EDUBOT ]'}</div>
      <div className="eb-text" dir="auto">{text}</div>
    </div>
  )

  return (
    <main className="eb">
      <style>{`
        .eb { background:#050d12; height:100vh; height:100dvh; font-family:'Share Tech Mono',monospace; display:flex; flex-direction:column; color:#00fff7; }
        .eb-pad { padding-left:max(18px, calc(50vw - 480px)); padding-right:max(18px, calc(50vw - 480px)); }
        .eb-msg { display:flex; flex-direction:column; gap:4px; align-items:flex-start; }
        .eb-msg.user { align-items:flex-end; }
        .eb-who { color:#7cc4ff; font-size:12px; letter-spacing:2px; }
        .eb-text { background:#071219; border:1px solid #00fff733; padding:14px 18px; font-size:15px; line-height:1.75; max-width:min(680px, 92%); white-space:pre-wrap; overflow-wrap:anywhere; }
        .eb-msg.user .eb-text { background:#0a1f2e; border-color:#7cc4ff66; color:#9fd0f5; }
        .eb-sub { color:#7cc4ff; font-size:13px; letter-spacing:1px; }
        .eb-line { font-size:14px; line-height:1.5; margin:5px 0; }
      `}</style>

      <nav className="eb-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', paddingBottom: '14px', borderBottom: '1px solid #00fff733' }}>
        <div style={{ fontSize: '17px', letterSpacing: '2px' }}>CODE_PATH <span className="eb-sub">// EduBot</span></div>
        <button className="cp-btn" onClick={onBack} style={{ borderColor: '#7cc4ff', color: '#7cc4ff' }}>[ BACK ]</button>
      </nav>

      <div className="eb-pad" style={{ flex: 1, overflowY: 'auto', paddingTop: '24px', paddingBottom: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {messages.map((m, i) => bubble(m.role, m.role === 'assistant' ? clean(m.content) : m.content, i))}
        {loading && bubble('assistant', clean(partial) || 'THINKING...', 'loading')}
        {error && (
          <div role="alert" style={{ color: '#ff6b6b', fontSize: '14px' }}>
            {error} {!loading && !saving && messages.at(-1)?.role !== 'assistant' && <button className="cp-btn small" style={{ marginLeft: '10px' }} onClick={() => ask(messages)}>TRY AGAIN</button>}
          </div>
        )}

        {path && !loading && (
          <section style={{ border: '1px solid #00fff788', background: '#071219', padding: '22px' }} aria-label="Your path">
            <div className="eb-sub">[ YOUR PATH ]</div>
            <div style={{ fontSize: '24px', letterSpacing: '2px', margin: '6px 0' }}>{path.emoji} {path.field.toUpperCase()}</div>
            <div className="eb-line" style={{ marginBottom: '16px' }}><span className="eb-sub">First language:</span> {path.firstLanguage}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div><div className="eb-sub">YOU WILL BE ABLE TO BUILD</div>{path.builds.map(b => <div key={b} className="eb-line">&gt; {b}</div>)}</div>
              <div><div className="eb-sub">WHERE IT CAN LEAD</div>{path.careers.map(c => <div key={c} className="eb-line">&gt; {c}</div>)}</div>
            </div>
            <div className="eb-sub">YOUR ROADMAP</div>
            {path.steps.map((step, i) => (
              <div key={step.name} className="eb-line"><span className="eb-sub">{String(i + 1).padStart(2, '0')}</span> {step.name} <span className="eb-sub">// {step.detail}</span></div>
            ))}
            <button className="cp-btn" onClick={accept} disabled={saving} style={{ marginTop: '20px', width: '100%', background: '#00fff720', borderColor: '#00fff7', color: '#00fff7', padding: '14px', fontSize: '14px', letterSpacing: '2px' }}>
              {saving ? 'SAVING...' : '[ ACCEPT THIS PATH ]'}
            </button>
            <div className="eb-sub" style={{ marginTop: '12px', textAlign: 'center' }}>Not convinced? Tell EduBot why below and it will reconsider.</div>
          </section>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="eb-pad" onSubmit={e => { e.preventDefault(); send() }} style={{ paddingTop: '14px', paddingBottom: 'calc(14px + env(safe-area-inset-bottom))', borderTop: '1px solid #00fff733', display: 'flex', gap: '10px' }}>
        <input className="cp-input" dir="auto" aria-label="Your answer" value={input} maxLength={1500} onChange={e => setInput(e.target.value)}
          placeholder={verdict ? 'ask, or disagree...' : 'type your answer...'} />
        <button className="cp-btn" disabled={loading || saving || (!verdict && !input.trim())} style={{ borderColor: '#00fff7', color: '#00fff7', background: verdict ? '#00fff720' : 'transparent' }}>
          {verdict && !input.trim() ? 'ACCEPT' : 'SEND'}
        </button>
      </form>
    </main>
  )
}
