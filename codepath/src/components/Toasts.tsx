import { useEffect } from 'react'
import Burst from './Burst'

export type Toast = { id: number; icon: string; kicker: string; title: string; note?: string; party?: boolean }

// Small messages for what was just earned, one at a time.
export default function Toasts({ toasts, onDone }: { toasts: Toast[]; onDone: () => void }) {
  const toast = toasts[0]
  const more = toasts.length > 1
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onDone, more ? 1800 : 3500)
    return () => clearTimeout(timer)
  }, [toast, more, onDone])

  return (
    <div role="status">
      {toast && (
        <div key={toast.id} className="cp-toast">
          {toast.party && <Burst />}
          <span className={toast.party ? 'cps-wiggle' : 'cps-pop'} style={{ fontSize: toast.party ? '36px' : '28px' }} aria-hidden="true">{toast.icon}</span>
          <div>
            <div className="cp-muted" style={{ fontSize: '12px', letterSpacing: '2px' }}>{toast.kicker}</div>
            <div style={{ fontSize: '15px' }}>{toast.title}</div>
            {toast.note && <div className="cp-muted" style={{ fontSize: '12px' }}>{toast.note}</div>}
          </div>
        </div>
      )}
    </div>
  )
}
