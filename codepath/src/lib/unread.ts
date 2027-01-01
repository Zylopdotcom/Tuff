// How many class chat messages are new. The last message read is remembered on this device.
import { useEffect, useState } from 'react'
import { store, stored } from './storage'
import { supabase } from './supabase'

const key = (classId: string) => `codepath_read_${classId}`

export function markRead(classId: string, messageId: number) {
  if (messageId > Number(stored(key(classId)) ?? 0)) store(key(classId), String(messageId))
}

// Counted when the page changes and when the person comes back to the tab; 0 while the chat is open.
export function useUnread(classId: string | null | undefined, userId: string, page: string, chatPage: string) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!classId || page === chatPage) return
    let current = true
    async function check() {
      if (document.hidden) return
      const { count: n, error } = await supabase.from('class_messages').select('id', { count: 'exact', head: true })
        .eq('class_id', classId!).neq('sender_id', userId).gt('id', Number(stored(key(classId!)) ?? 0))
      if (current && !error) setCount(n ?? 0)
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => { current = false; document.removeEventListener('visibilitychange', check) }
  }, [classId, userId, page, chatPage])
  return page === chatPage ? 0 : count
}
