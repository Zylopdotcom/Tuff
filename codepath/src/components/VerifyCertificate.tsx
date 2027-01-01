import { useEffect, useState, type FormEvent } from 'react'
import { describeCertificate } from '../data/certificates'
import { shortDate } from '../lib/dates'
import { linkTo, navigate, usePath } from '../lib/router'
import { AuthShell, Field, Message } from './AuthUi'
import Burst from './Burst'
import { primaryButton } from '../lib/auth'

type Result = { state: 'checking' } | { state: 'missing' } | { state: 'failed' } | { state: 'found'; holder: string; key: string; earned_at: string }

// Called directly rather than through the Supabase client, so this public page stays small.
async function lookUp(code: string): Promise<Result> {
  try {
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/verify_certificate`, {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: code }),
    })
    if (!response.ok) return { state: 'failed' }
    const [row] = await response.json()
    return row ? { state: 'found', ...row } : { state: 'missing' }
  } catch {
    return { state: 'failed' }
  }
}

// The code in the address. One that was copied incompletely can be impossible to decode; it is then
// looked up as it is, and not found.
function codeIn(path: string) {
  const code = path.split('/')[2] ?? ''
  try { return decodeURIComponent(code).toUpperCase() } catch { return code }
}

function Lookup({ code }: { code: string }) {
  const [result, setResult] = useState<Result>({ state: 'checking' })
  useEffect(() => {
    let current = true
    lookUp(code).then(r => { if (current) setResult(r) })
    return () => { current = false }
  }, [code])

  if (result.state === 'checking') return <Message kind="info">Checking {code}...</Message>
  if (result.state === 'failed') return <Message kind="error">[ ERROR ] Could not check right now. Try again in a minute.</Message>
  if (result.state === 'missing') return <Message kind="error">✗ No CodePath certificate has the code {code}. Check that it is typed exactly as printed.</Message>
  const about = describeCertificate(result.key)
  return (
    <div role="status" style={{ position: 'relative', border: '1px solid #00ff88', background: '#00ff8811', padding: '18px 20px', color: '#00ff88', fontSize: '15px', lineHeight: 1.8 }}>
      <Burst />
      <div style={{ fontSize: '18px', marginBottom: '6px' }}>✓ This certificate is real</div>
      <div dir="auto" style={{ color: '#fff', fontSize: '20px' }}>{result.holder}</div>
      <div>completed <b>{about?.title ?? result.key}</b></div>
      <div style={{ color: '#9fd0f5', fontSize: '14px' }}>{about?.subtitle} · {shortDate(result.earned_at)} · {code}</div>
    </div>
  )
}

// Anyone with the code printed on a certificate can check it here, for example an employer.
export default function VerifyCertificate() {
  const code = codeIn(usePath())
  const [input, setInput] = useState(code)
  function submit(e: FormEvent) {
    e.preventDefault()
    if (input.trim()) navigate(`/verify/${encodeURIComponent(input.trim().toUpperCase())}`)
  }
  return (
    <AuthShell kicker="CERTIFICATES" title="VERIFY" subtitle="Type the code printed on a CodePath certificate to check it.">
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Field label="CERTIFICATE CODE" placeholder="CP-XXXX-XXXX" value={input} maxLength={20} onChange={e => setInput(e.target.value)} autoCapitalize="characters" />
        <button type="submit" style={primaryButton(false)}>[ CHECK ]</button>
      </form>
      {code && <Lookup key={code} code={code} />}
      <a {...linkTo('/')} style={{ color: '#7cc4ff', fontSize: '14px', textAlign: 'center' }}>Go to CodePath</a>
    </AuthShell>
  )
}
