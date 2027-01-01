import { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { preloadEditor, TOUCH } from '../lib/editor'
import { EDITOR_NAMES } from '../data/languages'

type Props = { value: string; onChange: (code: string) => void; lang: string; height?: number; placeholder?: string }

const MONACO: Record<string, string> = { react: 'javascript', node: 'javascript' } // others use their own name
const KEYS = ['{', '}', '(', ')', '[', ']', '<', '>', '/', '"', "'", '=', ';', ':', '+', '-', '*', '_', '#', '&', '|', '!', '$']
const INDENT: Record<string, string> = { python: '    ', csharp: '    ', kotlin: '    ', swift: '    ', cpp: '    ' }

// The code box: Monaco on computers; a plain text box with a row of code symbols on touch screens, for
// answers in words, and when Monaco can't be downloaded.
export default function CodeEditor({ value, onChange, lang, height = TOUCH ? 240 : 340, placeholder }: Props) {
  const [failed, setFailed] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const words = lang === 'text'
  const plain = TOUCH || failed || words

  useEffect(() => {
    let current = true
    if (!words) preloadEditor().catch(() => current && setFailed(true))
    return () => { current = false }
  }, [words])

  function insert(text: string) {
    const el = box.current
    if (!el) return
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end')
    el.focus()
    onChange(el.value)
  }

  return (
    <div className="cp-editor">
      <div className="cp-editor-bar"><span>{words ? 'YOUR ANSWER' : 'CODE EDITOR'}</span><span>{words ? '' : EDITOR_NAMES[lang] ?? lang}</span></div>
      {plain ? (
        <>
          <textarea ref={box} className={`cp-plain ${words ? 'words' : ''}`} style={{ height }} value={value} onChange={e => onChange(e.target.value)}
            aria-label={words ? 'Your answer' : 'Code editor'} placeholder={placeholder} dir={words ? 'auto' : 'ltr'}
            spellCheck={words} autoCapitalize={words ? undefined : 'off'} autoComplete="off" autoCorrect={words ? undefined : 'off'} />
          {TOUCH && !words && (
            <div className="cp-keys" role="toolbar" aria-label="Code symbols">
              {/* Not taking the focus keeps the phone's keyboard open. */}
              <button type="button" aria-label="Indent" onPointerDown={e => e.preventDefault()} onClick={() => insert(INDENT[lang] ?? '  ')}>⇥</button>
              {KEYS.map(k => <button type="button" key={k} onPointerDown={e => e.preventDefault()} onClick={() => insert(k)}>{k}</button>)}
            </div>
          )}
        </>
      ) : (
        <Editor height={height} language={MONACO[lang] ?? lang} value={value} onChange={v => onChange(v ?? '')} theme="vs-dark"
          loading={<span className="cp-muted">Loading the editor...</span>}
          options={{
            fontSize: 14, fontFamily: "'Share Tech Mono', Consolas, monospace", minimap: { enabled: false }, scrollBeyondLastLine: false,
            ariaLabel: 'Code editor', wordWrap: 'on', tabSize: INDENT[lang]?.length ?? 2, padding: { top: 10, bottom: 10 },
            scrollbar: { alwaysConsumeMouseWheel: false }, // the page keeps scrolling when the mouse is over the editor
          }} />
      )}
    </div>
  )
}
