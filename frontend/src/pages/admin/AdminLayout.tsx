import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, Outlet } from 'react-router-dom'
import { ADMIN_SIGNED_OUT_EVENT, clearAdminToken, fetchAdminSession } from '../../api'
import AdminLogin from './AdminLogin'

const NAV = [
  { to: '/admin', label: 'Tổng quan', icon: '📊', exact: true },
  { to: '/admin/products', label: 'Sản phẩm', icon: '📦', exact: false },
  { to: '/admin/orders', label: 'Đơn hàng', icon: '🧾', exact: false },
]

export default function AdminLayout() {
  const location = useLocation()
  // null while checking; otherwise whether sign-in is enabled and done.
  const [session, setSession] = useState<{ required: boolean; signed_in: boolean } | null>(null)
  const [sessionError, setSessionError] = useState('')

  const checkSession = useCallback(() => {
    setSessionError('')
    fetchAdminSession()
      .then(setSession)
      .catch(() => setSessionError('Không kết nối được máy chủ'))
  }, [])

  useEffect(() => {
    checkSession()
    window.addEventListener(ADMIN_SIGNED_OUT_EVENT, checkSession)
    return () => window.removeEventListener(ADMIN_SIGNED_OUT_EVENT, checkSession)
  }, [checkSession])

  function signOut() {
    clearAdminToken()
    checkSession()
  }

  if (sessionError) {
    return <main style={{ padding: '60px 24px', textAlign: 'center' }}>{sessionError}</main>
  }
  if (!session) return null
  if (session.required && !session.signed_in) {
    return <AdminLogin onSignedIn={checkSession} />
  }

  function isActive(to: string, exact: boolean) {
    return exact ? location.pathname === to : location.pathname.startsWith(to)
  }

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 58px)' }}>
      {/* Sidebar */}
      <nav style={{
        width: 210,
        background: 'var(--color-midnight)',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 20,
        borderRight: '1px solid rgba(255,255,255,0.05)',
      }}>
        {/* Logo area */}
        <div style={{ padding: '0 18px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{
              width: 28, height: 28,
              background: 'var(--color-primary)',
              borderRadius: 7,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-midnight)',
              flexShrink: 0,
            }}>TO</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'white', lineHeight: 1.1 }}>Take Ownership</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--color-primary)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Admin</div>
            </div>
          </div>
        </div>

        {/* Section label */}
        <div style={{ padding: '4px 18px 8px', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'rgba(205,216,219,0.35)' }}>
          Menu
        </div>

        {/* Nav items */}
        {NAV.map(({ to, label, icon, exact }) => {
          const active = isActive(to, exact)
          return (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 18px',
                margin: '1px 8px',
                borderRadius: 10,
                fontSize: '0.9rem',
                fontWeight: active ? 700 : 500,
                background: active ? 'rgba(6,214,160,0.15)' : 'transparent',
                color: active ? 'var(--color-primary)' : 'rgba(205,216,219,0.65)',
                transition: 'background 0.12s, color 0.12s',
                textDecoration: 'none',
              }}
              onMouseEnter={e => { if (!active) { const el = e.currentTarget; el.style.background = 'rgba(255,255,255,0.07)'; el.style.color = 'rgba(205,216,219,0.9)' } }}
              onMouseLeave={e => { if (!active) { const el = e.currentTarget; el.style.background = 'transparent'; el.style.color = 'rgba(205,216,219,0.65)' } }}
            >
              <span style={{ fontSize: '1rem', width: 20, textAlign: 'center', flexShrink: 0 }}>{icon}</span>
              {label}
              {active && <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: 'var(--color-primary)', flexShrink: 0 }} />}
            </Link>
          )
        })}

        <div style={{ flex: 1 }} />

        {/* Back to store */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {session.required && (
            <button
              type="button"
              onClick={signOut}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                padding: '9px 18px', borderRadius: 10, border: 'none', background: 'transparent',
                fontSize: '0.85rem', color: 'rgba(205,216,219,0.5)', cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              <span>⎋</span> Đăng xuất
            </button>
          )}
          <Link
            to="/"
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 18px', borderRadius: 10,
              fontSize: '0.85rem', color: 'rgba(205,216,219,0.5)',
              textDecoration: 'none', transition: 'color 0.12s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(205,216,219,0.9)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(205,216,219,0.5)' }}
          >
            <span>←</span> Về cửa hàng
          </Link>
        </div>
      </nav>

      {/* Content */}
      <main style={{ flex: 1, padding: '32px 36px', overflowX: 'auto', background: 'var(--color-bg)' }}>
        <Outlet />
      </main>
    </div>
  )
}
