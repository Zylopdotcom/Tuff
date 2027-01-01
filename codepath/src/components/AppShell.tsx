import { useState, type ReactNode } from 'react'
import { linkTo } from '../lib/router'
import EduBot from './EduBot'

export type NavItem = { page: string; icon: string; label: string; badge?: number; extra?: boolean }

// The frame around every signed-in page: a side menu on wide screens, a bottom bar on phones.
// Five items fit on a phone; when there are more, those marked "extra" move into the MORE sheet.
export default function AppShell({ items, page, children }: { items: NavItem[]; page: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const all: NavItem[] = [...items, { page: 'settings', icon: '⚙', label: 'Settings', extra: true }]
  const extras = all.length > 5 ? all.filter(i => i.extra) : []
  const hiddenBadges = extras.reduce((sum, i) => sum + (i.badge ?? 0), 0)

  const item = (i: NavItem) => {
    const link = linkTo(`/${i.page}`)
    return (
      <a key={i.page} {...link} onClick={e => { setOpen(false); link.onClick(e) }}
        className={`cp-nav-item ${page === i.page ? 'active' : ''}`} aria-current={page === i.page ? 'page' : undefined}>
        <span className="cp-nav-icon" aria-hidden="true">{i.icon}{!!i.badge && <span className="cp-badge">{i.badge > 99 ? '99+' : i.badge}</span>}</span>
        <span className="label">{i.label}</span>
        {!!i.badge && <span className="cp-sr">{i.badge} new</span>}
      </a>
    )
  }

  return (
    <div className="cp-shell">
      <nav className={`cp-nav ${open ? 'open' : ''}`} aria-label="Main menu">
        <div className="cp-logo"><EduBot size={46} /></div>
        {all.filter(i => !extras.includes(i)).map(item)}
        {extras.length > 0 && (
          <>
            <div className="cp-nav-extras">{extras.map(item)}</div>
            <button className={`cp-nav-item cp-nav-more ${extras.some(i => i.page === page) ? 'active' : ''}`} aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <span className="cp-nav-icon" aria-hidden="true">{open ? '✕' : '≡'}{!open && hiddenBadges > 0 && <span className="cp-badge">{hiddenBadges}</span>}</span>
              <span className="label">More</span>
            </button>
          </>
        )}
      </nav>
      <main className="cp-main"><div className="cp-page">{children}</div></main>
    </div>
  )
}
