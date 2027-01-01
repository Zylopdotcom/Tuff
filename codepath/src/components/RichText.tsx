// Shows ``` blocks and `inline code` as code, and everything else as plain text. Code always reads
// left to right, also inside an Arabic answer.
const inline = (text: string) => text.replace(/\*\*(.+?)\*\*/g, '$1').split(/`([^`\n]+)`/)
  .map((part, i) => (i % 2 === 1 ? <code key={i} dir="ltr">{part}</code> : part))

export default function RichText({ text, color }: { text: string; color?: string }) {
  return (
    <div className="cp-rich" style={{ color }}>
      {text.split(/```[a-zA-Z+#]*\n?/).map((part, i) =>
        i % 2 === 1 ? <pre key={i} className="cp-code" dir="ltr">{part.trim()}</pre> : <span key={i}>{inline(part)}</span>)}
    </div>
  )
}
