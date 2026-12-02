import { useEffect, useRef, useState } from 'react'
import type { Theme } from '../lib/themes'
import { askAI, clip, type ChatMessage } from '../lib/ai'

type Props = {
  t: Theme
  language: string
  stepName: string
  levelTitle: string
  challenge: string
  learnerContext: string
  code: string
  onAsked?: () => void
}

const MAX_HISTORY = 16 // keeps requests well inside the AI proxy's 50-message limit
const MAX_QUESTION_CHARS = 1500

function systemPrompt(p: Props) {
  return `You are EduBot, a patient programming tutor on CodePath for complete beginners.
The learner is studying ${p.language}; current step: "${p.stepName}"; current level: "${p.levelTitle}".
${p.learnerContext}
Their current coding challenge: "${p.challenge}"
Their current code:
\`\`\`
${clip(p.code, 3000)}
\`\`\`

How to answer:
- Explain simply, as to someone who has never programmed. Define any technical term you use.
- Keep answers short (under 120 words) unless they ask for more detail.
- You may show small examples, but NEVER write the solution to their current challenge and never complete or rewrite their code for it. If they ask for the answer, give a hint toward it instead and say briefly that working it out is how they learn.
- If a question needs a topic they have not covered yet, give a simple answer and say it comes later in their path.
- Reply in the same language the learner writes in: English, Arabic (Modern Standard or Egyptian), or Franco (Arabic written in Latin letters and numbers, e.g. "ezay a3mel loop"). Reply in Franco if they write in Franco. Keep code, keywords and error names in English.
- Plain text. Put code in \`\`\` blocks. No other markdown (no ** or # headings).`
}

// Shows ``` blocks as code and everything else as plain text.
function renderReply(text: string, t: Theme) {
  return text.split(/```[a-zA-Z]*\n?/).map((part, i) =>
    i % 2 === 1
      ? <pre key={i} style={{ background: t.bgTertiary, border: `1px solid ${t.border}`, padding: '8px 10px', margin: '6px 0', whiteSpace: 'pre-wrap', fontFamily: "'Share Tech Mono', monospace", fontSize: '12px', color: t.primary }}>{part.trim()}</pre>
      : <span key={i}>{part.replace(/\*\*(.+?)\*\*/g, '$1')}</span>)
}

export default function TutorChat(props: Props) {
  const { t } = props
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading, open])

  async function send() {
    const question = input.trim().slice(0, MAX_QUESTION_CHARS)
    if (!question || loading) return
    const history: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(history)
    setInput('')
    setLoading(true)
    setError('')
    try {
      const reply = await askAI(systemPrompt(props), history.slice(-MAX_HISTORY), 600)
      setMessages([...history, { role: 'assistant', content: reply.trim() }])
      props.onAsked?.()
    } catch {
      setError('[ ERROR ] EduBot could not answer. Try again.')
      setMessages(messages) // drop the unanswered question so it can be re-sent
      setInput(question)
    }
    setLoading(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{ position: 'fixed', right: '24px', bottom: '24px', zIndex: 40, background: t.bgSecondary, border: `1px solid ${t.primary}`, color: t.primary, padding: '12px 18px', fontFamily: t.font, fontSize: '12px', letterSpacing: '2px', cursor: 'pointer', boxShadow: `0 0 18px ${t.primary}33` }}
      >
        [ ? ASK EDUBOT ]
      </button>
    )
  }

  return (
    <div role="dialog" aria-label="Ask EduBot" style={{ position: 'fixed', right: '24px', bottom: '24px', zIndex: 40, width: 'min(420px, calc(100vw - 48px))', height: 'min(560px, calc(100vh - 48px))', display: 'flex', flexDirection: 'column', background: t.bg, border: `1px solid ${t.primary}`, boxShadow: `0 0 28px ${t.primary}33`, fontFamily: t.font }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: `1px solid ${t.border}` }}>
        <div>
          <div style={{ color: t.primary, fontSize: '12px', letterSpacing: '2px' }}>ASK EDUBOT</div>
          <div style={{ color: t.secondary, fontSize: '10px', marginTop: '2px' }}>{props.levelTitle} · English, عربي or Franco</div>
        </div>
        <button onClick={() => setOpen(false)} aria-label="Close" style={{ background: 'transparent', border: `1px solid ${t.border}`, color: t.secondary, padding: '4px 10px', fontFamily: t.font, cursor: 'pointer' }}>✕</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 && (
          <div style={{ color: t.secondary, fontSize: '11px', lineHeight: 1.8 }}>
            &gt;&gt; Stuck or curious? Ask anything about this lesson.<br />
            e.g. "What does a variable actually store?" · "ezay a3mel loop?" · "ليه الكود ده بيطلع error؟"<br />
            I'll explain and give hints, but I won't solve the challenge for you.
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
            <div style={{ color: t.secondary, fontSize: '9px', letterSpacing: '2px', marginBottom: '3px', textAlign: m.role === 'user' ? 'right' : 'left' }}>{m.role === 'user' ? 'YOU' : 'EDUBOT'}</div>
            <div dir="auto" style={{ background: m.role === 'user' ? t.border : t.bgSecondary, border: `1px solid ${t.border}`, color: m.role === 'user' ? t.secondary : t.primary, padding: '9px 12px', fontSize: '12px', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {m.role === 'assistant' ? renderReply(m.content, t) : m.content}
            </div>
          </div>
        ))}
        {loading && <div style={{ color: t.secondary, fontSize: '11px', letterSpacing: '2px' }}>EDUBOT IS THINKING...</div>}
        {error && <div role="alert" style={{ color: '#ff4444', fontSize: '11px' }}>{error}</div>}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: '8px', padding: '10px 14px', borderTop: `1px solid ${t.border}` }}>
        <textarea
          dir="auto"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="ask a question... (Enter to send)"
          rows={2}
          style={{ flex: 1, resize: 'none', background: t.bgSecondary, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '8px 10px', fontFamily: t.font, fontSize: '12px', outline: 'none' }}
        />
        <button onClick={send} disabled={loading || !input.trim()} style={{ background: 'transparent', border: `1px solid ${t.primary}`, color: t.primary, padding: '0 14px', fontFamily: t.font, fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', opacity: loading || !input.trim() ? 0.5 : 1 }}>SEND</button>
      </div>
    </div>
  )
}
