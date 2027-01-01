import { useState } from 'react'

export default function CopyButton({ text, label = 'COPY' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try { await navigator.clipboard.writeText(text) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return <button type="button" className="cp-btn small" onClick={copy} aria-live="polite">{copied ? 'COPIED ✓' : label}</button>
}
