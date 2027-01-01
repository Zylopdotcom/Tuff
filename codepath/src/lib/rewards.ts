// Turns what the database awarded into the small messages the learner sees.
import { describeCertificate } from '../data/certificates'
import type { Toast } from '../components/Toasts'
import { badgeById } from './badges'
import type { User } from './profile'
import type { Progress } from './progress'
import { levelInfo } from './xp'

let lastId = 0

export function rewardToasts(before: User, p: Progress, reason: string): Toast[] {
  const list: Omit<Toast, 'id'>[] = []
  if (p.freezes_used) list.push({ icon: '🧊', kicker: 'STREAK SAVED', title: `${p.user.streak} days in a row`, note: `Used ${p.freezes_used} streak freeze${p.freezes_used === 1 ? '' : 's'} for the day${p.freezes_used === 1 ? '' : 's'} you missed` })
  if (p.xp > 0) list.push({ icon: '⚡', kicker: reason.toUpperCase(), title: `+${p.xp} XP` })
  const [was, is] = [levelInfo(before.xp ?? 0), levelInfo(p.user.xp ?? 0)]
  if (is.level > was.level) list.push({ icon: '⭐', kicker: 'LEVEL UP', title: `Level ${is.level} · ${is.title}`, party: true })
  for (const id of p.badges) {
    const b = badgeById(id)
    if (b) list.push({ icon: b.icon, kicker: 'BADGE UNLOCKED · +25 XP', title: b.name, note: b.how, party: true })
  }
  for (const c of p.certificates) list.push({ icon: '📜', kicker: 'CERTIFICATE EARNED', title: describeCertificate(c.key)?.title ?? c.key, note: 'Download it from Stats', party: true })
  return list.map(t => ({ ...t, id: ++lastId }))
}
