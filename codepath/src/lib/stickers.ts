// CodePath's own sticker pack for the class chat. A sticker message stores only the id;
// the drawings live in components/Sticker.tsx. Ids must match ^[a-z0-9-]{1,40}$ (checked by the database).
export const STICKERS = [
  { id: 'hello-world', label: 'Hello world' },
  { id: 'it-works', label: 'It works!' },
  { id: 'bug-fixed', label: 'Bug fixed' },
  { id: 'help', label: 'Help!' },
  { id: 'on-fire', label: 'On fire' },
  { id: 'level-up', label: 'Level up' },
  { id: 'gg', label: 'GG (good game)' },
  { id: 'thinking', label: 'Thinking...' },
  { id: 'coffee-break', label: 'Coffee break' },
  { id: 'deployed', label: 'Deployed' },
  { id: 'great-job', label: 'Great job' },
  { id: 'thank-you', label: 'Thank you' },
  { id: 'brb', label: 'Be right back' },
  { id: 'missing-semicolon', label: 'Missing ;' },
  { id: 'yalla', label: "Yalla! (let's go)" },
  { id: 'bravo', label: 'Bravo!' },
] as const

export const stickerLabel = (id: string) => STICKERS.find(s => s.id === id)?.label ?? id
