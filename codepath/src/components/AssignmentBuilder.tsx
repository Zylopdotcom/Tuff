import { useEffect, useRef, useState } from 'react'
import { EDITOR_NAMES, languages } from '../data/languages'
import { aiErrorText, streamAI, type ChatMessage } from '../lib/ai'
import {
  type Assignment, type Draft, LIMITS, builderPrompt, classCoverage, coverageSummary, createAssignment, editorsFor, historyForAI, readBuilderReply, untaughtTopics,
} from '../lib/assignments'
import { type ClassRow, commonPath } from '../lib/classroom'
import type { User } from '../lib/profile'
import { linkTo } from '../lib/router'
import { Thinking } from './EduBot'
import RichText from './RichText'

export type BuilderRequest = { text: string; path: string }

type Props = {
  classRow: ClassRow
  students: User[] // everyone in the class
  teacherId: string
  request: BuilderRequest | null // a first message already written, e.g. from Insights
  onPublished: (a: Assignment, studentCount: number) => void
}

const MAX_INPUT = 1500
const MAX_TOKENS = 1500 // a full draft with instructions, starter code and checks

const SUGGESTIONS = [
  'An easy exercise using what everyone has learned',
  'Practise the last level everyone finished',
  'A harder challenge for the fastest students',
]

const isPast = (localDateTime: string) => Date.parse(localDateTime) <= Date.now()

// The teacher describes the assignment to EduBot, which knows the path and how far each student
// has got. EduBot's draft appears beside the chat, where the teacher can edit it and publish it.
export default function AssignmentBuilder({ classRow, students, teacherId, request, onPublished }: Props) {
  // Until the teacher picks a path, follow the class: most of its students' path.
  const [pickedPath, setPickedPath] = useState<string | null>(request && languages[request.path] ? request.path : null)
  const pathId = pickedPath ?? commonPath(students)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [due, setDue] = useState('')
  const [input, setInput] = useState(request?.text ?? '')
  const [partial, setPartial] = useState('')
  const [loading, setLoading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const bottom = useRef<HTMLDivElement>(null)

  const path = languages[pathId]
  const pathStudents = students.filter(s => s.language === pathId)
  const coverage = classCoverage(path, pathStudents)
  const started = messages.length > 0 || draft !== null
  const warnings = draft ? untaughtTopics(draft.topics, coverage) : []
  const editors = editorsFor(pathId)

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }) }, [messages, partial, loading])

  async function send(text = input) {
    const question = text.trim().slice(0, MAX_INPUT)
    if (!question || loading) return
    const history: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(history)
    setInput('')
    setLoading(true)
    setError('')
    try {
      const system = builderPrompt({ className: classRow.name, path, students: pathStudents, coverage, draft })
      const reply = (await streamAI(system, historyForAI(history), MAX_TOKENS, setPartial)).trim()
      setMessages([...history, { role: 'assistant', content: reply }])
      const next = readBuilderReply(reply, pathId).draft
      if (next) setDraft(next)
    } catch (e) {
      setError(aiErrorText(e, 'EduBot could not answer. Try again.'))
      setMessages(messages) // drop the unanswered message so it can be sent again
      setInput(question)
    }
    setPartial('')
    setLoading(false)
  }

  function startOver() {
    if (!window.confirm('Start over? The conversation and the draft are cleared.')) return
    setMessages([])
    setDraft(null)
    setDue('')
    setError('')
    setInput('')
  }

  async function publish() {
    if (!draft) return
    const checks = draft.checks.map(c => c.trim()).filter(Boolean)
    if (!draft.title.trim() || !draft.instructions.trim() || !checks.length) return setError('The assignment needs a title, instructions and at least one check.')
    if (checks.length > LIMITS.checks) return setError(`Use at most ${LIMITS.checks} checks.`)
    if (due && isPast(due)) return setError('Pick a due date in the future, or leave it empty.')
    setPublishing(true)
    setError('')
    try {
      onPublished(await createAssignment({
        class_id: classRow.id, teacher_id: teacherId, path: pathId,
        title: draft.title.trim().slice(0, LIMITS.title),
        instructions: draft.instructions.trim().slice(0, LIMITS.instructions),
        starter_code: draft.starter_code.slice(0, LIMITS.starterCode),
        editor: editors.includes(draft.editor) ? draft.editor : editors[0],
        checks: checks.map(c => c.slice(0, LIMITS.checkChars)),
        topics: draft.topics.slice(0, LIMITS.topics),
        due_at: due ? new Date(due).toISOString() : null,
      }), pathStudents.length)
    } catch {
      setError('The assignment could not be published. Try again.')
      setPublishing(false)
    }
  }

  const edit = (changes: Partial<Draft>) => setDraft(d => (d ? { ...d, ...changes } : d))

  // Each student's furthest finished level, so the teacher sees what EduBot sees.
  const positions = pathStudents.map(s => {
    const last = coverage.findLast(c => c.done.includes(s.username))
    return { name: s.username, level: last?.title ?? 'not started' }
  })

  return (
    <div className="cp-stack" style={{ gap: '16px' }}>
      <div>
        <a {...linkTo('/assignments')} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← All assignments</a>
        <h2 className="cp-title" style={{ margin: 0 }}>New assignment</h2>
      </div>

      <div className="cp-row">
        <label className="cp-muted" htmlFor="builder-path">For students on</label>
        <select id="builder-path" className="cp-field" value={pathId} disabled={started} onChange={e => setPickedPath(e.target.value)} style={{ maxWidth: '100%' }}>
          {Object.values(languages).map(p => {
            const n = students.filter(s => s.language === p.id).length
            return <option key={p.id} value={p.id}>{p.field} ({p.firstLanguage}) · {n} student{n === 1 ? '' : 's'}</option>
          })}
        </select>
        {started && <button className="cp-btn small" onClick={startOver}>START OVER</button>}
      </div>

      <section className="cp-card">
        <h3 className="cp-kicker" style={{ fontWeight: 'normal', marginTop: 0 }}>[ WHAT EDUBOT KNOWS ABOUT THIS CLASS ]</h3>
        <div style={{ fontSize: '14px' }}>{coverageSummary(coverage, pathStudents)}</div>
        {positions.length > 0 && <div className="cp-row cp-muted" style={{ gap: '4px 16px', marginTop: '6px' }}>{positions.map(p => <span key={p.name}>{p.name}: <span style={{ color: 'var(--primary)' }}>{p.level}</span></span>)}</div>}
      </section>

      {error && <div role="alert" className="cp-note bad">{error}</div>}

      <div className="cp-pair">
        <section className="cp-chat" style={{ height: 'min(620px, calc(100dvh - 120px))' }} aria-label="Chat with EduBot">
          <div className="cp-editor-bar"><span>EDUBOT</span></div>
          <div className="log" role="log">
            <div className="cp-muted">
              Tell me what the assignment should practise. I know what your {pathStudents.length === 1 ? 'student has' : `${pathStudents.length} students have`} finished on this path, and I&apos;ll tell you if you ask for something they haven&apos;t learned yet. English or Arabic is fine.
            </div>
            {!messages.length && SUGGESTIONS.map(s => <button key={s} className="cp-option" onClick={() => send(s)}>{s} →</button>)}
            {messages.map((m, i) => {
              if (m.role === 'user') return <div key={i} data-role="user" className="cp-bubble me"><RichText text={m.content} /></div>
              const r = readBuilderReply(m.content, pathId)
              return (
                <div key={i} data-role="assistant" className="cp-bubble">
                  {r.message && <RichText text={r.message} />}
                  {r.draft && <div style={{ color: '#00ff88', fontSize: '13px', marginTop: '4px' }}>✓ The draft is updated.</div>}
                  {r.unreadable && <div style={{ color: '#ffb02e', fontSize: '13px', marginTop: '4px' }}>⚠ The draft didn&apos;t come through. Ask EduBot to send it again.</div>}
                </div>
              )
            })}
            {loading && (
              <div className="cp-bubble live">
                {partial && <RichText text={partial.split(/<a(?:ssignment>)?/i)[0]} />}
                {/<assignment>/i.test(partial) ? <Thinking>Writing the assignment</Thinking> : !partial && <Thinking />}
              </div>
            )}
            <div ref={bottom} />
          </div>
          <form className="cp-chat-form" onSubmit={e => { e.preventDefault(); send() }}>
            <textarea className="cp-field" dir="auto" aria-label="Message to EduBot" value={input} onChange={e => setInput(e.target.value)} rows={input.length > 90 ? 4 : 2} maxLength={MAX_INPUT}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={draft ? 'ask for changes, e.g. "make it a bit harder"' : 'e.g. "an easy loops exercise about a shopping list"'} />
            <button className="cp-btn primary" disabled={loading || !input.trim()}>SEND</button>
          </form>
        </section>

        <section className="cp-card cp-form" aria-label="Draft">
          <h3 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ DRAFT ]</h3>
          {!draft ? <p className="cp-muted" style={{ marginTop: '10px' }}>EduBot&apos;s draft appears here. You can edit any part of it before you publish.</p> : (
            <>
              <label>Title<input className="cp-field" value={draft.title} maxLength={LIMITS.title} onChange={e => edit({ title: e.target.value })} /></label>
              <label>Instructions for the students<textarea className="cp-field" dir="auto" value={draft.instructions} maxLength={LIMITS.instructions} rows={9} onChange={e => edit({ instructions: e.target.value })} /></label>
              <label>Starter code<textarea className="cp-field" value={draft.starter_code} maxLength={LIMITS.starterCode} rows={6} spellCheck={false} dir="ltr" onChange={e => edit({ starter_code: e.target.value })} style={{ whiteSpace: 'pre', fontFamily: "'Share Tech Mono', monospace" }} /></label>
              <label>Checks, one per line (EduBot marks the work with these)<textarea className="cp-field" dir="auto" value={draft.checks.join('\n')} rows={5} onChange={e => edit({ checks: e.target.value.split('\n') })} /></label>
              <div className="cp-pair">
                <label>Language
                  <select className="cp-field" value={draft.editor} disabled={editors.length === 1} onChange={e => edit({ editor: e.target.value })}>{editors.map(e => <option key={e} value={e}>{EDITOR_NAMES[e] ?? e}</option>)}</select>
                </label>
                <label>Due date (optional)<input className="cp-field" type="datetime-local" value={due} onChange={e => setDue(e.target.value)} style={{ colorScheme: 'dark' }} /></label>
              </div>
              {draft.topics.length > 0 && <div className="cp-muted" style={{ marginTop: '12px' }}>Uses: {draft.topics.join(', ')}</div>}
              {warnings.length > 0 && (
                <div role="note" className="cp-note warn" style={{ marginTop: '12px' }}>
                  ⚠ Not taught to everyone yet: {warnings.map(w => `"${w.title}" (${w.nobody ? 'nobody has finished it' : `not finished by ${w.notDone.join(', ')}`})`).join('; ')}. You can still publish it.
                </div>
              )}
              <button className="cp-btn primary" style={{ marginTop: '16px' }} onClick={publish} disabled={publishing}>
                {publishing ? 'PUBLISHING...' : pathStudents.length ? `PUBLISH TO ${pathStudents.length} STUDENT${pathStudents.length === 1 ? '' : 'S'}` : 'PUBLISH'}
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
