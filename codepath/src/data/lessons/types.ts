// One level's lesson. `say` explains the idea, `code` shows it, `tip` helps with the challenge.
// In every question the right answer is written FIRST; the app shuffles the options.
export type Question = { q: string; options: [right: string, ...wrong: [string, string, string]]; why: string }
export type Lesson = { say: string; code: string; tip: string; quiz: [Question, Question, Question] }
// Keys are "<step index>:<level id>", e.g. "1:3".
export type LessonBook = Record<string, Lesson>

// A short way to write a question: q(question, [right, wrong, wrong, wrong], why)
export const q = (question: string, options: Question['options'], why: string): Question => ({ q: question, options, why })

export const QUESTIONS_PER_LESSON = 3
