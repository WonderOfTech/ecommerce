import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../CartContext'

export default function Header() {
  const { totalCount } = useCart()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'var(--color-midnight)',
      color: 'var(--color-sea-mist)',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
        <Link to="/" style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--color-primary)', letterSpacing: '-0.5px' }}>
          Take Ownership
        </Link>
        <div style={{ flex: 1 }} />
        {!isAdmin && (
          <>
            <Link to="/lookup" style={{ fontSize: '0.9rem', opacity: 0.8 }}>Tra cứu đơn</Link>
            <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
              <span>🛒</span>
              <span>Giỏ hàng</span>
              {totalCount > 0 && (
                <span style={{
                  position: 'absolute', top: -8, right: -12,
                  background: 'var(--color-highlight)', color: 'white',
                  borderRadius: '50%', width: 20, height: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.72rem', fontWeight: 700,
                }}>{totalCount}</span>
              )}
            </Link>
          </>
        )}
        {isAdmin ? (
          <Link to="/" style={{ fontSize: '0.9rem', opacity: 0.8 }}>← Cửa hàng</Link>
        ) : (
          <Link to="/admin" style={{ fontSize: '0.9rem', opacity: 0.8 }}>Admin</Link>
        )}
      </div>
    </header>
  )
}
