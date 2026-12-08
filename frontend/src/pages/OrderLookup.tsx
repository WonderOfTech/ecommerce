import { useState } from 'react'
import { fetchOrdersByPhone } from '../api'
import type { Order } from '../types'
import { formatVND } from '../utils'

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!phone.trim()) return
    setLoading(true)
    const result = await fetchOrdersByPhone(phone.trim())
    setOrders(result)
    setLoading(false)
  }

  const STATUS_LABELS: Record<string, string> = {
    New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn thành', Cancelled: 'Đã hủy',
  }

  return (
    <main style={{ padding: '32px 24px' }}>
      <div className="page-wrap" style={{ maxWidth: 640 }}>
        <h1 className="page-title">Tra cứu đơn hàng</h1>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <input
            placeholder="Nhập số điện thoại..."
            value={phone}
            onChange={e => setPhone(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>Tìm</button>
        </form>

        {loading && <div style={{ opacity: 0.5, textAlign: 'center', padding: 40 }}>Đang tìm...</div>}

        {orders !== null && !loading && (
          orders.length === 0 ? (
            <div style={{ opacity: 0.5, textAlign: 'center', padding: 40 }}>Không tìm thấy đơn hàng nào</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map(order => (
                <div key={order.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <strong style={{ fontFamily: 'JetBrains Mono', color: 'var(--color-info)' }}>{order.code}</strong>
                    <span className={`badge status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
                  </div>
                  {order.lines.map(line => (
                    <div key={line.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 4 }}>
                      <span>{line.product_name} × {line.quantity}</span>
                      <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(line.unit_price * line.quantity)}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: 8, marginTop: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>Tổng</span>
                    <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(order.total)}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.5, marginTop: 6 }}>
                    {new Date(order.created_at).toLocaleString('vi-VN')}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </main>
  )
}
