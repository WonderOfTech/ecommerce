import { useEffect, useState } from 'react'
import { fetchOrders, updateOrderStatus } from '../../api'
import type { Order } from '../../types'
import { formatVND } from '../../utils'
import { AdminOrdersSkeleton } from '../../components/Skeleton'
import { useToast } from '../../components/Toast'

const STATUS_LABELS: Record<string, string> = {
  New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn thành', Cancelled: 'Đã hủy',
}
const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const { show: showToast } = useToast()

  useEffect(() => {
    fetchOrders().then(setOrders).finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(id: string, status: string) {
    const updated = await updateOrderStatus(id, status)
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: updated.status } : o))
    showToast(`Đã cập nhật trạng thái: ${STATUS_LABELS[status]}`, 'info')
  }

  const HEADERS = ['Mã đơn', 'Khách', 'Tổng', 'Trạng thái', 'Ngày tạo', '']

  return (
    <div>
      <h1 style={{ marginBottom: 6, fontSize: '1.4rem', fontWeight: 800 }}>Đơn hàng</h1>
      <p style={{ color: '#7a9aa5', fontSize: '0.88rem', marginBottom: 24 }}>
        {loading ? 'Đang tải...' : `${orders.length} đơn hàng`}
      </p>

      <div style={{ background: 'var(--color-panel)', borderRadius: 14, boxShadow: '0 1px 4px rgba(7,59,76,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e8f0f2', background: '#fafcfd' }}>
              {HEADERS.map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.78rem', fontWeight: 700, color: '#7a9aa5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>

          {loading ? (
            <AdminOrdersSkeleton />
          ) : orders.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6} style={{ padding: '60px 24px', textAlign: 'center', color: '#7a9aa5', fontSize: '0.9rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 10 }}>🧾</div>
                  Chưa có đơn hàng nào
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {orders.map(order => (
                <>
                  <tr key={order.id} style={{ borderBottom: '1px solid #f0f4f5', transition: 'background 0.1s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#fafcfd'}
                    onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = ''}
                  >
                    <td style={{ padding: '12px 14px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-info)', fontWeight: 700, fontSize: '0.85rem' }}>
                      {order.code}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{order.customer_name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#7a9aa5', marginTop: 2 }}>{order.customer_phone}</div>
                    </td>
                    <td style={{ padding: '12px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.88rem', fontWeight: 600 }}>
                      {formatVND(order.total)}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <select
                        value={order.status}
                        onChange={e => handleStatusChange(order.id, e.target.value)}
                        style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem', borderRadius: 8 }}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '0.8rem', color: '#7a9aa5' }}>
                      {new Date(order.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                        style={{
                          width: 28, height: 28, borderRadius: 8,
                          background: expanded === order.id ? '#e8f0f2' : 'none',
                          border: '1.5px solid #d0dde0', cursor: 'pointer',
                          fontSize: '0.72rem', color: '#7a9aa5',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >{expanded === order.id ? '▲' : '▼'}</button>
                    </td>
                  </tr>

                  {expanded === order.id && (
                    <tr key={`${order.id}-detail`}>
                      <td colSpan={6} style={{ padding: '0', background: '#f8fbfc' }}>
                        <div style={{ padding: '14px 20px 16px', borderBottom: '1px solid #e8f0f2' }}>
                          <div style={{ fontSize: '0.82rem', color: '#7a9aa5', marginBottom: 10 }}>
                            {order.customer_email} · {order.customer_address}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {order.lines.map(line => (
                              <div key={line.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.87rem' }}>
                                <span>{line.product_name} × {line.quantity}</span>
                                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{formatVND(line.unit_price * line.quantity)}</span>
                              </div>
                            ))}
                          </div>
                          <div style={{ borderTop: '1px solid #e0eaec', marginTop: 10, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#7a9aa5' }}>
                            <span>Phí ship: {formatVND(order.shipping_fee)}</span>
                            <span style={{ fontWeight: 700, color: 'var(--color-midnight)' }}>Tổng: {formatVND(order.total)}</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  )
}
