import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { resolvePath } from '../data/languages'
import { friendlyAuthError } from '../lib/auth'
import { type User, saveProfile } from '../lib/profile'
import { applyMotion, moving } from '../lib/motion'
import { linkTo } from '../lib/router'
import { supabase } from '../lib/supabase'
import { themes } from '../lib/themes'
import { useTheme } from '../lib/useTheme'
import { GOALS } from '../lib/xp'
import Avatar from './Avatar'

type Props = {
  user: User
  onUserUpdate: (changes: Partial<User>) => void // only what changed
  onLogout: () => Promise<void>
}

type Message = { bad?: boolean; text: string } | null

const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const MIN_PASSWORD = 8

const Note = ({ message }: { message: Message }) => (
  <div role="status">{message && <div className={`cp-note ${message.bad ? 'bad' : 'ok'}`}>{message.text}</div>}</div>
)

export default function Settings({ user, onUserUpdate, onLogout }: Props) {
  const { setThemeId, themeId } = useTheme()
  const [motion, setMotion] = useState(moving)
  const student = user.role === 'student' // their teacher manages the account and the path
  const learner = !user.role || user.role === 'learner'

  return (
    <div className="cp-stack" style={{ maxWidth: '720px', gap: '18px' }}>
      <Profile user={user} student={student} onUserUpdate={onUserUpdate} />

      {user.role !== 'teacher' && (
        <section className="cp-card cp-stack">
          <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ LEARNING ]</h2>
          <Goal user={user} onUserUpdate={onUserUpdate} />
          <div>
            <div className="cp-muted">Your path</div>
            <div style={{ fontSize: '18px' }}>{resolvePath(user.language).field} · {resolvePath(user.language).firstLanguage}</div>
            {learner ? (
              <>
                <p className="cp-muted" style={{ margin: '6px 0 10px' }}>Want a different one? Talk to EduBot again. Your progress on each path is kept, so you can come back to it.</p>
                <a className="cp-btn" {...linkTo('/start')}>CHANGE MY PATH</a>
              </>
            ) : <p className="cp-muted">Your teacher chose this path for your class.</p>}
          </div>
        </section>
      )}

      <section className="cp-card">
        <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: '0 0 12px' }}>[ THEME ]</h2>
        <div className="cp-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
          {Object.values(themes).map(th => (
            <button key={th.id} aria-pressed={themeId === th.id} onClick={() => setThemeId(th.id)}
              style={{ background: th.bg, color: th.primary, border: `${themeId === th.id ? 2 : 1}px solid ${themeId === th.id ? th.primary : th.borderSecondary}`, padding: '14px', textAlign: 'left', cursor: 'pointer' }}>
              <span style={{ display: 'block', letterSpacing: '1px', marginBottom: '10px' }}>{themeId === th.id ? '✓ ' : ''}{th.name}</span>
              <span style={{ display: 'flex', gap: '6px' }} aria-hidden="true">
                {[th.primary, th.secondary, th.borderSecondary].map(c => <span key={c} style={{ width: 20, height: 20, borderRadius: 4, background: c }} />)}
              </span>
            </button>
          ))}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', fontSize: '15px', cursor: 'pointer' }}>
          <input type="checkbox" checked={motion} style={{ accentColor: 'var(--primary)', width: 18, height: 18 }}
            onChange={e => { setMotion(e.target.checked); applyMotion(e.target.checked ? 'on' : 'off') }} />
          <span>Animations <span className="cp-muted">· switch them off for a calm page</span></span>
        </label>
      </section>

      {!student && <Password />}

      <section className="cp-card cp-stack">
        <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ ACCOUNT ]</h2>
        <div><button className="cp-btn primary" onClick={onLogout}>LOG OUT</button></div>
        {!student && <DeleteAccount user={user} onDeleted={onLogout} />}
      </section>
    </div>
  )
}

function Profile({ user, student, onUserUpdate }: { user: User; student: boolean; onUserUpdate: Props['onUserUpdate'] }) {
  // Until someone types here, the field follows the profile, which can arrive later from another device.
  const [typed, setTyped] = useState<string | null>(null)
  const name = typed ?? user.username
  const [busy, setBusy] = useState<'photo' | 'name' | null>(null)
  const [message, setMessage] = useState<Message>(null)
  const file = useRef<HTMLInputElement>(null)

  async function saveName(e: FormEvent) {
    e.preventDefault()
    const username = name.trim()
    setBusy('name')
    try {
      await saveProfile(user.id, { username })
      onUserUpdate({ username })
      setTyped(null)
      setMessage({ text: 'Saved ✓' })
    } catch {
      setMessage({ bad: true, text: 'Your name could not be saved. Try again.' })
    }
    setBusy(null)
  }

  async function changePhoto(e: ChangeEvent<HTMLInputElement>) {
    const image = e.target.files?.[0]
    e.target.value = '' // so the same file can be chosen again
    if (!image) return
    if (!IMAGE_TYPES[image.type]) return setMessage({ bad: true, text: 'Choose a JPG, PNG, WebP or GIF picture.' })
    if (image.size > MAX_IMAGE_BYTES) return setMessage({ bad: true, text: `That picture is ${(image.size / 1024 / 1024).toFixed(1)} MB. The limit is 2 MB.` })
    setBusy('photo')
    setMessage(null)
    try {
      // Everyone may only write inside their own folder. A new name each time avoids showing an old copy.
      const bucket = supabase.storage.from('avatars')
      const fileName = `avatar_${Date.now()}.${IMAGE_TYPES[image.type]}`
      const { error } = await bucket.upload(`${user.id}/${fileName}`, image, { contentType: image.type, cacheControl: '31536000' })
      if (error) throw error
      const avatar_url = bucket.getPublicUrl(`${user.id}/${fileName}`).data.publicUrl
      await saveProfile(user.id, { avatar_url })
      onUserUpdate({ avatar_url })
      setMessage({ text: 'New photo saved ✓' })
      const { data: files } = await bucket.list(user.id)
      const old = (files ?? []).filter(f => f.name !== fileName).map(f => `${user.id}/${f.name}`)
      if (old.length) await bucket.remove(old)
    } catch (err) {
      console.error('Photo upload failed:', err)
      setMessage({ bad: true, text: 'The photo could not be uploaded. Try again.' })
    }
    setBusy(null)
  }

  return (
    <section className="cp-card cp-stack">
      <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ PROFILE ]</h2>
      <div className="cp-row" style={{ gap: '18px' }}>
        <Avatar name={user.username} url={user.avatar_url} size={76} />
        <div>
          <input ref={file} type="file" accept={Object.keys(IMAGE_TYPES).join(',')} onChange={changePhoto} hidden />
          <button className="cp-btn" disabled={!!busy} onClick={() => file.current?.click()}>{busy === 'photo' ? 'UPLOADING...' : 'CHANGE PHOTO'}</button>
          <div className="cp-muted" style={{ marginTop: '4px' }}>JPG, PNG, WebP or GIF, up to 2 MB</div>
        </div>
      </div>
      {student ? (
        <div><div className="cp-muted">Username (you log in with it)</div><div style={{ fontSize: '18px' }}>{user.username}</div></div>
      ) : (
        <>
          <form onSubmit={saveName}>
            <label className="cp-muted" htmlFor="username" style={{ display: 'block', marginBottom: '4px' }}>Name</label>
            <div className="cp-row">
              <input id="username" className="cp-field" style={{ flex: 1 }} value={name} maxLength={40} autoComplete="nickname" onChange={e => setTyped(e.target.value)} />
              <button className="cp-btn primary" disabled={!!busy || !name.trim() || name.trim() === user.username}>{busy === 'name' ? 'SAVING...' : 'SAVE'}</button>
            </div>
          </form>
          <div><div className="cp-muted">Email (can&apos;t be changed)</div><div style={{ overflowWrap: 'anywhere' }}>{user.email}</div></div>
        </>
      )}
      <Note message={message} />
    </section>
  )
}

function Goal({ user, onUserUpdate }: { user: User; onUserUpdate: Props['onUserUpdate'] }) {
  const [failed, setFailed] = useState(false)
  const goal = user.daily_goal ?? GOALS[1]

  async function choose(daily_goal: number) {
    setFailed(false)
    onUserUpdate({ daily_goal })
    try { await saveProfile(user.id, { daily_goal }) } catch {
      onUserUpdate({ daily_goal: goal })
      setFailed(true)
    }
  }

  return (
    <div role="group" aria-label="Daily goal">
      <div className="cp-muted" style={{ marginBottom: '6px' }}>Daily goal</div>
      <div className="cp-tabs">{GOALS.map(g => <button key={g} className="cp-tab" aria-pressed={g === goal} onClick={() => choose(g)}>{g} XP</button>)}</div>
      {failed && <div role="alert" className="cp-note bad" style={{ marginTop: '8px' }}>Your goal could not be saved. Try again.</div>}
    </div>
  )
}

function Password() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message>(null)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (password.length < MIN_PASSWORD) return setMessage({ bad: true, text: `Use at least ${MIN_PASSWORD} characters.` })
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (!error) setPassword('')
    setMessage(error ? { bad: true, text: friendlyAuthError(error.message).replace('[ ERROR ] ', '') } : { text: 'Password changed ✓' })
  }

  return (
    <section className="cp-card cp-stack">
      <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ PASSWORD ]</h2>
      <form onSubmit={save} className="cp-row">
        <input className="cp-field" style={{ flex: '1 1 290px' }} type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder={`new password, at least ${MIN_PASSWORD} characters`} aria-label="New password" />
        <button className="cp-btn" disabled={busy || !password}>{busy ? 'SAVING...' : 'CHANGE PASSWORD'}</button>
      </form>
      <Note message={message} />
    </section>
  )
}

function DeleteAccount({ user, onDeleted }: { user: User; onDeleted: () => Promise<void> }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function remove() {
    setBusy(true)
    setFailed(false)
    // Photos can only be removed through the storage service, so they go first; a failure there must
    // not stop the account from being deleted.
    const bucket = supabase.storage.from('avatars')
    const { data: files } = await bucket.list(user.id)
    if (files?.length) await bucket.remove(files.map(f => `${user.id}/${f.name}`))
    // Deletes the login; the profile, progress and everything else go with it.
    const { error } = await supabase.rpc('delete_account')
    if (!error) return onDeleted()
    setBusy(false)
    setFailed(true)
  }

  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
      <p className="cp-muted" style={{ marginBottom: '10px' }}>
        {user.role === 'teacher'
          ? "Deleting your account removes your classes with their chats and assignments for good. Your students' accounts stay, but nobody can manage them any more, so remove the students you no longer need first."
          : 'Deleting your account removes your progress, certificates and saved code for good.'}
      </p>
      {asking ? (
        <div className="cp-row" role="alert">
          <span>Are you sure?</span>
          <button className="cp-btn danger" onClick={remove} disabled={busy}>{busy ? 'DELETING...' : 'YES, DELETE EVERYTHING'}</button>
          <button className="cp-btn" onClick={() => setAsking(false)} disabled={busy}>CANCEL</button>
        </div>
      ) : <button className="cp-btn danger" onClick={() => setAsking(true)}>DELETE ACCOUNT</button>}
      {failed && <div role="alert" className="cp-note bad" style={{ marginTop: '10px' }}>Your account could not be deleted. Try again.</div>}
    </div>
  )
}
