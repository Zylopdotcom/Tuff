// Code saved from the playground. The database lets people read and change only their own.
import { supabase } from './supabase'

export const PLAY_LANGUAGES = ['javascript', 'python', 'html'] as const
export type PlayLanguage = (typeof PLAY_LANGUAGES)[number]
export type Snippet = { id: string; title: string; language: PlayLanguage; code: string; updated_at: string }

export const LIMITS = { title: 80, code: 20_000 } // also enforced by the database
const COLUMNS = 'id, title, language, code, updated_at'

export async function mySnippets(): Promise<Snippet[]> {
  const { data, error } = await supabase.from('snippets').select(COLUMNS).order('updated_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function saveSnippet(s: Pick<Snippet, 'title' | 'language' | 'code'>, id?: string): Promise<Snippet> {
  const { data, error } = await (id ? supabase.from('snippets').update(s).eq('id', id) : supabase.from('snippets').insert(s)).select(COLUMNS).single()
  if (error) throw error
  return data
}

export async function deleteSnippet(id: string) {
  const { error } = await supabase.from('snippets').delete().eq('id', id)
  if (error) throw error
}
