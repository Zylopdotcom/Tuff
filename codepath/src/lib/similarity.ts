// How alike two pieces of code are, so a teacher can spot copied work. Comments, spacing and the
// starter code everyone received are ignored; renaming variables doesn't hide a copy.
const KEYWORDS = new Set(`if else elif for while do switch case break continue return function def class new import from as in of and or not
  let const var val fun func int double float string bool boolean char void public private static true false null none nil self this print println
  console log range len input lambda yield try catch except finally with struct enum interface extends async await`.split(/\s+/))
const RUN = 6 // how many tokens in a row are compared
const MIN_TOKENS = 40 // shorter answers look alike by nature

function tokens(code: string) {
  const clean = code
    .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|"""[\s\S]*?"""/g, ' ')
    .replace(/(^|\s)(\/\/|#(?!include)).*$/gm, ' ')
  return (clean.match(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|[^\s\w]/g) ?? [])
    .map(t => (/^[A-Za-z_]/.test(t) && !KEYWORDS.has(t.toLowerCase()) ? 'name' : t))
}

function runs(list: string[]) {
  const set = new Set<string>()
  for (let i = 0; i + RUN <= list.length; i++) set.add(list.slice(i, i + RUN).join(' '))
  return set
}

// 0 to 1, or null when either answer is too short to say anything.
export function similarity(a: string, b: string, starter = ''): number | null {
  const given = runs(tokens(starter))
  const [ta, tb] = [tokens(a), tokens(b)]
  if (ta.length < MIN_TOKENS || tb.length < MIN_TOKENS) return null
  const own = (t: string[]) => new Set([...runs(t)].filter(r => !given.has(r)))
  const [ra, rb] = [own(ta), own(tb)]
  if (ra.size < RUN || rb.size < RUN) return null
  let shared = 0
  for (const r of ra) if (rb.has(r)) shared++
  return shared / (ra.size + rb.size - shared)
}

export const SIMILAR_FROM = 0.8

// For each student, the classmate whose code is most like theirs (only when it is very alike).
export function similarWork(submissions: { student_id: string; code: string }[], starter = '') {
  const found = new Map<string, { other: string; score: number }>()
  submissions.forEach((a, i) => submissions.slice(i + 1).forEach(b => {
    const score = similarity(a.code, b.code, starter)
    if (score === null || score < SIMILAR_FROM) return
    for (const [me, other] of [[a.student_id, b.student_id], [b.student_id, a.student_id]]) {
      if (score > (found.get(me)?.score ?? 0)) found.set(me, { other, score })
    }
  }))
  return found
}
