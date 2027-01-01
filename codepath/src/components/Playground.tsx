import { useEffect, useRef, useState } from 'react'
import { EDITOR_NAMES, type Language } from '../data/languages'
import { shortDate } from '../lib/dates'
import { preloadEditor, TOUCH } from '../lib/editor'
import { playgroundPrompt } from '../lib/levelAI'
import { type Run, preloadPython } from '../lib/runner'
import { LIMITS, PLAY_LANGUAGES, type PlayLanguage, type Snippet, deleteSnippet, mySnippets, saveSnippet } from '../lib/snippets'
import { store, stored } from '../lib/storage'
import { useLoad } from '../lib/useLoad'
import CodeEditor from './CodeEditor'
import RunPanel from './RunPanel'
import TutorChat, { type TutorHandle } from './TutorChat'

const STARTERS: Record<PlayLanguage, string> = {
  javascript: '// Try anything here, then press RUN\nconst name = "world"\nconsole.log(`Hello, ${name}!`)\n',
  python: '# Try anything here, then press RUN\nname = "world"\nprint(f"Hello, {name}!")\n',
  html: '<!doctype html>\n<style>\n  body { font-family: sans-serif; text-align: center; }\n  button { font-size: 20px; }\n</style>\n\n<h1>Hello!</h1>\n<button onclick="count.textContent++">Clicked <span id="count">0</span> times</button>\n',
}

// A free place to write and run code, outside the lessons. The draft stays on this device; snippets
// are saved to the account.
export default function Playground({ userId, path }: { userId: string; path: Language }) {
  const draftKey = (l: PlayLanguage) => `codepath_play_${userId}_${l}`
  const [lang, setLang] = useState<PlayLanguage>(() => PLAY_LANGUAGES.find(l => l === stored(`codepath_play_${userId}`)) ?? (path.editor === 'python' ? 'python' : path.id === 'javascript' ? 'html' : 'javascript'))
  const [code, setCode] = useState(() => stored(draftKey(lang)) ?? STARTERS[lang])
  const [open, setOpen] = useState<Snippet | null>(null)
  const [title, setTitle] = useState('')
  const [run, setRun] = useState<Run | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ bad?: boolean; text: string } | null>(null)
  const { data: snippets, failed, reload, change } = useLoad(userId, mySnippets)
  const chat = useRef<TutorHandle>(null)
  const unsaved = open ? code !== open.code || title.trim() !== open.title : code.trim() !== STARTERS[lang].trim() && !!code.trim()

  useEffect(() => {
    preloadEditor()
    if (lang === 'python') preloadPython()
  }, [lang])

  function edit(next: string, l = lang) {
    setCode(next)
    store(draftKey(l), next === STARTERS[l] ? null : next)
  }

  // Shows other code in the editor: another language's draft, a saved snippet, or a fresh start.
  function show(l: PlayLanguage, next: string, snippet: Snippet | null) {
    setLang(l)
    store(`codepath_play_${userId}`, l)
    edit(next, l)
    setOpen(snippet)
    setTitle(snippet?.title ?? '')
    setRun(null)
    setMessage(null)
  }

  const sure = () => !unsaved || window.confirm('Your changes here are not saved as a snippet. Replace them?')

  async function save() {
    setBusy(true)
    setMessage(null)
    try {
      const s = await saveSnippet({ title: title.trim() || `${EDITOR_NAMES[lang]} · ${shortDate(new Date().toISOString())}`, language: lang, code }, open?.id)
      change(list => [s, ...list.filter(x => x.id !== s.id)])
      setOpen(s)
      setTitle(s.title)
      setMessage({ text: 'Saved ✓' })
    } catch (e) {
      const text = (e as Error).message ?? ''
      setMessage({ bad: true, text: text.includes('50 snippets') ? text : 'Could not save it. Check your connection and try again.' })
    }
    setBusy(false)
  }

  async function remove(s: Snippet) {
    if (!window.confirm(`Delete "${s.title}"? This can't be undone.`)) return
    try {
      await deleteSnippet(s.id)
      change(list => list.filter(x => x.id !== s.id))
      if (open?.id === s.id) setOpen(null) // the code stays in the editor as an unsaved draft
    } catch {
      setMessage({ bad: true, text: 'Could not delete it. Try again.' })
    }
  }

  return (
    <div className="cp-grid-side">
      <div className="cp-stack" style={{ gap: '14px' }}>
        <div className="cp-row" style={{ justifyContent: 'space-between', gap: '8px' }}>
          <div className="cp-tabs" role="group" aria-label="Language">
            {PLAY_LANGUAGES.map(l => (
              <button key={l} className="cp-tab" aria-pressed={lang === l}
                onClick={() => { if (l !== lang && (!open || sure())) show(l, stored(draftKey(l)) ?? STARTERS[l], null) }}>{EDITOR_NAMES[l]}</button>
            ))}
          </div>
          <button className="cp-btn small" onClick={() => sure() && show(lang, STARTERS[lang], null)}>NEW</button>
        </div>
        <CodeEditor key={`${lang}:${open?.id ?? ''}`} lang={lang} value={code} onChange={c => edit(c)} height={TOUCH ? undefined : 380} />
        <RunPanel key={lang} code={code} lang={lang} onResult={setRun} onExplainError={text => chat.current?.ask(`What does this error mean, and how do I fix it?\n${text}`)} />
        <form className="cp-row" onSubmit={e => { e.preventDefault(); save() }}>
          <input className="cp-field" style={{ flex: 1, minWidth: '180px' }} value={title} maxLength={LIMITS.title} onChange={e => setTitle(e.target.value)} placeholder="name this snippet..." aria-label="Snippet name" />
          <button className="cp-btn primary" disabled={busy || !code.trim() || code.length > LIMITS.code || (!!open && !unsaved)}>{busy ? 'SAVING...' : open ? 'SAVE CHANGES' : 'SAVE SNIPPET'}</button>
        </form>
        {code.length > LIMITS.code && <div className="cp-note warn">This is too long to save ({code.length.toLocaleString('en')} of {LIMITS.code.toLocaleString('en')} characters).</div>}
        <div role="status">{message && <div className={`cp-note ${message.bad ? 'bad' : 'ok'}`}>{message.text}</div>}</div>
      </div>

      <section className="cp-card">
        <h2 className="cp-kicker" style={{ fontWeight: 'normal', marginTop: 0 }}>[ SAVED SNIPPETS ]</h2>
        {failed ? <div className="cp-muted">They could not be loaded. <button className="cp-btn small" onClick={reload}>TRY AGAIN</button></div>
          : !snippets ? <div className="cp-muted">Loading...</div>
            : !snippets.length ? <p className="cp-muted">Code you save here follows your account to any device.</p>
              : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} className="cp-stack">
                  {snippets.map(s => (
                    <li key={s.id} style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
                      <button className="cp-card link" aria-current={open?.id === s.id || undefined} style={{ flex: 1, minWidth: 0, padding: '10px 12px', borderColor: open?.id === s.id ? 'var(--primary)' : undefined }}
                        onClick={() => { if (open?.id !== s.id && sure()) show(s.language, s.code, s) }}>
                        <span style={{ display: 'block', color: 'var(--primary)', fontSize: '14px', overflowWrap: 'anywhere' }}>{s.title}</span>
                        <span className="cp-muted" style={{ fontSize: '12px' }}>{EDITOR_NAMES[s.language]} · {shortDate(s.updated_at)}</span>
                      </button>
                      <button className="cp-btn small" aria-label={`Delete ${s.title}`} title="Delete" onClick={() => remove(s)}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
      </section>

      <TutorChat ref={chat} topic={`Playground · ${EDITOR_NAMES[lang]}`} system={() => playgroundPrompt(path, lang, code, run)}
        hello={'This is your free space, so ask for anything: an idea to build, what a line does, or why your code breaks.\nEduBot sees the code in the editor.'} />
    </div>
  )
}
