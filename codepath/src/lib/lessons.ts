import type { Lesson, LessonBook, Question } from '../data/lessons/types'

// Each path's lessons are a separate file, downloaded when that path is opened.
const books = import.meta.glob<{ default: LessonBook }>(['../data/lessons/*.ts', '!../data/lessons/types.ts'])
const loaded = new Map<string, Promise<LessonBook>>()

export function loadLessons(pathId: string): Promise<LessonBook> {
  let book = loaded.get(pathId)
  if (!book) {
    book = books[`../data/lessons/${pathId}.ts`]().then(m => m.default)
    book.catch(() => loaded.delete(pathId)) // a failed download can be tried again
    loaded.set(pathId, book)
  }
  return book
}

export const lessonKey = (stepIndex: number, levelId: number) => `${stepIndex}:${levelId}`
export const lessonFor = (book: LessonBook, stepIndex: number, levelId: number): Lesson | undefined => book[lessonKey(stepIndex, levelId)]

export type ShownQuestion = { question: Question; options: string[]; correct: number }

// The right answer is always written first, so the options are shuffled before they are shown.
export function shuffled(question: Question, random: () => number = Math.random): ShownQuestion {
  const options = [...question.options]
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  return { question, options, correct: options.indexOf(question.options[0]) }
}
