import type { Theme } from '../lib/themes'

// Shows ``` blocks as code and everything else as plain text (with line breaks kept).
export default function RichText({ text, t, color }: { text: string; t: Theme; color?: string }) {
  return (
    <div dir="auto" style={{ color: color ?? t.primary, fontSize: '12px', lineHeight: 1.8, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
      {text.split(/```[a-zA-Z]*\n?/).map((part, i) =>
        i % 2 === 1
          ? <pre key={i} style={{ background: t.bgTertiary, border: `1px solid ${t.border}`, padding: '8px 10px', margin: '6px 0', whiteSpace: 'pre-wrap', fontFamily: "'Share Tech Mono', monospace", fontSize: '12px', color: t.primary }}>{part.trim()}</pre>
          : <span key={i}>{part.replace(/\*\*(.+?)\*\*/g, '$1')}</span>)}
    </div>
  )
}
