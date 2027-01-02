// Short path summaries for the landing page, kept apart from the full curriculum so the first
// visit stays light. src/lib/curriculum.test.ts checks that they match data/languages.ts.
export const PATH_CARDS = [
  { id: 'javascript', field: 'Web Development', language: 'JavaScript', desc: 'Websites, web apps and online stores.' },
  { id: 'python', field: 'Data & AI', language: 'Python', desc: 'Data analysis, machine learning and automation.' },
  { id: 'kotlin', field: 'Android App Development', language: 'Kotlin', desc: 'Apps for Android phones, on any computer.' },
  { id: 'swift', field: 'iOS App Development', language: 'Swift', desc: 'Apps for iPhone and iPad. Needs a Mac.' },
  { id: 'csharp', field: 'Game Development', language: 'C#', desc: '2D and 3D games with Unity.' },
  { id: 'cybersecurity', field: 'Cybersecurity', language: 'Python + Linux', desc: 'How systems are attacked, and how to protect them.' },
  { id: 'cpp', field: 'Systems & Embedded', language: 'C++', desc: 'Fast programs, robots and devices.' },
]

// One color per path, for its picture (components/PathIcon.tsx) and its card.
export const PATH_COLORS: Record<string, string> = {
  javascript: '#00fff7', python: '#b98cff', kotlin: '#00ff88', swift: '#8fd3ff', csharp: '#ffb02e', cybersecurity: '#ff6b81', cpp: '#5aa9ff',
}
