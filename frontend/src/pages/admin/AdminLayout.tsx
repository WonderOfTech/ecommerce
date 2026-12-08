import { Link, useLocation, Outlet } from 'react-router-dom'

export default function AdminLayout() {
  const location = useLocation()

  const links = [
    { to: '/admin', label: 'Tổng quan' },
    { to: '/admin/products', label: 'Sản phẩm' },
    { to: '/admin/orders', label: 'Đơn hàng' },
  ]

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
      <nav style={{
        width: 200, background: 'var(--color-midnight)', color: 'var(--color-sea-mist)',
        padding: '24px 0', flexShrink: 0,
      }}>
        <div style={{ padding: '0 20px 20px', fontSize: '0.8rem', opacity: 0.5, textTransform: 'uppercase', letterSpacing: 1 }}>Admin</div>
        {links.map(link => (
          <Link
            key={link.to}
            to={link.to}
            style={{
              display: 'block', padding: '10px 20px', fontSize: '0.95rem',
              background: location.pathname === link.to ? 'rgba(6,214,160,0.15)' : 'transparent',
              color: location.pathname === link.to ? 'var(--color-primary)' : 'var(--color-sea-mist)',
              borderLeft: location.pathname === link.to ? '3px solid var(--color-primary)' : '3px solid transparent',
            }}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <main style={{ flex: 1, padding: '32px 32px', overflowX: 'auto' }}>
        <Outlet />
      </main>
    </div>
  )
}
