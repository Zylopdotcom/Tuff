import { useEffect, useState, type CSSProperties } from 'react'
import { useTheme } from '../lib/ThemeContext'
import type { User } from '../lib/profile'
import { languages } from '../data/languages'
import { levelInfo } from '../lib/xp'
import { pathProgress } from '../lib/progress'
import {
  type ClassRow, type LevelTiming, listClasses, createClass, renameClass, deleteClass, listStudents,
  studentEvents, classAdmin, levelTimings, formatMinutes, formatWhen,
} from '../lib/classroom'
import ClassChat from './ClassChat'
import TeacherAssignments from './TeacherAssignments'

type Props = { user: User; onSettings: () => void }

const PATH_OPTIONS = Object.values(languages).map(p => ({ id: p.id, label: `${p.field} (${p.firstLanguage})` }))

export default function TeacherDashboard({ user, onSettings }: Props) {
  const { theme: t } = useTheme()
  const [nav, setNav] = useState<'classes' | 'assignments' | 'chat'>('classes')
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [classId, setClassId] = useState<string | null>(null)
  const [students, setStudents] = useState<User[]>([])
  // The class whose students are in `students`, so views can wait until the list is loaded.
  const [studentsOf, setStudentsOf] = useState<string | null>(null)
  const [newClass, setNewClass] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ username: '', password: '', language: 'javascript' })
  const [detail, setDetail] = useState<{ student: User; timings: LevelTiming[]; tutorQuestions: number; runs: number } | null>(null)
  const [resetFor, setResetFor] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [renameTo, setRenameTo] = useState('')

  const selected = classes.find(c => c.id === classId) ?? null

  useEffect(() => {
    let current = true
    listClasses(user.id)
      .then(cs => {
        if (!current) return
        setClasses(cs)
        // Pick the first class only if the teacher hasn't already chosen one.
        setClassId(prev => prev ?? cs[0]?.id ?? null)
      })
      .catch(() => current && setError('[ ERROR ] Could not load your classes.'))
    return () => { current = false }
  }, [user.id])

  useEffect(() => {
    if (!classId) return
    let current = true
    listStudents(classId)
      .then(list => { if (current) { setStudents(list); setStudentsOf(classId) } })
      .catch(() => current && setError('[ ERROR ] Could not load students.'))
    return () => { current = false }
  }, [classId])

  // Switching class closes any open student view and clears the old list straight away.
  function selectClass(id: string | null) {
    setClassId(id)
    setDetail(null)
    setStudents([])
  }

  async function run(action: () => Promise<void>, success?: string) {
    setBusy(true); setError(''); setInfo('')
    try { await action(); if (success) setInfo(success) } catch (e) { setError(`[ ERROR ] ${(e as Error).message}`) }
    setBusy(false)
  }

  const reloadStudents = async () => { if (classId) setStudents(await listStudents(classId)) }

  const addClass = () => newClass.trim() && run(async () => {
    const c = await createClass(user.id, newClass)
    setClasses(prev => [...prev, c]); selectClass(c.id); setNewClass('')
  }, 'Class created.')

  const addStudent = () => run(async () => {
    await classAdmin({ action: 'create_student', class_id: classId, ...form })
    await reloadStudents()
    setInfo(`Student created. They log in with username "${form.username.trim().toLowerCase()}" and the password you chose.`)
    setForm(f => ({ ...f, username: '', password: '' }))
  })

  async function openDetail(s: User) {
    await run(async () => {
      const events = await studentEvents(s.id)
      setDetail({
        student: s, timings: levelTimings(s, events),
        tutorQuestions: events.filter(e => e.kind === 'tutor').length,
        runs: events.filter(e => e.kind === 'run').length,
      })
    })
  }

  const button = (primary = false): CSSProperties => ({
    background: primary ? t.border : 'transparent', border: `1px solid ${primary ? t.primary : t.secondary}`,
    color: primary ? t.primary : t.secondary, padding: '8px 14px', fontFamily: t.font, fontSize: '11px',
    letterSpacing: '1px', cursor: busy ? 'wait' : 'pointer', opacity: busy ? 0.6 : 1,
  })
  const input: CSSProperties = { background: t.bgSecondary, border: `1px solid ${t.border}`, color: t.primary, caretColor: t.primary, padding: '9px 12px', fontFamily: t.font, fontSize: '12px', outline: 'none', minWidth: 0 }
  const label: CSSProperties = { color: t.secondary, fontSize: '10px', letterSpacing: '3px', marginBottom: '10px' }

  return (
    <div style={{ background: t.bg, minHeight: '100vh', fontFamily: t.font, display: 'flex' }}>
      <style>{`
        .t-nav { width:64px; padding:8px 0 6px; display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; border-radius:8px; color:${t.secondary}; border:1px solid transparent; font-size:18px; }
        .t-nav:hover, .t-nav.active { background:${t.border}; color:${t.primary}; }
        .t-nav.active { border-color:${t.borderSecondary}; }
        .t-label { font-size:9px; letter-spacing:0.5px; text-transform:uppercase; }
        .t-row:hover { background:${t.border}55; }
      `}</style>

      <div style={{ width: '72px', background: t.bgTertiary, borderRight: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: '8px', flexShrink: 0 }}>
        <div style={{ color: t.primary, fontSize: '20px', fontWeight: 'bold', marginBottom: '24px' }}>CP</div>
        <div className={`t-nav ${nav === 'classes' ? 'active' : ''}`} onClick={() => setNav('classes')}><span>▦</span><span className="t-label">Classes</span></div>
        <div className={`t-nav ${nav === 'assignments' ? 'active' : ''}`} onClick={() => setNav('assignments')} title="Assignments"><span>✎</span><span className="t-label">Assignments</span></div>
        <div className={`t-nav ${nav === 'chat' ? 'active' : ''}`} onClick={() => setNav('chat')}><span>✉</span><span className="t-label">Chat</span></div>
        <div style={{ height: '16px' }} />
        <div className="t-nav" onClick={onSettings}><span style={{ fontSize: '14px' }}>⚙</span><span className="t-label">Settings</span></div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', minWidth: 0 }}>
        <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '3px', marginBottom: '4px' }}>&gt;&gt; TEACHER DASHBOARD</div>
        <div style={{ color: t.primary, fontSize: '20px', letterSpacing: '2px', marginBottom: '24px' }}>Welcome, {user.username.toUpperCase()}</div>

        {/* Class picker, shared by both views */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '20px' }}>
          {classes.map(c => (
            <button key={c.id} onClick={() => selectClass(c.id)} style={{ ...button(c.id === classId), cursor: 'pointer' }}>{c.name}</button>
          ))}
          {nav === 'classes' && (
            <span style={{ display: 'flex', gap: '6px' }}>
              <input aria-label="New class name" value={newClass} onChange={e => setNewClass(e.target.value)} onKeyDown={e => e.key === 'Enter' && addClass()} placeholder="new class name" maxLength={60} style={{ ...input, width: '170px' }} />
              <button onClick={addClass} disabled={busy || !newClass.trim()} style={button(true)}>+ CLASS</button>
            </span>
          )}
        </div>

        {error && <div role="alert" style={{ color: '#ff4444', fontSize: '12px', marginBottom: '14px' }}>{error}</div>}
        {info && <div role="status" style={{ color: '#00ff88', fontSize: '12px', marginBottom: '14px' }}>{info}</div>}

        {classes.length === 0 && (
          <div style={{ color: t.secondary, fontSize: '12px', lineHeight: 1.8 }}>&gt;&gt; Create your first class above, e.g. "Grade 10 A". Then add students to it.</div>
        )}

        {nav === 'chat' && selected && <ClassChat key={selected.id} classId={selected.id} className={selected.name} userId={user.id} t={t} canModerate />}

        {nav === 'assignments' && selected && <TeacherAssignments key={selected.id} classRow={selected} students={students} studentsLoaded={studentsOf === selected.id} teacherId={user.id} t={t} />}

        {nav === 'classes' && selected && !detail && (
          <div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
              {renaming ? (
                <>
                  <input aria-label="Class name" value={renameTo} onChange={e => setRenameTo(e.target.value)} maxLength={60} style={input} />
                  <button style={button(true)} onClick={() => run(async () => { await renameClass(selected.id, renameTo); setClasses(cs => cs.map(c => c.id === selected.id ? { ...c, name: renameTo.trim() } : c)); setRenaming(false) })}>SAVE</button>
                  <button style={button()} onClick={() => setRenaming(false)}>CANCEL</button>
                </>
              ) : (
                <>
                  <div style={{ color: t.primary, fontSize: '18px', letterSpacing: '2px' }}>{selected.name}</div>
                  <div style={{ color: t.secondary, fontSize: '11px' }}>{students.length} student{students.length === 1 ? '' : 's'}</div>
                  <button style={button()} onClick={() => { setRenaming(true); setRenameTo(selected.name) }}>RENAME</button>
                  <button style={{ ...button(), borderColor: '#ff4444', color: '#ff4444' }} onClick={() => {
                    if (!window.confirm(`Delete "${selected.name}" and its chat? Its students keep their accounts but leave the class.`)) return
                    run(async () => { await deleteClass(selected.id); const rest = classes.filter(c => c.id !== selected.id); setClasses(rest); selectClass(rest[0]?.id ?? null) }, 'Class deleted.')
                  }}>DELETE CLASS</button>
                </>
              )}
            </div>

            <div style={label}>[ ADD A STUDENT ]</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
              <input aria-label="Student username" placeholder="username (e.g. ahmed.k)" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} maxLength={30} style={{ ...input, width: '190px' }} />
              <input aria-label="Student password" placeholder="password (8+ characters)" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={{ ...input, width: '190px' }} />
              <select aria-label="Student path" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} style={{ ...input, width: '240px' }}>
                {PATH_OPTIONS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
              <button onClick={addStudent} disabled={busy || !form.username.trim() || form.password.length < 8} style={button(true)}>+ ADD STUDENT</button>
            </div>

            <div style={label}>[ STUDENTS ]</div>
            {students.length === 0 ? (
              <div style={{ color: t.secondary, fontSize: '12px' }}>&gt;&gt; No students yet. Add one above.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', color: t.primary, minWidth: '760px' }}>
                  <thead>
                    <tr style={{ color: t.secondary, fontSize: '10px', letterSpacing: '1px', textAlign: 'left' }}>
                      {['USERNAME', 'PATH', 'LEVEL', 'PROGRESS', 'LAST ACTIVE', ''].map(h => <th key={h} style={{ padding: '8px', borderBottom: `1px solid ${t.border}`, fontWeight: 'normal' }}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(s => {
                      const path = languages[s.language]
                      const prog = path ? pathProgress(path, s.completed_levels ?? []) : null
                      const lvl = levelInfo(s.xp ?? 0)
                      return (
                        <tr key={s.id} className="t-row" style={{ borderBottom: `1px solid ${t.border}` }}>
                          <td style={{ padding: '10px 8px' }}>{s.username}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <select aria-label={`Path for ${s.username}`} value={s.language} disabled={busy} style={{ ...input, padding: '5px 8px', fontSize: '11px' }}
                              onChange={e => { const language = e.target.value; run(async () => { await classAdmin({ action: 'update_student', student_id: s.id, language }); await reloadStudents() }, `${s.username}'s path changed.`) }}>
                              {PATH_OPTIONS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                            </select>
                          </td>
                          <td style={{ padding: '10px 8px' }}>LVL {lvl.level} · {lvl.title}<div style={{ color: t.secondary, fontSize: '10px' }}>{s.xp ?? 0} XP</div></td>
                          <td style={{ padding: '10px 8px', minWidth: '140px' }}>
                            {prog && <>
                              <div style={{ fontSize: '11px' }}>{prog.doneLevels}/{prog.totalLevels} levels · {prog.percent}%</div>
                              <div style={{ background: t.bgTertiary, height: '4px', marginTop: '4px' }}><div style={{ width: `${prog.percent}%`, height: '100%', background: t.primary }} /></div>
                            </>}
                          </td>
                          <td style={{ padding: '10px 8px', color: t.secondary }}>{s.last_login ?? 'never'}</td>
                          <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                            <button style={{ ...button(true), padding: '5px 10px', marginRight: '6px' }} onClick={() => openDetail(s)}>VIEW</button>
                            <button style={{ ...button(), padding: '5px 10px', marginRight: '6px' }} onClick={() => { setResetFor(resetFor === s.id ? null : s.id); setNewPassword('') }}>PASSWORD</button>
                            <button style={{ ...button(), padding: '5px 10px', borderColor: '#ff4444', color: '#ff4444' }} onClick={() => {
                              if (!window.confirm(`Remove ${s.username}? Their account and progress are deleted.`)) return
                              run(async () => { await classAdmin({ action: 'remove_student', student_id: s.id }); await reloadStudents() }, `${s.username} removed.`)
                            }}>REMOVE</button>
                            {resetFor === s.id && (
                              <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                <input aria-label={`New password for ${s.username}`} placeholder="new password (8+)" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={{ ...input, padding: '5px 8px', width: '150px' }} />
                                <button disabled={newPassword.length < 8} style={{ ...button(true), padding: '5px 10px' }} onClick={() => run(async () => { await classAdmin({ action: 'update_student', student_id: s.id, password: newPassword }); setResetFor(null) }, `${s.username}'s password changed.`)}>SAVE</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {nav === 'classes' && detail && (() => {
          const { student, timings } = detail
          const path = languages[student.language]
          const lvl = levelInfo(student.xp ?? 0)
          const done = timings.filter(x => x.done)
          const timed = done.filter(x => x.minutes !== undefined)
          const avg = timed.length ? Math.round(timed.reduce((a, x) => a + (x.minutes ?? 0), 0) / timed.length) : undefined
          return (
            <div>
              <button style={{ ...button(), marginBottom: '18px' }} onClick={() => setDetail(null)}>← BACK TO CLASS</button>
              <div style={{ color: t.primary, fontSize: '20px', letterSpacing: '2px' }}>{student.username}</div>
              <div style={{ color: t.secondary, fontSize: '12px', margin: '4px 0 18px' }}>{path?.field} path · LVL {lvl.level} {lvl.title} · {student.xp ?? 0} XP · {student.streak ?? 0}-day streak</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '22px' }}>
                {[['LEVELS DONE', `${done.length}/${timings.length}`], ['AVG TIME / LEVEL', formatMinutes(avg)], ['CODE RUNS', String(detail.runs)], ['TUTOR QUESTIONS', String(detail.tutorQuestions)]].map(([k, v]) => (
                  <div key={k} style={{ background: t.bgSecondary, border: `1px solid ${t.border}`, padding: '12px 14px' }}>
                    <div style={{ color: t.secondary, fontSize: '9px', letterSpacing: '2px' }}>{k}</div>
                    <div style={{ color: t.primary, fontSize: '18px', marginTop: '4px' }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={label}>[ LEVELS · WHEN REACHED AND TIME TAKEN ]</div>
              {path?.steps.map((step, si) => (
                <div key={step.name} style={{ marginBottom: '16px' }}>
                  <div style={{ color: t.primary, fontSize: '12px', letterSpacing: '1px', marginBottom: '6px' }}>{String(si + 1).padStart(2, '0')} {step.name}</div>
                  {timings.filter(x => x.stepIndex === si).map(x => (
                    <div key={x.levelId} style={{ display: 'grid', gridTemplateColumns: '24px 1fr 150px 130px', gap: '8px', fontSize: '11px', padding: '5px 8px', borderBottom: `1px solid ${t.border}`, color: x.done ? t.primary : t.secondary }}>
                      <span>{x.done ? '✓' : '·'}</span>
                      <span>{x.title}</span>
                      <span>{x.done ? `reached ${formatWhen(x.reachedAt)}` : x.startedAt ? 'in progress' : 'not started'}</span>
                      <span>{x.done ? `took ${formatMinutes(x.minutes)}` : ''}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )
        })()}
      </div>
    </div>
  )
}
