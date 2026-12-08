import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'

interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

interface ToastContextType {
  show: (message: string, type?: ToastItem['type']) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx
}

const ICONS = { success: '✓', error: '✕', info: 'ℹ' }
const COLORS = {
  success: { bg: '#073B4C', accent: '#06D6A0', text: '#CDD8DB' },
  error:   { bg: '#073B4C', accent: '#EF476F', text: '#CDD8DB' },
  info:    { bg: '#073B4C', accent: '#118AB2', text: '#CDD8DB' },
}

function ToastEl({ item, onDone }: { item: ToastItem; onDone: (id: number) => void }) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')
  const c = COLORS[item.type]

  useEffect(() => {
    // respect reduced motion — skip animation
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      const t = setTimeout(() => onDone(item.id), 2800)
      return () => clearTimeout(t)
    }
    const t1 = setTimeout(() => setPhase('hold'), 300)
    const t2 = setTimeout(() => setPhase('out'), 2800)
    const t3 = setTimeout(() => onDone(item.id), 3100)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  const visible = phase !== 'out'
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: c.bg,
        borderRadius: 12,
        padding: '11px 16px',
        boxShadow: '0 4px 20px rgba(7,59,76,0.3)',
        border: `1px solid rgba(255,255,255,0.08)`,
        minWidth: 240,
        maxWidth: 320,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.97)',
        transition: 'opacity 240ms ease, transform 240ms cubic-bezier(0.22,1,0.36,1)',
        cursor: 'pointer',
        userSelect: 'none',
      }}
      onClick={() => { setPhase('out'); setTimeout(() => onDone(item.id), 240) }}
    >
      {/* Icon */}
      <div style={{
        width: 26, height: 26, borderRadius: 8, flexShrink: 0,
        background: `${c.accent}22`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.82rem', fontWeight: 800, color: c.accent,
      }}>
        {ICONS[item.type]}
      </div>

      {/* Message */}
      <span style={{ color: c.text, fontSize: '0.88rem', fontWeight: 500, lineHeight: 1.3, flex: 1 }}>
        {item.message}
      </span>

      {/* Progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0,
        height: 2, borderRadius: '0 0 12px 12px',
        background: c.accent, opacity: 0.5,
        width: phase === 'hold' ? '0%' : '100%',
        transition: phase === 'hold' ? 'width 2500ms linear' : 'none',
      }} />
    </div>
  )
}

let _nextId = 0

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const show = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = ++_nextId
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const remove = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ show }}>
      {children}

      {/* Toast container — bottom right */}
      <div style={{
        position: 'fixed',
        bottom: 24, right: 24,
        display: 'flex', flexDirection: 'column-reverse', gap: 10,
        zIndex: 1000,
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'auto', position: 'relative' }}>
            <ToastEl item={t} onDone={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
