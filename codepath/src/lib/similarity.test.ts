import { describe, expect, it } from 'vitest'
import { SIMILAR_FROM, similarity, similarWork } from './similarity'

const original = `
const prices = [10, 20, 30]
let total = 0
let cheapest = prices[0]
for (const price of prices) {
  console.log(price)
  total += price
  if (price < cheapest) cheapest = price
}
console.log("Total: " + total)
console.log("Cheapest: " + cheapest)`

const renamed = `
// my own work, honest
const numbers = [10, 20, 30]
let sum = 0
let low = numbers[0]
for (const n of numbers) {
  console.log(n)
  sum += n
  if (n < low) low = n
}
console.log("Total: " + sum)   // the total
console.log("Cheapest: " + low)`

const different = `
function report(items) {
  const sorted = [...items].sort((a, b) => a - b)
  return { sum: items.reduce((x, y) => x + y, 0), smallest: sorted[0] }
}
const result = report([10, 20, 30])
console.log(\`Total: \${result.sum}\`, \`Cheapest: \${result.smallest}\`)`

describe('similar work', () => {
  it('sees through new names, comments and spacing', () => {
    expect(similarity(original, renamed)).toBe(1)
  })

  it('leaves a different solution to the same task alone', () => {
    expect(similarity(original, different)!).toBeLessThan(0.3)
  })

  it('says nothing about short answers', () => {
    expect(similarity('print("hi")', 'print("hi")')).toBeNull()
  })

  it('does not count the starter code that everyone received', () => {
    expect(similarity(original, renamed, original)).toBeNull()
  })

  it('names the closest classmate on both sides', () => {
    const found = similarWork([{ student_id: 'sara', code: original }, { student_id: 'lina', code: different }, { student_id: 'omar', code: renamed }])
    expect(found.get('sara')).toEqual({ other: 'omar', score: 1 })
    expect(found.get('omar')?.other).toBe('sara')
    expect(found.has('lina')).toBe(false)
    expect(SIMILAR_FROM).toBeGreaterThanOrEqual(0.8) // a note to a teacher needs a high bar
  })
})
