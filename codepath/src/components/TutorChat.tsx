import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { aiErrorText, streamAI, type ChatMessage } from '../lib/ai'
import EduBot, { Thinking } from './EduBot'
import RichText from './RichText'

export type TutorHandle = { ask: (question: string) => void }

type Props = {
  ref?: Ref<TutorHandle> // lets the page around it ask something, e.g. about an error
  topic: string
  system: () => string // EduBot's instructions, made when a question is sent so they hold the latest code
  hello: string
  onAsked?: () => void
}

const MAX_HISTORY = 16 // keeps requests well inside the server's limits
const MAX_QUESTION = 1500

// The ASK EDUBOT button and its chat window. Answers appear while they are being written.
export default function TutorChat({ ref, topic, system, hello, onAsked }: Props) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [partial, setPartial] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }) }, [messages, partial, loading, open])

  useImperativeHandle(ref, () => ({ ask: question => { setOpen(true); send(question) } }))

  async function send(text = input) {
    const question = text.trim().slice(0, MAX_QUESTION)
    if (!question || loading) return
    const history: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(history)
    setInput('')
    setLoading(true)
    setError('')
    try {
      const reply = await streamAI(system(), history.slice(-MAX_HISTORY), 600, setPartial)
      setMessages([...history, { role: 'assistant', content: reply.trim() }])
      onAsked?.()
    } catch (e) {
      setError(aiErrorText(e, 'EduBot could not answer. Try again.'))
      setMessages(messages) // drop the unanswered question so it can be sent again
      setInput(question)
    }
    setPartial('')
    setLoading(false)
  }

  if (!open) return <button className="cp-fab" onClick={() => setOpen(true)}><EduBot size={28} />ASK EDUBOT</button>

  return (
    <div className="cp-tutor" role="dialog" aria-label="Ask EduBot" onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
        <EduBot size={38} mood={loading ? 'thinking' : error ? 'oops' : 'idle'} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: 'var(--primary)', letterSpacing: '1.5px' }}>ASK EDUBOT</div>
          <div className="cp-muted" style={{ fontSize: '12px' }}>{topic} · English, عربي or Franco</div>
        </div>
        <button className="cp-btn small" onClick={() => setOpen(false)} aria-label="Close">✕</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }} role="log" aria-label="Conversation">
        {messages.length === 0 && <div className="cp-muted" style={{ whiteSpace: 'pre-line' }}>{hello}</div>}
        {messages.map((m, i) => (
          <div key={i} className={`cp-bubble ${m.role === 'user' ? 'me' : ''}`}>
            <span className="cp-sr">{m.role === 'user' ? 'You:' : 'EduBot:'}</span><RichText text={m.content} />
          </div>
        ))}
        {loading && <div className="cp-bubble live">{partial ? <RichText text={partial} /> : <Thinking />}</div>}
        {error && <div role="alert" className="cp-note bad">{error}</div>}
        <div ref={bottom} />
      </div>

      <form onSubmit={e => { e.preventDefault(); send() }} style={{ display: 'flex', gap: '8px', padding: '10px 14px calc(10px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--border)' }}>
        <textarea autoFocus className="cp-field" dir="auto" aria-label="Your question" value={input} onChange={e => setInput(e.target.value)} rows={2} maxLength={MAX_QUESTION}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="ask a question..." style={{ flex: 1, resize: 'none' }} />
        <button className="cp-btn primary" disabled={loading || !input.trim()}>SEND</button>
      </form>
    </div>
  )
}
