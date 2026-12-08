import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../CartContext'

export default function Header() {
  const { totalCount } = useCart()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'rgba(7,59,76,0.97)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 28px',
        display: 'flex',
        alignItems: 'center',
        height: 58,
        gap: 28,
      }}>
        {/* Logo */}
        <Link to="/" style={{
          fontWeight: 800,
          fontSize: '1.05rem',
          color: 'var(--color-primary)',
          letterSpacing: '-0.3px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexShrink: 0,
        }}>
          <span style={{
            width: 28, height: 28,
            background: 'var(--color-primary)',
            borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem',
          }}>TO</span>
          Take Ownership
        </Link>

        <div style={{ flex: 1 }} />

        {/* Store nav */}
        {!isAdmin && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link to="/lookup" style={{
              padding: '6px 14px',
              borderRadius: 8,
              fontSize: '0.87rem',
              color: 'rgba(205,216,219,0.75)',
              fontWeight: 500,
              transition: 'color 0.12s, background 0.12s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'white'; (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.08)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(205,216,219,0.75)'; (e.currentTarget as HTMLAnchorElement).style.background = 'transparent' }}
            >
              Tra cứu đơn
            </Link>

            <Link to="/cart" style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '7px 16px',
              borderRadius: 10,
              background: totalCount > 0 ? 'rgba(6,214,160,0.15)' : 'rgba(255,255,255,0.07)',
              border: `1.5px solid ${totalCount > 0 ? 'rgba(6,214,160,0.4)' : 'rgba(255,255,255,0.1)'}`,
              color: totalCount > 0 ? 'var(--color-primary)' : 'rgba(205,216,219,0.8)',
              fontSize: '0.87rem',
              fontWeight: 600,
              transition: 'all 0.15s',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              Giỏ hàng
              {totalCount > 0 && (
                <span style={{
                  background: 'var(--color-primary)',
                  color: 'var(--color-midnight)',
                  borderRadius: '20px',
                  minWidth: 20, height: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '0 5px',
                }}>{totalCount}</span>
              )}
            </Link>
          </nav>
        )}

        {/* Admin toggle */}
        {isAdmin ? (
          <Link to="/" style={{
            padding: '6px 14px',
            borderRadius: 8,
            fontSize: '0.87rem',
            color: 'rgba(205,216,219,0.7)',
          }}>← Cửa hàng</Link>
        ) : (
          <Link to="/admin" style={{
            padding: '6px 14px',
            borderRadius: 8,
            fontSize: '0.87rem',
            color: 'rgba(205,216,219,0.6)',
            fontWeight: 500,
            border: '1.5px solid rgba(255,255,255,0.1)',
            transition: 'color 0.12s, border-color 0.12s',
          }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.color = 'white'; el.style.borderColor = 'rgba(255,255,255,0.3)' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.color = 'rgba(205,216,219,0.6)'; el.style.borderColor = 'rgba(255,255,255,0.1)' }}
          >Admin</Link>
        )}
      </div>
    </header>
  )
}
