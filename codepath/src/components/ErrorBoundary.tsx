import { Component, type ReactNode } from 'react'

// Without this, one unexpected error would leave the whole page blank.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('Unexpected error:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="cp-splash" role="alert" style={{ flexDirection: 'column', gap: '18px', letterSpacing: '1px', textAlign: 'center', padding: '24px' }}>
        <div>[ ERROR ] Something went wrong on this page.</div>
        <div style={{ color: '#66b8ff', fontSize: '13px' }}>Your saved progress is safe.</div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="cp-btn primary" onClick={() => window.location.reload()}>RELOAD</button>
          <button className="cp-btn" onClick={() => window.location.assign('/')}>GO HOME</button>
        </div>
      </div>
    )
  }
}
