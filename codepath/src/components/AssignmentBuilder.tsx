import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Theme } from '../lib/themes'
import type { User } from '../lib/profile'
import type { ClassRow } from '../lib/classroom'
import { languages } from '../data/languages'
import { askAI, type ChatMessage } from '../lib/ai'
import {
  type Assignment, type Draft, LIMITS, EDITOR_NAMES, editorsFor, classCoverage, coverageSummary, untaughtTopics,
  builderPrompt, historyForAI, readBuilderReply, createAssignment,
} from '../lib/assignments'
import RichText from './RichText'

type Props = {
  classRow: ClassRow
  students: User[] // everyone in the class
  teacherId: string
  t: Theme
  onCancel: () => void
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

// The path most of the class is on, so the teacher usually doesn't have to pick one.
function commonPath(students: User[]) {
  const counts = new Map<string, number>()
  students.forEach(s => languages[s.language] && counts.set(s.language, (counts.get(s.language) ?? 0) + 1))
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'javascript'
}

// The teacher describes the assignment to EduBot, which knows the path and how far each student
// has got. EduBot's draft appears on the right, where the teacher can edit it and publish it.
export default function AssignmentBuilder({ classRow, students, teacherId, t, onCancel, onPublished }: Props) {
  // Until the teacher picks a path, follow the class: most of its students' path.
  const [pickedPath, setPickedPath] = useState<string | null>(null)
  const pathId = pickedPath ?? commonPath(students)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [due, setDue] = useState('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [dots, setDots] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const path = languages[pathId]
  const pathStudents = students.filter(s => s.language === pathId)
  const coverage = classCoverage(path, pathStudents)
  const started = messages.length > 0 || draft !== null
  const warnings = draft ? untaughtTopics(draft.topics, coverage) : []
  const editors = editorsFor(pathId)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [messages, loading])
  useEffect(() => {
    if (!loading) return
    const timer = setInterval(() => setDots(d => (d.length >= 3 ? '' : d + '.')), 400)
    return () => clearInterval(timer)
  }, [loading])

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
      const reply = (await askAI(system, historyForAI(history), MAX_TOKENS)).trim()
      setMessages([...history, { role: 'assistant', content: reply }])
      const next = readBuilderReply(reply, pathId).draft
      if (next) setDraft(next)
    } catch {
      setError('[ ERROR ] EduBot could not answer. Try again.')
      setMessages(messages) // drop the unanswered message so it can be sent again
      setInput(question)
    }
    setLoading(false)
  }

  function startOver() {
    if (started && !window.confirm('Start over? The conversation and the draft are cleared.')) return
    setMessages([]); setDraft(null); setDue(''); setError(''); setInput('')
  }

  async function publish() {
    if (!draft || publishing) return
    const checks = draft.checks.map(c => c.trim()).filter(Boolean)
    if (!draft.title.trim() || !draft.instructions.trim() || checks.length === 0) {
      setError('[ ERROR ] The assignment needs a title, instructions and at least one check.')
      return
    }
    if (checks.length > LIMITS.checks) {
      setError(`[ ERROR ] Use at most ${LIMITS.checks} checks.`)
      return
    }
    if (due && isPast(due)) {
      setError('[ ERROR ] Pick a due date in the future, or leave it empty.')
      return
    }
    setPublishing(true)
    setError('')
    try {
      const a = await createAssignment({
        class_id: classRow.id, teacher_id: teacherId, path: pathId,
        title: draft.title.trim().slice(0, LIMITS.title),
        instructions: draft.instructions.trim().slice(0, LIMITS.instructions),
        starter_code: draft.starter_code.slice(0, LIMITS.starterCode),
        editor: editors.includes(draft.editor) ? draft.editor : editors[0],
        checks: checks.map(c => c.slice(0, LIMITS.checkChars)),
        topics: draft.topics.slice(0, LIMITS.topics),
        due_at: due ? new Date(due).toISOString() : null,
      })
      onPublished(a, pathStudents.length)
    } catch {
      setError('[ ERROR ] Could not publish the assignment. Try again.')
      setPublishing(false)
    }
  }

  const edit = (changes: Partial<Draft>) => setDraft(d => (d ? { ...d, ...changes } : d))

  const button = (primary = false): CSSProperties => ({
    background: primary ? t.border : 'transparent', border: `1px solid ${primary ? t.primary : t.secondary}`,
    color: primary ? t.primary : t.secondary, padding: '8px 14px', fontFamily: t.font, fontSize: '11px', letterSpacing: '1px', cursor: 'pointer',
  })
  const field: CSSProperties = { width: '100%', boxSizing: 'border-box', background: t.bg, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '8px 10px', fontFamily: t.font, fontSize: '12px', outline: 'none' }
  const label: CSSProperties = { color: t.secondary, fontSize: '10px', letterSpacing: '2px', margin: '12px 0 6px' }
  const panel: CSSProperties = { border: `1px solid ${t.border}`, background: t.bgSecondary, display: 'flex', flexDirection: 'column', minWidth: 0 }

  // Each student's furthest finished level, so the teacher sees what EduBot sees.
  const positions = pathStudents.map(s => {
    let last = -1
    coverage.forEach((c, i) => { if (c.done.includes(s.username)) last = i })
    return { name: s.username, level: last >= 0 ? coverage[last].title : 'not started' }
  })

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button style={button()} onClick={onCancel}>← BACK</button>
        <div style={{ color: t.primary, fontSize: '18px', letterSpacing: '2px' }}>New assignment · {classRow.name}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <span style={{ color: t.secondary, fontSize: '11px', letterSpacing: '1px' }}>FOR STUDENTS ON:</span>
        <select aria-label="Path" value={pathId} disabled={started} onChange={e => setPickedPath(e.target.value)} style={{ ...field, width: 'auto', padding: '6px 8px', opacity: started ? 0.7 : 1 }}>
          {Object.values(languages).map(p => {
            const n = students.filter(s => s.language === p.id).length
            return <option key={p.id} value={p.id}>{p.field} ({p.firstLanguage}) · {n} student{n === 1 ? '' : 's'}</option>
          })}
        </select>
        {started && <button style={button()} onClick={startOver}>START OVER</button>}
      </div>

      <div style={{ background: t.bgSecondary, border: `1px solid ${t.border}`, padding: '12px 14px', marginBottom: '16px' }}>
        <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px', marginBottom: '6px' }}>[ WHAT EDUBOT KNOWS ABOUT THIS CLASS ]</div>
        <div style={{ color: t.primary, fontSize: '12px', marginBottom: positions.length ? '6px' : 0 }}>{coverageSummary(coverage, pathStudents)}</div>
        {positions.length > 0 && (
          <div style={{ color: t.secondary, fontSize: '11px', lineHeight: 1.7 }}>
            {positions.map(p => <span key={p.name} style={{ marginRight: '14px', whiteSpace: 'nowrap' }}>{p.name}: <span style={{ color: t.primary }}>{p.level}</span></span>)}
          </div>
        )}
      </div>

      {error && <div role="alert" style={{ color: '#ff4444', fontSize: '12px', marginBottom: '12px' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px', alignItems: 'start' }}>
        {/* Conversation with EduBot */}
        <div style={{ ...panel, height: 'min(600px, calc(100vh - 160px))', minHeight: '420px' }}>
          <div style={{ padding: '10px 14px', borderBottom: `1px solid ${t.border}`, color: t.primary, fontSize: '12px', letterSpacing: '2px' }}>EDUBOT · ASSIGNMENT ASSISTANT</div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ color: t.secondary, fontSize: '12px', lineHeight: 1.7 }}>
              &gt;&gt; Tell me what the assignment should practise. I know what your {pathStudents.length === 1 ? 'student has' : `${pathStudents.length} students have`} finished on this path, and I'll tell you if you ask for something they haven't learned yet. English or Arabic is fine.
            </div>
            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)} style={{ ...button(), textAlign: 'left', fontSize: '11px', letterSpacing: '0.5px' }}>{s} →</button>
                ))}
              </div>
            )}
            {messages.map((m, i) => {
              if (m.role === 'user') {
                return <div key={i} data-role="user" dir="auto" style={{ alignSelf: 'flex-end', maxWidth: '85%', background: t.border, border: `1px solid ${t.border}`, color: t.primary, padding: '8px 12px', fontSize: '12px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{m.content}</div>
              }
              const r = readBuilderReply(m.content, pathId)
              return (
                <div key={i} data-role="assistant" style={{ alignSelf: 'flex-start', maxWidth: '92%', background: t.bg, border: `1px solid ${t.border}`, padding: '8px 12px' }}>
                  {r.message && <RichText text={r.message} t={t} />}
                  {r.draft && <div style={{ color: '#00ff88', fontSize: '11px', marginTop: r.message ? '6px' : 0 }}>✓ Draft updated: see it on the right.</div>}
                  {r.unreadable && <div style={{ color: '#ffb02e', fontSize: '11px', marginTop: '6px' }}>⚠ The draft didn't come through. Ask EduBot to send it again.</div>}
                </div>
              )
            })}
            {loading && <div style={{ color: t.secondary, fontSize: '11px', letterSpacing: '2px' }}>EDUBOT IS THINKING{dots}</div>}
            <div ref={bottomRef} />
          </div>
          <div style={{ display: 'flex', gap: '8px', padding: '10px 14px', borderTop: `1px solid ${t.border}` }}>
            <textarea
              dir="auto"
              aria-label="Message to EduBot"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={draft ? 'ask for changes, e.g. "make it a bit harder"' : 'e.g. "an easy loops exercise about a shopping list"'}
              rows={2}
              maxLength={MAX_INPUT}
              style={{ ...field, flex: 1, resize: 'none' }}
            />
            <button onClick={() => send()} disabled={loading || !input.trim()} style={{ ...button(true), opacity: loading || !input.trim() ? 0.5 : 1 }}>SEND</button>
          </div>
        </div>

        {/* The draft, editable by the teacher */}
        <div style={{ ...panel, padding: '14px' }}>
          <div style={{ color: t.primary, fontSize: '12px', letterSpacing: '2px' }}>DRAFT</div>
          {!draft ? (
            <div style={{ color: t.secondary, fontSize: '12px', lineHeight: 1.8, marginTop: '10px' }}>&gt;&gt; EduBot's draft appears here. You can edit any part of it before you publish.</div>
          ) : (
            <>
              <div style={label}>TITLE</div>
              <input aria-label="Title" value={draft.title} maxLength={LIMITS.title} onChange={e => edit({ title: e.target.value })} style={field} />
              <div style={label}>INSTRUCTIONS FOR THE STUDENTS</div>
              <textarea aria-label="Instructions" dir="auto" value={draft.instructions} maxLength={LIMITS.instructions} rows={9} onChange={e => edit({ instructions: e.target.value })} style={{ ...field, resize: 'vertical', lineHeight: 1.6 }} />
              <div style={label}>STARTER CODE</div>
              <textarea aria-label="Starter code" value={draft.starter_code} maxLength={LIMITS.starterCode} rows={6} spellCheck={false} onChange={e => edit({ starter_code: e.target.value })} style={{ ...field, resize: 'vertical', fontFamily: "'Share Tech Mono', monospace", whiteSpace: 'pre' }} />
              <div style={label}>CHECKS · ONE PER LINE · EDUBOT MARKS THE WORK WITH THESE</div>
              <textarea aria-label="Checks" dir="auto" value={draft.checks.join('\n')} rows={5} onChange={e => edit({ checks: e.target.value.split('\n') })} style={{ ...field, resize: 'vertical', lineHeight: 1.6 }} />
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  <div style={label}>LANGUAGE</div>
                  {editors.length > 1 ? (
                    <select aria-label="Editor language" value={draft.editor} onChange={e => edit({ editor: e.target.value })} style={{ ...field, width: 'auto' }}>
                      {editors.map(e => <option key={e} value={e}>{EDITOR_NAMES[e] ?? e}</option>)}
                    </select>
                  ) : <div style={{ color: t.primary, fontSize: '12px' }}>{EDITOR_NAMES[editors[0]] ?? editors[0]}</div>}
                </div>
                <div>
                  <div style={label}>DUE DATE (OPTIONAL)</div>
                  <input aria-label="Due date" type="datetime-local" value={due} onChange={e => setDue(e.target.value)} style={{ ...field, width: 'auto', colorScheme: 'dark' }} />
                </div>
              </div>
              {draft.topics.length > 0 && (
                <div style={{ color: t.secondary, fontSize: '11px', marginTop: '12px' }}>USES: <span style={{ color: t.primary }}>{draft.topics.join(', ')}</span></div>
              )}
              {warnings.length > 0 && (
                <div role="note" style={{ border: '1px solid #ffb02e66', background: '#ffb02e11', color: '#ffb02e', fontSize: '11px', lineHeight: 1.7, padding: '8px 10px', marginTop: '10px' }}>
                  ⚠ Not taught to everyone yet: {warnings.map(w => `"${w.title}" (${w.nobody ? 'nobody has finished it' : `not finished by ${w.notDone.join(', ')}`})`).join('; ')}. You can still publish it.
                </div>
              )}
              <button onClick={publish} disabled={publishing} style={{ ...button(true), marginTop: '16px', padding: '12px 18px', fontSize: '12px', letterSpacing: '2px', opacity: publishing ? 0.6 : 1 }}>
                {publishing ? 'PUBLISHING...' : pathStudents.length ? `[ PUBLISH TO ${pathStudents.length} STUDENT${pathStudents.length === 1 ? '' : 'S'} ]` : '[ PUBLISH ]'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
