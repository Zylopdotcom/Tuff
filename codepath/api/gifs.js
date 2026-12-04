// GIF search for the class chat, through GIPHY.
//
// GET /api/gifs              trending GIFs
// GET /api/gifs?q=happy      search
// GET /api/gifs?...&offset=24  the next page
//
// The GIPHY key stays on the server (GIPHY_API_KEY). Only GIFs rated "g" (fit for a school) are
// returned, and Vercel's CDN caches each answer, so the free GIPHY key (100 requests an hour)
// goes a long way: the same search from a whole class costs GIPHY one request an hour.

const GIPHY = 'https://api.giphy.com/v1/gifs'
const PAGE = 24
const MAX_QUERY = 50 // GIPHY's own limit for q
const MAX_OFFSET = 480
// Must match the check on class_messages.media_url in the database.
const MEDIA_URL = /^https:\/\/(media[0-9]?\.giphy\.com|i\.giphy\.com)\/[A-Za-z0-9._~/?&=%+-]+$/
const MAX_SIZE = 1000
const MAX_URL = 600

function rendition(images, name) {
  const r = images?.[name]
  const width = Math.round(Number(r?.width))
  const height = Math.round(Number(r?.height))
  if (!r || typeof r.url !== 'string' || r.url.length > MAX_URL || !MEDIA_URL.test(r.url)) return null
  if (!(width >= 1 && width <= MAX_SIZE && height >= 1 && height <= MAX_SIZE)) return null
  return { url: r.url, width, height }
}

// Only what the chat needs: the 200px-high GIF to send and a 100px-high one for the picker.
function toGif(item) {
  const full = rendition(item?.images, 'fixed_height')
  if (!full) return null
  const preview = rendition(item.images, 'fixed_height_small') ?? full
  const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim().slice(0, 120) : 'GIF'
  return { id: String(item.id), title, url: full.url, width: full.width, height: full.height, preview: preview.url }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Browsers say which site a request comes from; other websites can't use this endpoint
  // through their visitors. (Scripts can fake it: this is a filter, the cache does the rest.)
  const site = req.headers['sec-fetch-site']
  if (site && site !== 'same-origin' && site !== 'none') {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const q = typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase().replace(/\s+/g, ' ') : ''
  const offset = req.query?.offset === undefined ? 0 : Number(req.query.offset)
  if (q.length > MAX_QUERY) return res.status(400).json({ error: `Search for at most ${MAX_QUERY} characters` })
  if (!Number.isInteger(offset) || offset < 0 || offset > MAX_OFFSET) return res.status(400).json({ error: 'Invalid offset' })

  const key = process.env.GIPHY_API_KEY
  if (!key) {
    console.error('GIPHY_API_KEY is not set')
    return res.status(503).json({ error: 'GIFs are not set up' })
  }

  const params = new URLSearchParams({ api_key: key, limit: String(PAGE), offset: String(offset), rating: 'g', bundle: 'messaging_non_clips' })
  if (q) {
    params.set('q', q)
    params.set('lang', 'en')
  }

  try {
    const response = await fetch(`${GIPHY}/${q ? 'search' : 'trending'}?${params}`)
    if (!response.ok) {
      console.error('GIPHY error:', response.status)
      return res.status(502).json({ error: 'GIF search failed' })
    }
    const data = await response.json()
    const gifs = (Array.isArray(data?.data) ? data.data : []).map(toGif).filter(Boolean)
    const next = gifs.length > 0 && offset + PAGE <= MAX_OFFSET ? offset + PAGE : null
    // Served from Vercel's cache for an hour, and while it refreshes for up to a day.
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    return res.status(200).json({ gifs, next })
  } catch (err) {
    console.error('GIPHY request failed:', err)
    return res.status(502).json({ error: 'GIF search failed' })
  }
}
