import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { supabase } from '../lib/supabase'
import type { Theme } from '../lib/themes'
import { STICKERS } from '../lib/stickers'
import { type Gif, GifsUnavailable, searchGifs } from '../lib/gifs'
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
type Props = { classId: string; className: string; userId: string; t: Theme; canModerate?: boolean }

const HISTORY = 100
const MAX_CHARS = 2000
const GIF_WIDTH = 240 // the widest a GIF is shown in the chat
const SEARCH_DELAY = 500 // wait until the user stops typing before searching GIFs

type GifState = 'loading' | 'ready' | 'unavailable' | 'error'

// The group chat of one class (its teacher and students), with GIFs and stickers. New and deleted
// messages arrive live through Supabase Realtime; the database's access rules decide who can do what.
export default function ClassChat({ classId, className, userId, t, canModerate = false }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [picker, setPicker] = useState<'gif' | 'sticker' | null>(null)
  const [gifQuery, setGifQuery] = useState('')
  const [gifs, setGifs] = useState<Gif[]>([])
  const [gifNext, setGifNext] = useState<number | null>(null)
  const [gifState, setGifState] = useState<GifState>('loading')
  const [gifRetry, setGifRetry] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)

  const add = (m: Message) => setMessages(prev => (prev.some(x => x.id === m.id) ? prev : [...prev, m]))
  const drop = (id: number) => setMessages(prev => prev.filter(x => x.id !== id))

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
      // Realtime can't filter deletes and only sends the id; ids from other classes simply aren't in the list.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'class_messages' },
        payload => { const id = (payload.old as { id?: number }).id; if (id) drop(id) })
      .subscribe()
    return () => { cancelled = true; supabase.removeChannel(channel) }
  }, [classId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [messages])

  // GIF search: trending when the box is empty, otherwise the search once typing pauses.
  useEffect(() => {
    if (picker !== 'gif') return
    let current = true
    const timer = setTimeout(async () => {
      setGifState('loading')
      try {
        const page = await searchGifs(gifQuery)
        if (!current) return
        setGifs(page.gifs)
        setGifNext(page.next)
        setGifState('ready')
      } catch (e) {
        if (current) setGifState(e instanceof GifsUnavailable ? 'unavailable' : 'error')
      }
    }, gifQuery.trim() ? SEARCH_DELAY : 0)
    return () => { current = false; clearTimeout(timer) }
  }, [picker, gifQuery, gifRetry])

  async function moreGifs() {
    if (gifNext === null) return
    try {
      const page = await searchGifs(gifQuery, gifNext)
      setGifs(prev => [...prev, ...page.gifs.filter(g => !prev.some(p => p.id === g.id))])
      setGifNext(page.next)
    } catch {
      setGifNext(null)
    }
  }

  async function post(m: NewMessage) {
    if (sending) return false
    setSending(true)
    setError('')
    const { data, error: sendError } = await supabase.from('class_messages').insert({ class_id: classId, sender_id: userId, ...m }).select('*').single()
    setSending(false)
    if (sendError) { setError('[ ERROR ] Message not sent. Try again.'); return false }
    add(data as Message)
    return true
  }

  async function sendText() {
    const body = draft.trim().slice(0, MAX_CHARS)
    if (body && await post({ kind: 'text', body })) setDraft('')
  }
  async function sendGif(g: Gif) {
    if (await post({ kind: 'gif', body: g.title, media_url: g.url, media_width: g.width, media_height: g.height })) setPicker(null)
  }
  async function sendSticker(id: string) {
    if (await post({ kind: 'sticker', body: id })) setPicker(null)
  }

  async function remove(m: Message) {
    const whose = m.sender_id === userId ? 'your message' : `${m.sender_name}'s message`
    if (!window.confirm(`Delete ${whose} for everyone?`)) return
    setError('')
    const { data, error: deleteError } = await supabase.from('class_messages').delete().eq('id', m.id).select('id')
    if (deleteError || !data?.length) { setError('[ ERROR ] Could not delete the message.'); return }
    drop(m.id)
  }

  function togglePicker(kind: 'gif' | 'sticker') {
    setPicker(p => (p === kind ? null : kind))
  }

  const tab = (active: boolean): CSSProperties => ({
    background: active ? t.border : 'transparent', border: `1px solid ${active ? t.primary : t.border}`, color: active ? t.primary : t.secondary,
    padding: '5px 12px', fontFamily: t.font, fontSize: '10px', letterSpacing: '2px', cursor: 'pointer',
  })
  const tool = (active: boolean): CSSProperties => ({
    background: active ? t.border : 'transparent', border: `1px solid ${active ? t.primary : t.border}`, color: active ? t.primary : t.secondary,
    width: '42px', fontFamily: t.font, fontSize: '11px', fontWeight: 'bold', letterSpacing: '1px', cursor: 'pointer', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  })

  function content(m: Message, mine: boolean) {
    if (m.kind === 'sticker') return <Sticker id={m.body} size={110} />
    if (m.kind === 'gif' && m.media_url && m.media_width && m.media_height) {
      const width = Math.round(m.media_width * Math.min(1, GIF_WIDTH / m.media_width))
      return (
        <img src={m.media_url} alt={m.body} title={m.body} loading="lazy"
          style={{ display: 'block', width: `${width}px`, maxWidth: '100%', height: 'auto', aspectRatio: `${m.media_width} / ${m.media_height}`, borderRadius: '10px', border: `1px solid ${t.border}`, background: t.bgTertiary }} />
      )
    }
    return (
      <div dir="auto" style={{ background: mine ? t.border : t.bg, border: `1px solid ${m.sender_role === 'teacher' ? '#ffb02e55' : t.border}`, color: t.primary, padding: '8px 12px', fontSize: '12px', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {m.body}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'min(660px, calc(100vh - 200px))', minHeight: '420px', border: `1px solid ${t.border}`, background: t.bgSecondary }}
      onKeyDown={e => { if (e.key === 'Escape' && picker) setPicker(null) }}>
      <style>{`
        .cp-msg .cp-del { opacity: 0.35; transition: opacity 0.15s; }
        .cp-msg:hover .cp-del, .cp-del:focus-visible { opacity: 1; }
        .cp-pick { background: transparent; border: 1px solid transparent; padding: 4px; cursor: pointer; border-radius: 8px; }
        .cp-pick:hover, .cp-pick:focus-visible { border-color: ${t.borderSecondary}; background: ${t.border}; }
      `}</style>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: t.primary, fontSize: '13px', letterSpacing: '2px' }}>{className.toUpperCase()} · GROUP CHAT</div>
        <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '1px' }}>teacher + students</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 && !error && (
          <div style={{ color: t.secondary, fontSize: '11px' }}>&gt;&gt; No messages yet. Say hello to the class, or send a sticker!</div>
        )}
        {messages.map(m => {
          const mine = m.sender_id === userId
          return (
            <div key={m.id} className="cp-msg" data-kind={m.kind} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{ color: t.secondary, fontSize: '9px', letterSpacing: '1px', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>{mine ? 'YOU' : m.sender_name}</span>
                {m.sender_role === 'teacher' && <span style={{ color: '#ffb02e' }}>TEACHER</span>}
                <span style={{ opacity: 0.7 }}>{new Date(m.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                {(mine || canModerate) && (
                  <button className="cp-del" onClick={() => remove(m)} aria-label={mine ? 'Delete your message' : `Delete ${m.sender_name}'s message`} title="Delete for everyone"
                    style={{ background: 'transparent', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontSize: '11px', padding: '0 2px', fontFamily: t.font }}>✕</button>
                )}
              </div>
              {content(m, mine)}
            </div>
          )
        })}
        {error && <div role="alert" style={{ color: '#ff4444', fontSize: '11px' }}>{error}</div>}
        <div ref={bottomRef} />
      </div>

      {picker && (
        <div role="dialog" aria-label={picker === 'gif' ? 'GIFs' : 'Stickers'} style={{ borderTop: `1px solid ${t.border}`, background: t.bg, height: '280px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '8px 12px' }}>
            <button style={tab(picker === 'gif')} onClick={() => setPicker('gif')}>GIFS</button>
            <button style={tab(picker === 'sticker')} onClick={() => setPicker('sticker')}>STICKERS</button>
            {picker === 'gif' && (
              <input autoFocus aria-label="Search GIFs" value={gifQuery} maxLength={50} onChange={e => setGifQuery(e.target.value)} placeholder="search GIFs: happy, coding, yay..."
                style={{ flex: 1, minWidth: 0, background: t.bgSecondary, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '6px 10px', fontFamily: t.font, fontSize: '11px', outline: 'none' }} />
            )}
            <button aria-label="Close" onClick={() => setPicker(null)} style={{ ...tab(false), marginLeft: picker === 'gif' ? 0 : 'auto' }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 8px' }}>
            {picker === 'sticker' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(78px, 1fr))', gap: '6px' }}>
                {STICKERS.map(s => (
                  <button key={s.id} className="cp-pick" title={s.label} aria-label={`Send sticker: ${s.label}`} disabled={sending} onClick={() => sendSticker(s.id)}
                    style={{ display: 'flex', justifyContent: 'center' }}>
                    <Sticker id={s.id} size={66} />
                  </button>
                ))}
              </div>
            ) : gifState === 'unavailable' ? (
              <div style={{ color: t.secondary, fontSize: '11px', lineHeight: 1.8, paddingTop: '10px' }}>&gt;&gt; GIFs aren't switched on yet: the site needs a GIPHY key. Stickers already work, try the STICKERS tab!</div>
            ) : gifState === 'error' ? (
              <div style={{ color: '#ff6b6b', fontSize: '11px', paddingTop: '10px' }}>
                [ ERROR ] Could not load GIFs.
                <button onClick={() => setGifRetry(n => n + 1)} style={{ ...tab(false), marginLeft: '10px' }}>TRY AGAIN</button>
              </div>
            ) : gifState === 'loading' && gifs.length === 0 ? (
              <div style={{ color: t.secondary, fontSize: '11px', letterSpacing: '2px', paddingTop: '10px' }}>LOADING GIFS...</div>
            ) : gifs.length === 0 ? (
              <div style={{ color: t.secondary, fontSize: '11px', paddingTop: '10px' }}>&gt;&gt; No GIFs found. Try another word.</div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '6px', opacity: gifState === 'loading' ? 0.5 : 1 }}>
                  {gifs.map(g => (
                    <button key={g.id} className="cp-pick" title={g.title} aria-label={`Send GIF: ${g.title}`} disabled={sending} onClick={() => sendGif(g)} style={{ padding: 0, overflow: 'hidden' }}>
                      <img src={g.preview} alt={g.title} loading="lazy" style={{ display: 'block', width: '100%', height: '90px', objectFit: 'cover', borderRadius: '6px', background: t.bgTertiary }} />
                    </button>
                  ))}
                </div>
                {gifNext !== null && <button onClick={moreGifs} style={{ ...tab(false), margin: '8px auto 0', display: 'block' }}>MORE GIFS</button>}
              </>
            )}
          </div>
          {picker === 'gif' && <div style={{ color: t.secondary, fontSize: '9px', letterSpacing: '2px', textAlign: 'right', padding: '0 12px 6px' }}>POWERED BY GIPHY</div>}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', padding: '10px 16px', borderTop: `1px solid ${t.border}` }}>
        <button aria-label="Send a GIF" title="GIFs" onClick={() => togglePicker('gif')} style={tool(picker === 'gif')}>GIF</button>
        <button aria-label="Send a sticker" title="Stickers" onClick={() => togglePicker('sticker')} style={tool(picker === 'sticker')}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" /><circle cx="9" cy="10" r="0.6" fill="currentColor" /><circle cx="15" cy="10" r="0.6" fill="currentColor" /><path d="M8 14.5c1 1.4 2.4 2 4 2s3-.6 4-2" />
          </svg>
        </button>
        <textarea
          dir="auto"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText() } }}
          placeholder="message the class... (Enter to send)"
          rows={2}
          maxLength={MAX_CHARS}
          style={{ flex: 1, minWidth: 0, resize: 'none', background: t.bg, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '8px 10px', fontFamily: t.font, fontSize: '12px', outline: 'none' }}
        />
        <button onClick={sendText} disabled={sending || !draft.trim()} style={{ background: 'transparent', border: `1px solid ${t.primary}`, color: t.primary, padding: '0 16px', fontFamily: t.font, fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', opacity: sending || !draft.trim() ? 0.5 : 1 }}>SEND</button>
      </div>
    </div>
  )
}
