// The curriculum is written down in several places. These tests keep them in step.
import { describe, expect, it } from 'vitest'
import sql from '../../supabase/migrations/20270101_server_side_progress.sql?raw'
import { describeCertificate } from '../data/certificates'
import { PATH_CARDS } from '../data/landing'
import { editorFor, languages } from '../data/languages'
import { QUESTIONS_PER_LESSON } from '../data/lessons/types'
import { lessonFor, lessonKey, loadLessons } from './lessons'
import { findSyntaxError } from './runner'

const paths = Object.values(languages)

describe.each(paths.map(p => [p.id, p] as const))('lessons of %s', (_, path) => {
  const levels = path.steps.flatMap((step, s) => step.levels.map(level => ({ s, level, key: lessonKey(s, level.id) })))

  it('has a complete lesson for every level, and no lesson without a level', async () => {
    const book = await loadLessons(path.id)
    expect(Object.keys(book).sort()).toEqual(levels.map(l => l.key).sort())
    for (const { s, level, key } of levels) {
      const lesson = lessonFor(book, s, level.id)!
      expect(lesson.say.length, `${key} say`).toBeGreaterThan(80)
      expect(lesson.code.trim(), `${key} code`).not.toBe('')
      expect(lesson.tip.trim(), `${key} tip`).not.toBe('')
      expect(lesson.quiz, `${key} quiz`).toHaveLength(QUESTIONS_PER_LESSON)
      for (const question of lesson.quiz) {
        expect(new Set(question.options.map(o => o.trim())).size, `${key}: four different options for "${question.q}"`).toBe(4)
        expect(question.why.trim(), `${key} why`).not.toBe('')
      }
    }
  })

  it('shows JavaScript and React examples without syntax errors', async () => {
    const book = await loadLessons(path.id)
    for (const { s, level, key } of levels.filter(l => ['javascript', 'react', 'node'].includes(editorFor(path, l.s, l.level)))) {
      const { code } = lessonFor(book, s, level.id)!
      if (!code.startsWith('# in the terminal')) expect(await findSyntaxError(code, true), key).toBeUndefined()
    }
  })

  it('numbers its levels 1, 2, 3, ... and gives each one an editor and a certificate for its step', () => {
    path.steps.forEach((step, s) => {
      expect(step.levels.map(l => l.id)).toEqual(step.levels.map((_, i) => i + 1))
      step.levels.forEach(level => expect(editorFor(path, s, level)).toBeTruthy())
      expect(describeCertificate(`${path.id}:step:${s}`)?.title).toBe(step.name)
    })
    expect(describeCertificate(`${path.id}:path`)).not.toBeNull()
  })
})

it('does not give quiz answers away by their length', async () => {
  const questions = (await Promise.all(paths.map(p => loadLessons(p.id)))).flatMap(book => Object.values(book).flatMap(l => l.quiz))
  const longest = questions.filter(({ options: [right, ...wrong] }) => wrong.every(w => w.length < right.length))
  expect(longest.length / questions.length).toBeLessThan(0.4) // 0.25 would be chance
})

describe('the same paths everywhere', () => {
  it('in the database, which awards XP only for levels that exist', () => {
    const inserted = sql.slice(sql.indexOf('insert into private.curriculum'), sql.indexOf('on conflict (path)'))
    const rows = [...inserted.matchAll(/\('(\w+)', array\[([\d,]+)\]\)/g)].map(m => [m[1], m[2].split(',').map(Number)])
    expect(Object.fromEntries(rows)).toEqual(Object.fromEntries(paths.map(p => [p.id, p.steps.map(s => s.levels.length)])))
  })

  it('on the landing page', () => {
    const shown = PATH_CARDS.map(({ id, field, language }) => ({ id, field, language }))
    expect(shown).toHaveLength(paths.length)
    expect(shown).toEqual(expect.arrayContaining(paths.map(p => ({ id: p.id, field: p.field, language: p.firstLanguage }))))
  })

  it('in what EduBot may recommend', async () => {
    const { PATHS } = await import('../../api/_edubot.js' as string) as { PATHS: { id: string; field: string; language: string }[] }
    expect(PATHS.map(p => [p.id, p.field, p.language]).sort()).toEqual(paths.map(p => [p.id, p.field, p.firstLanguage]).sort())
  })
})
