import { useEffect, useRef, useState } from 'react'
import { EDITOR_NAMES } from '../data/languages'
import { type Run, type RunResult, MAX_LINES, MAX_LINE_CHARS, runJavaScript, runPython, previewDocument, usesPage, runnableLanguage } from '../lib/runner'

type Props = {
  code: string
  lang: string
  label?: string
  // Called after every run, and again (isNew false) when the page in the preview prints more.
  onResult?: (run: Run, isNew: boolean) => void
  // Without it, errors are shown but there is no button to explain them.
  onExplainError?: (errorText: string) => void
}

const PREVIEW_MS = { react: 20_000, other: 4000 } // the longest to wait for a preview that is still loading

const ELSEWHERE: Record<string, string> = {
  node: 'Node.js runs on a computer, not in the browser. Run your file there with "node yourfile.js"; EduBot checks your code by reading it.',
  shell: 'These commands need a real terminal. Try them there, then write them here; EduBot checks them by reading.',
}

// The RUN button with the program's output, its charts, or a live page.
export default function RunPanel({ code, lang, label = 'RUN', onResult, onExplainError }: Props) {
  const kind = runnableLanguage(lang)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const [result, setResult] = useState<RunResult | null>(null)
  const [preview, setPreview] = useState<{ doc: string; key: number } | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const live = useRef<{ result: RunResult; code: string; shown: boolean; ready: () => void } | null>(null)

  // Output from the preview. It keeps arriving while the person uses the page, e.g. clicks a button.
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const run = live.current
      if (!run || !frame.current || e.source !== frame.current.contentWindow || !e.data?.__codepath) return
      const m = e.data
      if (m.type === 'ready') { run.ready(); return }
      if (m.type === 'out' && run.result.lines.length < MAX_LINES) {
        run.result = { ...run.result, lines: [...run.result.lines, { stream: m.stream === 'err' ? 'err' : 'out', text: String(m.text).slice(0, MAX_LINE_CHARS) }] }
      } else if (m.type === 'error' && !run.result.error) {
        run.result = { ...run.result, error: { message: String(m.message).slice(0, MAX_LINE_CHARS), line: Number(m.line) || undefined } }
      } else return
      if (run.shown) { setResult(run.result); onResult?.({ result: run.result, code: run.code }, false) }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onResult])

  if (!kind) {
    if (lang === 'text') return null
    return <div className="cp-muted">&gt;&gt; {ELSEWHERE[lang] ?? `${EDITOR_NAMES[lang] ?? lang} can't run inside the browser. Write your code here; EduBot checks it by reading it.`}</div>
  }

  async function showPreview() {
    const doc = await previewDocument(code, kind!)
    return new Promise<RunResult>(resolve => {
      const start = performance.now()
      const done = () => {
        clearTimeout(timer)
        const run = live.current!
        run.shown = true
        run.result = { ...run.result, durationMs: Math.round(performance.now() - start) }
        resolve(run.result)
      }
      const timer = setTimeout(done, kind === 'react' ? PREVIEW_MS.react : PREVIEW_MS.other)
      live.current = { result: { lines: [], images: [], timedOut: false, durationMs: 0 }, code, shown: false, ready: done }
      setPreview({ doc, key: start })
    })
  }

  async function run() {
    if (running) return
    setRunning(true)
    setResult(null)
    setStatus(kind === 'react' ? 'Starting React...' : 'Running...')
    const inPage = kind === 'html' || kind === 'react' || (kind === 'javascript' && usesPage(code))
    if (!inPage) { live.current = null; setPreview(null) }
    const res = inPage ? await showPreview() : kind === 'python' ? await runPython(code, setStatus) : await runJavaScript(code)
    setResult(res)
    setRunning(false)
    onResult?.({ result: res, code }, true)
  }

  const error = result?.error && `${result.error.line ? `Line ${result.error.line}: ` : ''}${result.error.message}`

  return (
    <div className="cp-stack" style={{ gap: '10px' }}>
      <div>
        <button className="cp-btn" onClick={run} disabled={running} style={{ borderColor: '#00ff88', color: '#00ff88' }}>
          {running ? status.toUpperCase() : `▶ ${label}`}
        </button>
      </div>

      {preview && (
        <div className="cp-editor">
          <div className="cp-editor-bar"><span>PREVIEW</span></div>
          <iframe key={preview.key} ref={frame} title="Preview of your page" sandbox="allow-scripts allow-modals allow-forms allow-popups allow-popups-to-escape-sandbox"
            srcDoc={preview.doc} style={{ display: 'block', width: '100%', height: '260px', border: 'none', background: '#fff' }} />
        </div>
      )}

      {result && (!preview || result.lines.length > 0 || error) && (
        <div className="cp-editor" role="status">
          <div className="cp-editor-bar"><span>OUTPUT</span><span>{error ? '✗ STOPPED WITH AN ERROR' : '✓ RAN'} · {result.durationMs} ms</span></div>
          <div className="cp-output" dir="ltr" tabIndex={0} aria-label="Program output" hidden={!result.lines.length && !error && result.images.length > 0}>
            {!result.lines.length && !error && (
              <div className="cp-muted">(nothing printed; use {lang === 'python' ? 'print()' : 'console.log()'} to show values)</div>
            )}
            {result.lines.map((l, i) => <div key={i} style={{ color: l.stream === 'err' ? '#ffb02e' : undefined }}>{l.text || ' '}</div>)}
            {error && <div style={{ color: '#ff6b6b' }}>{error}</div>}
          </div>
          {result.images.map((img, i) => (
            <img key={i} src={`data:image/png;base64,${img}`} alt={`Chart ${i + 1}`} style={{ display: 'block', maxWidth: '100%', background: '#fff', margin: '0 auto 12px' }} />
          ))}
          {error && !result.timedOut && onExplainError && (
            <div style={{ padding: '0 14px 12px' }}><button className="cp-btn small" onClick={() => onExplainError(error)}>EXPLAIN THIS ERROR</button></div>
          )}
        </div>
      )}
    </div>
  )
}
