// Experience points (XP) and learner levels.

export const XP = {
  levelBase: 50, // completing a level for the first time
  quizFirstTry: 10, // bonus when the quiz was right on the first try
  perHint: 10, // taken off for each hint used
  levelMin: 20, // a completed level is always worth at least this
  badge: 25,
  dailyLogin: 5,
  assignment: 40, // passing an assignment from the teacher
}

export const LEVEL_TITLES = ['Newbie', 'Apprentice', 'Coder', 'Builder', 'Hacker', 'Engineer', 'Architect', 'Wizard', 'Legend']

// Total XP needed to reach learner level n: 0, 100, 300, 600, 1000, ... (each level takes 100 more than the last).
export const xpForLevel = (n: number) => 50 * n * (n - 1)

export function levelInfo(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const start = xpForLevel(level)
  const next = xpForLevel(level + 1)
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    into: xp - start, // XP earned within this level
    needed: next - start, // XP this level takes in total
    percent: Math.round(((xp - start) / (next - start)) * 100),
  }
}

export type LevelResult = { quizFirstTry: boolean; hintsUsed: number }

export function levelXp(r: LevelResult) {
  return Math.max(XP.levelMin, XP.levelBase + (r.quizFirstTry ? XP.quizFirstTry : 0) - XP.perHint * r.hintsUsed)
}

export function interviewXp(scorePercent: number) {
  return Math.round(Math.max(0, Math.min(100, scorePercent)) / 2)
}
