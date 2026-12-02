import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Theme } from '../lib/themes'

type Message = { id: number; class_id: string; sender_id: string; sender_name: string; sender_role: string; body: string; created_at: string }

type Props = { classId: string; className: string; userId: string; t: Theme }

const HISTORY = 100
const MAX_CHARS = 2000

// The group chat of one class (its teacher and students). New messages arrive live through
// Supabase Realtime; the database's access rules decide who can read and post.
export default function ClassChat({ classId, className, userId, t }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const add = (m: Message) => setMessages(prev => (prev.some(x => x.id === m.id) ? prev : [...prev, m]))

  useEffect(() => {
    let cancelled = false
    supabase.from('class_messages').select('*').eq('class_id', classId).order('created_at', { ascending: false }).limit(HISTORY)
      .then(({ data, error: loadError }) => {
        if (cancelled) return
        if (loadError) setError('[ ERROR ] Could not load the chat.')
        else setMessages(((data ?? []) as Message[]).reverse())
      })
    const channel = supabase.channel(`class-chat-${classId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'class_messages', filter: `class_id=eq.${classId}` },
        payload => add(payload.new as Message))
      .subscribe()
    return () => { cancelled = true; supabase.removeChannel(channel) }
  }, [classId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function send() {
    const body = draft.trim().slice(0, MAX_CHARS)
    if (!body || sending) return
    setSending(true)
    setError('')
    const { data, error: sendError } = await supabase.from('class_messages').insert({ class_id: classId, sender_id: userId, body }).select('*').single()
    setSending(false)
    if (sendError) { setError('[ ERROR ] Message not sent. Try again.'); return }
    setDraft('')
    add(data as Message)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'min(620px, calc(100vh - 220px))', border: `1px solid ${t.border}`, background: t.bgSecondary }}>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: t.primary, fontSize: '13px', letterSpacing: '2px' }}>{className.toUpperCase()} · GROUP CHAT</div>
        <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '1px' }}>teacher + students</div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 && !error && (
          <div style={{ color: t.secondary, fontSize: '11px' }}>&gt;&gt; No messages yet. Say hello to the class!</div>
        )}
        {messages.map(m => {
          const mine = m.sender_id === userId
          return (
            <div key={m.id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '78%' }}>
              <div style={{ color: t.secondary, fontSize: '9px', letterSpacing: '1px', marginBottom: '3px', textAlign: mine ? 'right' : 'left' }}>
                {mine ? 'YOU' : m.sender_name}
                {m.sender_role === 'teacher' && <span style={{ color: '#ffb02e', marginLeft: '6px' }}>TEACHER</span>}
                <span style={{ marginLeft: '6px', opacity: 0.7 }}>{new Date(m.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div dir="auto" style={{ background: mine ? t.border : t.bg, border: `1px solid ${m.sender_role === 'teacher' ? '#ffb02e55' : t.border}`, color: t.primary, padding: '8px 12px', fontSize: '12px', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {m.body}
              </div>
            </div>
          )
        })}
        {error && <div role="alert" style={{ color: '#ff4444', fontSize: '11px' }}>{error}</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', gap: '8px', padding: '10px 16px', borderTop: `1px solid ${t.border}` }}>
        <textarea
          dir="auto"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="message the class... (Enter to send)"
          rows={2}
          maxLength={MAX_CHARS}
          style={{ flex: 1, resize: 'none', background: t.bg, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '8px 10px', fontFamily: t.font, fontSize: '12px', outline: 'none' }}
        />
        <button onClick={send} disabled={sending || !draft.trim()} style={{ background: 'transparent', border: `1px solid ${t.primary}`, color: t.primary, padding: '0 16px', fontFamily: t.font, fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', opacity: sending || !draft.trim() ? 0.5 : 1 }}>SEND</button>
      </div>
    </div>
  )
}
