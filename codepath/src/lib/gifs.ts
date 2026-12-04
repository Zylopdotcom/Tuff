// Client for /api/gifs: GIPHY search through our own server, which keeps the key and only
// returns GIFs rated "g".
export type Gif = { id: string; title: string; url: string; width: number; height: number; preview: string }

// The server has no GIPHY key yet.
export class GifsUnavailable extends Error {}

export async function searchGifs(query: string, offset = 0): Promise<{ gifs: Gif[]; next: number | null }> {
  const params = new URLSearchParams()
  // Same normalising as the server, so identical searches hit the same cached answer.
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 50)
  if (q) params.set('q', q)
  if (offset) params.set('offset', String(offset))
  const qs = params.toString()
  const res = await fetch(`/api/gifs${qs ? `?${qs}` : ''}`)
  if (res.status === 503) throw new GifsUnavailable('GIFs are not set up')
  if (!res.ok) throw new Error(`GIF search failed (${res.status})`)
  return res.json()
}
