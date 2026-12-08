import { useLocation, Link } from 'react-router-dom'
import { formatVND } from '../utils'

export default function OrderConfirmed() {
  const { state } = useLocation()

  if (!state) {
    return (
      <main style={{ padding: '60px 24px', textAlign: 'center' }}>
        <Link to="/" className="btn btn-primary">Về trang chủ</Link>
      </main>
    )
  }

  return (
    <main style={{ padding: '60px 24px', textAlign: 'center' }}>
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>✅</div>
        <h1 style={{ marginBottom: 8 }}>Đặt hàng thành công!</h1>
        <p style={{ opacity: 0.6, marginBottom: 32 }}>Chúng tôi sẽ liên hệ bạn sớm nhất.</p>
        <div className="card" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ opacity: 0.7 }}>Mã đơn hàng</span>
            <strong style={{ fontFamily: 'JetBrains Mono', color: 'var(--color-info)' }}>{state.code}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.7 }}>Tổng thanh toán</span>
            <strong style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(state.total)}</strong>
          </div>
        </div>
        <Link to="/" className="btn btn-primary">Tiếp tục mua hàng</Link>
      </div>
    </main>
  )
}
