import { languages } from './languages'

// What a certificate key ("python:step:0" or "python:path") stands for.
export function describeCertificate(key: string) {
  const [pathId, kind, index] = key.split(':')
  const path = languages[pathId]
  if (!path) return null
  if (kind === 'path') return { title: `${path.field} path`, subtitle: `All ${path.steps.length} steps completed · first language: ${path.firstLanguage}` }
  const step = path.steps[Number(index)]
  return step ? { title: step.name, subtitle: `${path.field} path · step ${Number(index) + 1} of ${path.steps.length}` } : null
}
