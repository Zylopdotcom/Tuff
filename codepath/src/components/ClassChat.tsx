import { useEffect, useRef, useState } from 'react'
import { type Gif, GifsUnavailable, searchGifs } from '../lib/gifs'
import { STICKERS } from '../lib/stickers'
import { supabase } from '../lib/supabase'
import { markRead } from '../lib/unread'
import Sticker from './Sticker'

type Message = {
  id: number
  class_id: string
  sender_id: string
  sender_name: string
  sender_role: string
  kind: 'text' | 'gif' | 'sticker'
  body: string // the text, the GIF's title, or the sticker's id
  media_url: string | null
  media_width: number | null
  media_height: number | null
  created_at: string
}

type NewMessage = Pick<Message, 'kind' | 'body'> & Partial<Pick<Message, 'media_url' | 'media_width' | 'media_height'>>

// canModerate: the class's teacher, who can delete anyone's message. Everyone can delete their own.
type Props = { classId: string; className: string; userId: string; canModerate?: boolean }

const PAGE = 100
const MAX_CHARS = 2000
const GIF_WIDTH = 240 // the widest a GIF is shown in the chat

async function loadMessages(classId: string, before?: number): Promise<Message[]> {
  let query = supabase.from('class_messages').select('*').eq('class_id', classId)
  if (before) query = query.lt('id', before)
  const { data, error } = await query.order('id', { ascending: false }).limit(PAGE)
  if (error) throw error
  return ((data ?? []) as Message[]).reverse()
}

const merge = (a: Message[], b: Message[]) => [...new Map([...a, ...b].map(m => [m.id, m])).values()].sort((x, y) => x.id - y.id)

// The group chat of one class (its teacher and students), with GIFs and stickers. New and deleted
// messages arrive live through Supabase Realtime; the database's access rules decide who can do what.
// Give it a new key for every class.
export default function ClassChat({ classId, className, userId, canModerate = false }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [older, setOlder] = useState(false) // earlier messages exist
  const [loaded, setLoaded] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [picker, setPicker] = useState<'gif' | 'sticker' | null>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const last = messages.at(-1)?.id

  useEffect(() => {
    let current = true
    // A sleeping phone or tab misses live messages, so the newest ones are read again on return.
    async function refresh(first = false) {
      if (document.hidden) return
      try {
        const page = await loadMessages(classId)
        if (!current) return
        // Inside the stretch just read, messages that are gone were deleted meanwhile.
        setMessages(prev => merge(prev.filter(m => page.length && m.id < page[0].id), page))
        if (first) setOlder(page.length === PAGE)
        setLoaded(true)
        setError('')
      } catch {
        if (current) setError('The chat could not be loaded. Check your connection.')
      }
    }
    refresh(true)
    const onReturn = () => refresh()
    document.addEventListener('visibilitychange', onReturn)
    const channel = supabase.channel(`class-chat-${classId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'class_messages', filter: `class_id=eq.${classId}` },
        payload => setMessages(prev => merge(prev, [payload.new as Message])))
      // Realtime can't filter deletes and only sends the id; ids from other classes simply aren't in the list.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'class_messages' },
        payload => setMessages(prev => prev.filter(m => m.id !== (payload.old as { id?: number }).id)))
      .subscribe()
    return () => { current = false; document.removeEventListener('visibilitychange', onReturn); supabase.removeChannel(channel) }
  }, [classId])

  useEffect(() => {
    if (!last) return
    bottom.current?.scrollIntoView({ block: 'nearest' })
    markRead(classId, last)
  }, [classId, last])

  async function showOlder() {
    try {
      const page = await loadMessages(classId, messages[0].id)
      setMessages(prev => merge(page, prev))
      setOlder(page.length === PAGE)
    } catch { setError('Earlier messages could not be loaded. Try again.') }
  }

  async function post(m: NewMessage) {
    if (sending) return false
    setSending(true)
    setError('')
    const { data, error: sendError } = await supabase.from('class_messages').insert({ class_id: classId, sender_id: userId, ...m }).select('*').single()
    setSending(false)
    if (sendError) { setError('Your message was not sent. Try again.'); return false }
    setMessages(prev => merge(prev, [data as Message]))
    if (m.kind !== 'text') setPicker(null)
    return true
  }

  async function sendText() {
    const body = draft.trim().slice(0, MAX_CHARS)
    if (body && await post({ kind: 'text', body })) setDraft('')
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete ${m.sender_id === userId ? 'your message' : `${m.sender_name}'s message`} for everyone?`)) return
    const { data, error: deleteError } = await supabase.from('class_messages').delete().eq('id', m.id).select('id')
    if (deleteError || !data?.length) setError('The message could not be deleted.')
    else setMessages(prev => prev.filter(x => x.id !== m.id))
  }

  return (
    <div className="cp-chat" onKeyDown={e => { if (e.key === 'Escape' && picker) setPicker(null) }}>
      <div className="cp-editor-bar"><span>{className.toUpperCase()}</span><span>teacher + students</span></div>

      <div className="log" role="log" aria-label="Messages">
        {older && <button className="cp-btn small" style={{ alignSelf: 'center' }} onClick={showOlder}>EARLIER MESSAGES</button>}
        {loaded && !messages.length && <div className="cp-muted">No messages yet. Say hello to the class, or send a sticker!</div>}
        {messages.map(m => {
          const mine = m.sender_id === userId
          return (
            <div key={m.id} className={`cp-msg ${mine ? 'mine' : ''}`} data-kind={m.kind}>
              <div className="who">
                <span>{mine ? 'You' : m.sender_name}</span>
                {m.sender_role === 'teacher' && <span style={{ color: '#ffb02e' }}>teacher</span>}
                <span>{new Date(m.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                {(mine || canModerate) && <button className="cp-del" onClick={() => remove(m)} aria-label={mine ? 'Delete your message' : `Delete ${m.sender_name}'s message`} title="Delete for everyone">✕</button>}
              </div>
              <Content m={m} />
            </div>
          )
        })}
        {error && <div role="alert" className="cp-note bad">{error}</div>}
        <div ref={bottom} />
      </div>

      {picker && <Picker kind={picker} onKind={setPicker} sending={sending} onClose={() => setPicker(null)} onSend={post} />}

      <form className="cp-chat-form" onSubmit={e => { e.preventDefault(); sendText() }}>
        <button type="button" className="cp-tab" aria-label="Send a GIF" aria-pressed={picker === 'gif'} onClick={() => setPicker(p => (p === 'gif' ? null : 'gif'))}>GIF</button>
        <button type="button" className="cp-tab" aria-label="Send a sticker" aria-pressed={picker === 'sticker'} onClick={() => setPicker(p => (p === 'sticker' ? null : 'sticker'))}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" /><circle cx="9" cy="10" r="0.6" fill="currentColor" /><circle cx="15" cy="10" r="0.6" fill="currentColor" /><path d="M8 14.5c1 1.4 2.4 2 4 2s3-.6 4-2" />
          </svg>
        </button>
        <textarea className="cp-field" dir="auto" value={draft} onChange={e => setDraft(e.target.value)} rows={2} maxLength={MAX_CHARS} aria-label="Message to the class" placeholder="message the class..."
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText() } }} />
        <button className="cp-btn primary" disabled={sending || !draft.trim()}>SEND</button>
      </form>
    </div>
  )
}

function Content({ m }: { m: Message }) {
  if (m.kind === 'sticker') return <Sticker id={m.body} size={110} />
  if (m.kind === 'gif' && m.media_url && m.media_width && m.media_height) {
    return <img className="gif" src={m.media_url} alt={m.body} loading="lazy" style={{ width: Math.min(GIF_WIDTH, m.media_width), aspectRatio: `${m.media_width} / ${m.media_height}` }} />
  }
  return <div dir="auto" className={`text ${m.sender_role}`}>{m.body}</div>
}

type PickerProps = { kind: 'gif' | 'sticker'; onKind: (k: 'gif' | 'sticker') => void; sending: boolean; onClose: () => void; onSend: (m: NewMessage) => void }

function Picker({ kind, onKind, sending, onClose, onSend }: PickerProps) {
  return (
    <div className="cp-picker" role="dialog" aria-label={kind === 'gif' ? 'GIFs' : 'Stickers'}>
      <div className="head">
        <button className="cp-tab" aria-pressed={kind === 'gif'} onClick={() => onKind('gif')}>GIFS</button>
        <button className="cp-tab" aria-pressed={kind === 'sticker'} onClick={() => onKind('sticker')}>STICKERS</button>
        <button className="cp-tab" aria-label="Close" style={{ marginLeft: 'auto' }} onClick={onClose}>✕</button>
      </div>
      {kind === 'gif' ? <Gifs sending={sending} onSend={onSend} /> : (
        <div className="body stickers">
          {STICKERS.map(s => <button key={s.id} className="pick" title={s.label} aria-label={`Send sticker: ${s.label}`} disabled={sending} onClick={() => onSend({ kind: 'sticker', body: s.id })}><Sticker id={s.id} size={66} /></button>)}
        </div>
      )}
    </div>
  )
}

const SEARCH_DELAY = 500 // wait until the person stops typing before searching

// GIF search: trending when the box is empty.
function Gifs({ sending, onSend }: Pick<PickerProps, 'sending' | 'onSend'>) {
  const [query, setQuery] = useState('')
  const [gifs, setGifs] = useState<Gif[]>([])
  const [next, setNext] = useState<number | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    const timer = setTimeout(async () => {
      setState('loading')
      try {
        const page = await searchGifs(query)
        if (!current) return
        setGifs(page.gifs)
        setNext(page.next)
        setState('ready')
      } catch (e) {
        if (current) setState(e instanceof GifsUnavailable ? 'unavailable' : 'error')
      }
    }, query.trim() ? SEARCH_DELAY : 0)
    return () => { current = false; clearTimeout(timer) }
  }, [query, attempt])

  async function more() {
    try {
      const page = await searchGifs(query, next!)
      setGifs(prev => [...prev, ...page.gifs.filter(g => !prev.some(p => p.id === g.id))])
      setNext(page.next)
    } catch { setNext(null) }
  }

  return (
    <>
      <div style={{ padding: '0 12px 8px' }}><input autoFocus className="cp-field" style={{ width: '100%' }} aria-label="Search GIFs" value={query} maxLength={50} onChange={e => setQuery(e.target.value)} placeholder="search GIFs: happy, coding, yay..." /></div>
      <div className="body">
        {state === 'unavailable' ? <div className="cp-muted">GIFs aren&apos;t switched on yet. Stickers work, so try those!</div>
          : state === 'error' ? <div className="cp-muted">GIFs could not be loaded. <button className="cp-btn small" onClick={() => setAttempt(n => n + 1)}>TRY AGAIN</button></div>
            : !gifs.length ? <div className="cp-muted">{state === 'loading' ? 'Loading GIFs...' : 'No GIFs found. Try another word.'}</div>
              : (
                <>
                  <div className="gifs" style={{ opacity: state === 'loading' ? 0.5 : 1 }}>
                    {gifs.map(g => (
                      <button key={g.id} className="pick" title={g.title} aria-label={`Send GIF: ${g.title}`} disabled={sending}
                        onClick={() => onSend({ kind: 'gif', body: g.title, media_url: g.url, media_width: g.width, media_height: g.height })}><img src={g.preview} alt="" loading="lazy" /></button>
                    ))}
                  </div>
                  {next !== null && <button className="cp-btn small" style={{ display: 'block', margin: '8px auto 0' }} onClick={more}>MORE GIFS</button>}
                </>
              )}
      </div>
      <div className="cp-muted" style={{ fontSize: '12px', textAlign: 'right', padding: '2px 12px 6px' }}>Powered by GIPHY</div>
    </>
  )
}
