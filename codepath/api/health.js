// A small daily check (see "crons" in vercel.json). It makes one real database call, which shows
// whether the database answers and keeps the free Supabase project from being paused for
// inactivity: while it is paused, nobody can log in.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const started = Date.now()
  let database = false
  try {
    const response = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/rpc/ping`, {
      method: 'POST', headers: { apikey: process.env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(10_000),
    })
    database = response.ok
    if (!response.ok) console.error('Database check failed:', response.status)
  } catch (err) {
    console.error('Database check failed:', err?.message)
  }
  return res.status(database ? 200 : 503).json({ ok: database, database, ms: Date.now() - started })
}
