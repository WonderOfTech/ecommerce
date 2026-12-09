import { useState } from 'react'
import { Link } from 'react-router-dom'
import { adminLogin } from '../../api'

export default function AdminLogin({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password) {
      setError('Vui lòng nhập mật khẩu')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await adminLogin(password)
      onSignedIn()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main style={{ minHeight: 'calc(100vh - 58px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--color-bg)' }}>
      <form
        onSubmit={handleSubmit}
        style={{ width: '100%', maxWidth: 380, background: 'white', borderRadius: 16, padding: '32px 28px', boxShadow: '0 8px 30px rgba(7,59,76,0.08)' }}
      >
        <h1 style={{ fontSize: '1.4rem', marginBottom: 6, color: 'var(--color-midnight)' }}>Đăng nhập quản trị</h1>
        <p style={{ fontSize: '0.88rem', opacity: 0.65, marginBottom: 22 }}>Nhập mật khẩu admin để quản lý sản phẩm và đơn hàng.</p>

        <label htmlFor="admin-password" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
          Mật khẩu
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box' }}
        />
        {error && <p role="alert" style={{ color: 'var(--color-highlight)', fontSize: '0.85rem', marginTop: 8 }}>{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 20 }}>
          {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.85rem' }}>
          <Link to="/">← Về cửa hàng</Link>
        </div>
      </form>
    </main>
  )
}
