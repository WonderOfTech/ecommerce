import { useEffect, useState } from 'react'
import { fetchOrders, updateOrderStatus } from '../../api'
import type { Order } from '../../types'
import { formatVND } from '../../utils'

const STATUS_LABELS: Record<string, string> = {
  New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn thành', Cancelled: 'Đã hủy',
}
const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => { fetchOrders().then(setOrders) }, [])

  async function handleStatusChange(id: string, status: string) {
    const updated = await updateOrderStatus(id, status)
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: updated.status } : o))
  }

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Đơn hàng</h1>
      {orders.length === 0 ? (
        <div style={{ opacity: 0.5, textAlign: 'center', padding: 60 }}>Chưa có đơn hàng</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
              {['Mã đơn', 'Khách', 'Tổng', 'Trạng thái', 'Ngày tạo', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <>
                <tr key={order.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '8px 12px', fontFamily: 'JetBrains Mono', color: 'var(--color-info)', fontWeight: 600 }}>{order.code}</td>
                  <td style={{ padding: '8px 12px' }}>
                    <div>{order.customer_name}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{order.customer_phone}</div>
                  </td>
                  <td style={{ padding: '8px 12px', fontFamily: 'JetBrains Mono' }}>{formatVND(order.total)}</td>
                  <td style={{ padding: '8px 12px' }}>
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                      style={{ width: 'auto', padding: '4px 8px', fontSize: '0.85rem' }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '8px 12px', fontSize: '0.82rem', opacity: 0.7 }}>
                    {new Date(order.created_at).toLocaleString('vi-VN')}
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '4px 10px', fontSize: '0.82rem' }}
                      onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    >
                      {expanded === order.id ? '▲' : '▼'}
                    </button>
                  </td>
                </tr>
                {expanded === order.id && (
                  <tr key={`${order.id}-detail`} style={{ background: '#f9fafb' }}>
                    <td colSpan={6} style={{ padding: '12px 24px' }}>
                      <div style={{ fontSize: '0.85rem', marginBottom: 8, opacity: 0.7 }}>
                        {order.customer_email} · {order.customer_address}
                      </div>
                      {order.lines.map(line => (
                        <div key={line.product_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>{line.product_name} × {line.quantity}</span>
                          <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(line.unit_price * line.quantity)}</span>
                        </div>
                      ))}
                      <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: 6, marginTop: 6, fontSize: '0.82rem', opacity: 0.7 }}>
                        Ship: {formatVND(order.shipping_fee)} · Tổng: {formatVND(order.total)}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
