// Today's goal and quests, worked out from the XP earned today.
import { lastDays, localDate } from './dates'
import type { XpEvent } from './progress'

export type Quest = { id: 'level' | 'practice' | 'interview' | 'goal'; text: string; done: boolean }

const dayOf = (e: XpEvent) => localDate(new Date(e.created_at))

// pathDone: no level is left to finish, so a mock interview takes that quest's place.
export function today(events: XpEvent[], goal: number, pathDone: boolean, now = new Date()) {
  const mine = events.filter(e => dayOf(e) === localDate(now))
  const xp = mine.reduce((n, e) => n + e.amount, 0)
  const did = (reason: string) => mine.some(e => e.reason === reason)
  const quests: Quest[] = [
    pathDone ? { id: 'interview', text: 'Do a mock interview', done: did('interview') } : { id: 'level', text: 'Finish a level', done: did('level') },
    { id: 'practice', text: 'Do a practice session', done: did('practice') },
    { id: 'goal', text: `Reach ${goal} XP`, done: xp >= goal },
  ]
  return { xp, quests }
}

// XP for each of the last 7 days, oldest first.
export function xpByDay(events: XpEvent[]) {
  const sums = new Map<string, number>()
  events.forEach(e => sums.set(dayOf(e), (sums.get(dayOf(e)) ?? 0) + e.amount))
  return lastDays(7).map(day => ({ day, xp: sums.get(day) ?? 0 }))
}

const TIPS = [
  'Type the example code yourself instead of copying it. Your fingers help your memory.',
  'Read the error message from the bottom up: the last line says what went wrong.',
  'Stuck for 20 minutes? Take a short walk. The answer often comes when you stop staring.',
  'Change one thing at a time, then run it again. That way you know what made the difference.',
  'Explain your code out loud, line by line. You will often hear the mistake yourself.',
  'Short daily sessions beat one long day a week. Even 15 minutes keeps it fresh.',
  'Good names are free comments: price_with_tax says more than x2.',
  'Before you write code, write the steps in plain words. Then turn each step into code.',
  'Break it on purpose: delete a bracket and see which error appears. Next time you will recognise it.',
  'A fading topic in Practice is a good thing: recalling it now makes it stick for longer.',
  'Print the value you are unsure about. Seeing it is faster than guessing it.',
  'Nobody remembers everything. Knowing what to search for is a real skill.',
  'Finish something small, then improve it. A working small version beats a big unfinished one.',
  'Look at code you wrote last month. If it looks bad now, you have learned something.',
]
// The same tip all day, a different one tomorrow.
export const tipOfTheDay = (now = new Date()) => TIPS[Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000) % TIPS.length]
