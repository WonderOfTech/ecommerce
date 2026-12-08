import { useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

interface Props {
  children: React.ReactNode
}

export default function PageTransition({ children }: Props) {
  const location = useLocation()
  const [displayChildren, setDisplayChildren] = useState(children)
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle')
  const prevKey = useRef(location.key)

  useEffect(() => {
    // Respect reduced motion — skip animation entirely
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplayChildren(children)
      return
    }

    if (location.key === prevKey.current) return
    prevKey.current = location.key

    // Exit phase: fade + slide up slightly
    setPhase('exit')
    const exitTimer = setTimeout(() => {
      setDisplayChildren(children)
      setPhase('enter')
      // Enter phase: fade in + slide down to rest
      const enterTimer = setTimeout(() => {
        setPhase('idle')
      }, 220)
      return () => clearTimeout(enterTimer)
    }, 140)

    return () => clearTimeout(exitTimer)
  }, [location.key, children])

  const styles: Record<string, React.CSSProperties> = {
    idle: { opacity: 1, transform: 'translateY(0)' },
    exit: { opacity: 0, transform: 'translateY(-6px)' },
    enter: { opacity: 0, transform: 'translateY(8px)' },
  }

  return (
    <div
      style={{
        ...styles[phase],
        transition: phase === 'idle'
          ? 'opacity 220ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'opacity 140ms ease, transform 140ms ease',
        willChange: phase !== 'idle' ? 'opacity, transform' : 'auto',
      }}
    >
      {displayChildren}
    </div>
  )
}
