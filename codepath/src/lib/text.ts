// Shortens text that is sent to the AI, so requests stay inside the server's size limits.
export const clip = (text: string, max: number) => (text.length > max ? text.slice(0, max) + '\n[...truncated]' : text)
