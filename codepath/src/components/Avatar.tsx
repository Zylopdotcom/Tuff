import { useState } from 'react'

// A profile picture, or the first letter of the name when there is none or it can't be loaded.
export default function Avatar({ name, url, size }: { name: string; url?: string | null; size: number }) {
  const [broken, setBroken] = useState('')
  return (
    <span className="cp-avatar" style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.42)) }} aria-hidden="true">
      {url && url !== broken ? <img src={url} alt="" loading="lazy" width={size} height={size} onError={() => setBroken(url)} /> : (name[0] ?? '?').toUpperCase()}
    </span>
  )
}
