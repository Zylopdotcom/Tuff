// Talking to the AI through our own server (api/chat.js), which holds the key and the limits.
import { supabase } from './supabase'

export type ChatMessage = { role: 'user' | 'assistant'; content: string }

// Carries a message that can be shown to the user as it is.
export class AIError extends Error {}
export const aiErrorText = (e: unknown, fallback: string) => `[ ERROR ] ${e instanceof AIError ? e.message : fallback}`

async function request(body: Record<string, unknown>, signedIn: boolean) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (signedIn) {
    const { data } = await supabase.auth.getSession()
    if (!data.session) throw new AIError('Please log in again.')
    headers.Authorization = `Bearer ${data.session.access_token}`
  }
  const response = await fetch('/api/chat', { method: 'POST', headers, body: JSON.stringify(body) })
  if (!response.ok) {
    const message = await response.json().then(d => d?.error, () => undefined)
    throw new AIError(typeof message === 'string' ? message : `EduBot could not answer (${response.status}). Try again.`)
  }
  return response
}

// Calls onText with everything received so far, each time more arrives.
async function readStream(response: Response, onText: (text: string) => void) {
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
    onText(text)
  }
  if (!text.trim()) throw new AIError('EduBot sent an empty answer. Try again.')
  return text
}

export async function askAI(system: string, messages: ChatMessage[], maxTokens: number): Promise<string> {
  const response = await request({ max_tokens: maxTokens, system, messages }, true)
  const data = await response.json()
  if (typeof data?.text !== 'string') throw new AIError('EduBot sent an unexpected answer. Try again.')
  return data.text
}

// The same, but the answer appears while it is being written.
export async function streamAI(system: string, messages: ChatMessage[], maxTokens: number, onText: (text: string) => void) {
  return readStream(await request({ max_tokens: maxTokens, system, messages, stream: true }, true), onText)
}

// EduBot's first conversation happens before signup, so the server supplies its instructions.
export async function streamEduBot(messages: ChatMessage[], onText: (text: string) => void) {
  return readStream(await request({ purpose: 'edubot', messages, stream: true }, false), onText)
}

// The model sometimes wraps JSON in code fences or adds a sentence around it.
export function parseJson<T>(raw: string): T {
  const cleaned = raw.replace(/```json|```/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON object in reply')
  return JSON.parse(cleaned.slice(start, end + 1)) as T
}
