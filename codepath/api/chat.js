// The only way from the app to the AI. The key stays on this server, and this must not become a
// free general-purpose AI for anyone who finds the address:
// - Visitors can only have EduBot's "find your path" conversation; its instructions are in _edubot.js.
// - Everything else needs a login and counts toward that person's daily limit (the database
//   function use_ai). Sizes are capped for everyone.
import Anthropic from '@anthropic-ai/sdk'
import { EDUBOT_PROMPT } from './_edubot.js'

const MODEL = 'claude-haiku-4-5-20251001'
// Teachers' assignment drafts (instructions, starter code and checks) are the longest replies.
const MAX_OUTPUT_TOKENS = 1500
const MAX_MESSAGES = 50
const MAX_MESSAGE_CHARS = 12000
const MAX_SYSTEM_CHARS = 12000
const MAX_TOTAL_CHARS = 60000
const EDUBOT = { maxTokens: 800, messages: 40, userChars: 1500, totalChars: 30000 }

const fail = (status, error) => ({ status, error })

function checkMessages(messages, maxMessages, maxUserChars, maxTotal) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > maxMessages) return 'This conversation is too long. Start a new one.'
  let total = 0
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) return 'Invalid message.'
    // Plain text only: no images, documents or tool use.
    if (typeof m.content !== 'string' || !m.content) return 'Invalid message.'
    if (m.content.length > (m.role === 'user' ? maxUserChars : MAX_MESSAGE_CHARS)) return 'That message is too long.'
    total += m.content.length
  }
  return total > maxTotal ? 'This conversation is too long. Start a new one.' : null
}

// Browsers always send an Origin header on POST, so other websites can't use this through their
// visitors. Scripts can fake it: this is a filter; the login and the limits do the rest.
function isSameOrigin(req) {
  const origin = req.headers.origin
  const host = req.headers['x-forwarded-host'] || req.headers.host
  try { return !!origin && new URL(origin).host === host } catch { return false }
}

// Visitors have no account to count against, so they are limited per network address, per running
// server. A whole class can share one address at school, hence the generous number.
const WINDOW_MS = 10 * 60_000
const VISITOR_LIMIT = 300
const visitors = new Map()
function visitorAllowed(req) {
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || 'unknown'
  const now = Date.now()
  const seen = visitors.get(ip)
  if (!seen || now - seen.since > WINDOW_MS) {
    if (visitors.size > 5000) visitors.clear()
    visitors.set(ip, { since: now, count: 1 })
    return true
  }
  return ++seen.count <= VISITOR_LIMIT
}

// Checks the login and counts this request, in one database call made as that user.
async function countRequest(req) {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return fail(401, 'Please log in to use EduBot.')
  if (!url || !key) { console.error('Supabase settings are missing'); return fail(500, 'Server is not configured.') }
  try {
    const response = await fetch(`${url}/rest/v1/rpc/use_ai`, {
      method: 'POST', headers: { apikey: key, Authorization: auth, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000),
    })
    if (response.status === 401 || response.status === 403) return fail(401, 'Your login has expired. Please log in again.')
    if (!response.ok) { console.error('use_ai failed:', response.status); return fail(503, 'EduBot is unavailable right now. Try again in a minute.') }
    return (await response.json()) < 0 ? fail(429, "You've used all of today's AI help. It resets at midnight (UTC).") : null
  } catch (err) {
    console.error('use_ai unreachable:', err?.message)
    return fail(503, 'EduBot is unavailable right now. Try again in a minute.')
  }
}

// Turns the request into what we send to the AI, or says why not.
async function prepare(req) {
  if (!isSameOrigin(req)) return { problem: fail(403, 'Forbidden') }
  const body = req.body
  if (!body || typeof body !== 'object') return { problem: fail(400, 'Invalid request.') }
  const messages = () => body.messages.map(m => ({ role: m.role, content: m.content }))

  if (body.purpose === 'edubot') {
    const problem = checkMessages(body.messages, EDUBOT.messages, EDUBOT.userChars, EDUBOT.totalChars)
    if (problem) return { problem: fail(400, problem) }
    if (!visitorAllowed(req)) return { problem: fail(429, 'Too many messages from your network. Try again in a few minutes.') }
    return { payload: { model: MODEL, max_tokens: EDUBOT.maxTokens, system: EDUBOT_PROMPT, messages: messages() } }
  }

  const { max_tokens, system } = body
  if (!Number.isInteger(max_tokens) || max_tokens < 1 || max_tokens > MAX_OUTPUT_TOKENS) return { problem: fail(400, `max_tokens must be between 1 and ${MAX_OUTPUT_TOKENS}`) }
  if (typeof system !== 'string' || system.length > MAX_SYSTEM_CHARS) return { problem: fail(400, 'Invalid system prompt.') }
  const problem = checkMessages(body.messages, MAX_MESSAGES, MAX_MESSAGE_CHARS, MAX_TOTAL_CHARS - system.length)
  if (problem) return { problem: fail(400, problem) }
  const limited = await countRequest(req)
  if (limited) return { problem: limited }
  // Only validated fields go on, so callers can't pick a different model or add options such as tools.
  return { payload: { model: MODEL, max_tokens, system, messages: messages() } }
}

let client
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const { payload, problem } = await prepare(req)
  if (problem) return res.status(problem.status).json({ error: problem.error })
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY is not set')
    return res.status(500).json({ error: 'Server is not configured.' })
  }
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 60_000 })

  try {
    if (!req.body.stream) {
      const message = await client.messages.create(payload)
      const text = message.content.filter(b => b.type === 'text').map(b => b.text).join('')
      // `content` is for pages opened before this version was published.
      return res.status(200).json({ text, content: [{ type: 'text', text }], stop_reason: message.stop_reason })
    }

    // Plain text, sent on as the AI writes it.
    const stream = client.messages.stream(payload)
    res.on('close', () => { if (!res.writableEnded) stream.abort() }) // the reader left: stop paying for the rest
    for await (const event of stream) {
      if (event.type !== 'content_block_delta' || event.delta.type !== 'text_delta') continue
      if (!res.headersSent) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' })
      }
      res.write(event.delta.text)
    }
    if (!res.headersSent) return res.status(502).json({ error: 'EduBot sent an empty answer. Try again.' })
    return res.end()
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError) return
    console.error('AI request failed:', err?.status ?? '', err?.name, err?.message)
    if (res.headersSent) return res.destroy() // the browser sees a broken answer, not a complete one
    if (err instanceof Anthropic.RateLimitError) return res.status(503).json({ error: 'EduBot is very busy. Try again in a minute.' })
    return res.status(502).json({ error: 'EduBot could not answer. Try again.' })
  }
}
