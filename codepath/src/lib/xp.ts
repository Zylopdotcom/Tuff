// Experience points (XP) and learner levels. The amounts are awarded by the database
// (supabase/migrations/20270101_server_side_progress.sql); these are only for showing them.

export const XP = { level: 50, assignment: 40, practicePerAnswer: 2 }

export const GOALS = [20, 50, 100] // XP per day to choose from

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
