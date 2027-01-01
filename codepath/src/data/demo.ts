// The short stories that play on the landing page (components/HeroDemo.tsx): someone says what they
// enjoy, gets a path, and runs their first code. The code is real, and prints what "prints" says.
export const STORIES = [
  { likes: 'making games!', path: 'csharp', answer: 'Your path: Game Development with C#. Try it:', code: 'for (int i = 3; i > 0; i--)\n    Console.Write(i + " ");\nConsole.Write("GO!");', prints: '3 2 1 GO!' },
  { likes: 'things people can see', path: 'javascript', answer: 'Your path: Web Development with JavaScript. Try it:', code: 'const name = "Mona";\nconst hello = "Welcome, " + name;\nconsole.log(hello);', prints: 'Welcome, Mona' },
  { likes: 'numbers and patterns', path: 'python', answer: 'Your path: Data & AI with Python. Try it:', code: 'steps = [4200, 6100, 8300]\naverage = sum(steps) / len(steps)\nprint("Average:", average)', prints: 'Average: 6200.0' },
]

// Where the story is. Lines: 0 question, 1 what they like, 2 the path, 3 the code, 4 its output, 5 the reward.
export type Moment = { story: number; line: number; chars: number }
export const LAST_LINE = 5

// The moment after this one, and how many milliseconds later it comes. Lines 1 and 3 are typed.
export function after({ story, line, chars }: Moment): [Moment, number] {
  const typed = line === 1 ? STORIES[story].likes : line === 3 ? STORIES[story].code : ''
  if (chars < typed.length) return [{ story, line, chars: Math.min(chars + 2, typed.length) }, line === 1 ? 130 : 85]
  if (line < LAST_LINE) return [{ story, line: line + 1, chars: 0 }, line === 2 ? 1300 : 850]
  return [{ story: (story + 1) % STORIES.length, line: 0, chars: 0 }, 4200]
}
