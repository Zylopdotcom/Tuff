import { useEffect, useRef, useState } from 'react'
import type { Theme } from '../lib/themes'
import { type RunResult, type OutputLine, runJavaScript, runPython, previewDocument, usesPage, runnableLanguage } from '../lib/runner'

type Props = {
  code: string
  editorLang: string
  languageName: string
  t: Theme
  // Called after every run, with the code that was run, so reviews can use the real output.
  onResult: (result: RunResult, ranCode: string) => void
  // Without it, errors are shown but there is no button to explain them.
  onExplainError?: (errorText: string) => void
}

const PREVIEW_SETTLE_MS = 1200

export default function RunPanel({ code, editorLang, languageName, t, onResult, onExplainError }: Props) {
  const runnable = runnableLanguage(editorLang)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const [result, setResult] = useState<RunResult | null>(null)
  const [preview, setPreview] = useState<{ doc: string; key: number } | null>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const previewLines = useRef<OutputLine[]>([])
  const previewError = useRef<RunResult['error']>(undefined)

  // Console output and errors from the sandboxed preview frame.
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow || !e.data?.__codepath) return
      if (e.data.type === 'out') previewLines.current.push({ stream: e.data.stream, text: String(e.data.text).slice(0, 2000) })
      if (e.data.type === 'error' && !previewError.current) previewError.current = { message: String(e.data.message) }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  if (!runnable) {
    return (
      <div style={{ color: t.secondary, fontSize: '11px', lineHeight: 1.7, marginBottom: '16px' }}>
        {onExplainError
          ? <>&gt;&gt; {languageName} can't run inside the browser. Run it in your own tools (see the step's resources), then paste any error into <b>EXPLAIN AN ERROR</b>.</>
          : <>&gt;&gt; {languageName} can't run inside the browser. Write your code here; EduBot checks it by reading it when you submit.</>}
      </div>
    )
  }

  async function run() {
    if (running) return
    const ranCode = code
    setRunning(true)
    setResult(null)
    setStatus('Running...')
    let res: RunResult
    if (runnable === 'html' || (runnable === 'javascript' && usesPage(ranCode))) {
      previewLines.current = []
      previewError.current = undefined
      const start = performance.now()
      setPreview({ doc: previewDocument(ranCode, editorLang), key: Date.now() })
      await new Promise(r => setTimeout(r, PREVIEW_SETTLE_MS))
      res = { lines: [...previewLines.current], images: [], timedOut: false, durationMs: Math.round(performance.now() - start), error: previewError.current }
    } else {
      setPreview(null)
      res = runnable === 'python' ? await runPython(ranCode, setStatus) : await runJavaScript(ranCode)
    }
    setResult(res)
    setStatus('')
    setRunning(false)
    onResult(res, ranCode)
  }

  const box = { border: `1px solid ${t.border}`, background: t.bgTertiary }

  return (
    <div style={{ marginBottom: '16px' }}>
      <button
        onClick={run}
        disabled={running}
        style={{ background: 'transparent', border: `1px solid #00ff88`, color: '#00ff88', padding: '10px 22px', fontFamily: t.font, fontSize: '12px', letterSpacing: '2px', cursor: running ? 'wait' : 'pointer', opacity: running ? 0.6 : 1, marginBottom: '10px' }}
      >
        {running ? status.toUpperCase() || 'RUNNING...' : '[ ▶ RUN ]'}
      </button>

      {preview && (
        <div style={{ ...box, marginBottom: '10px' }}>
          <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px', padding: '6px 12px', borderBottom: `1px solid ${t.border}` }}>PREVIEW</div>
          <iframe
            key={preview.key}
            ref={frameRef}
            title="Code preview"
            sandbox="allow-scripts allow-modals"
            srcDoc={preview.doc}
            style={{ width: '100%', height: '240px', border: 'none', background: '#fff' }}
          />
        </div>
      )}

      {result && (
        <div style={box}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: t.secondary, fontSize: '10px', letterSpacing: '2px', padding: '6px 12px', borderBottom: `1px solid ${t.border}` }}>
            <span>OUTPUT</span>
            <span>{result.error ? 'FAILED' : 'OK'} · {result.durationMs} ms</span>
          </div>
          <div style={{ padding: '10px 12px', fontFamily: "'Share Tech Mono', monospace", fontSize: '12px', lineHeight: 1.6, maxHeight: '260px', overflowY: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {result.lines.length === 0 && !result.error && result.images.length === 0 && (
              <div style={{ color: t.secondary }}>(no output; use {editorLang === 'python' ? 'print()' : 'console.log()'} to show values)</div>
            )}
            {result.lines.map((l, i) => (
              <div key={i} style={{ color: l.stream === 'err' ? '#ffb02e' : t.primary }}>{l.text}</div>
            ))}
            {result.images.map((img, i) => (
              <img key={i} src={`data:image/png;base64,${img}`} alt={`Chart ${i + 1}`} style={{ maxWidth: '100%', background: '#fff', marginTop: '8px' }} />
            ))}
            {result.error && (
              <div style={{ color: '#ff6b6b', marginTop: result.lines.length ? '8px' : 0 }}>
                {result.error.line ? `Line ${result.error.line}: ` : ''}{result.error.message}
              </div>
            )}
          </div>
          {result.error && !result.timedOut && onExplainError && (
            <div style={{ padding: '0 12px 10px' }}>
              <button
                onClick={() => onExplainError(`${result.error!.line ? `Line ${result.error!.line}: ` : ''}${result.error!.message}`)}
                style={{ background: 'transparent', border: `1px solid ${t.secondary}`, color: t.secondary, padding: '6px 14px', fontFamily: t.font, fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' }}
              >
                [ EXPLAIN THIS ERROR ]
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
