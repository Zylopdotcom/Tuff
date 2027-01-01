// Dates where the user is (not UTC), as "YYYY-MM-DD".
const pad = (n: number) => String(n).padStart(2, '0')

export const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

// The last n days, oldest first, ending today.
export function lastDays(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (n - 1 - i))
    return localDate(d)
  })
}

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// "Sat", or "Sat 2 Jan" in full, for a "YYYY-MM-DD" date.
export const shortWeekday = (day: string, full = false) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', ...(full && { day: 'numeric', month: 'short' }) })
