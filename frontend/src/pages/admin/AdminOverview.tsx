import { useEffect, useState } from 'react'
import { fetchAdminOverview } from '../../api'
import type { Product } from '../../types'
import { formatVND } from '../../utils'

export default function AdminOverview() {
  const [data, setData] = useState<{ revenue: number; order_count: number; low_stock: Product[] } | null>(null)

  useEffect(() => {
    fetchAdminOverview().then(setData)
  }, [])

  if (!data) return <div style={{ opacity: 0.5 }}>Đang tải...</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Tổng quan</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: 6 }}>Doanh thu</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '1.4rem', fontWeight: 700 }}>{formatVND(data.revenue)}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: 6 }}>Đơn hàng</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '1.4rem', fontWeight: 700 }}>{data.order_count}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: 6 }}>Hàng sắp hết</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '1.4rem', fontWeight: 700 }}>{data.low_stock.length}</div>
        </div>
      </div>

      {data.low_stock.length > 0 && (
        <div>
          <h2 style={{ marginBottom: 12, fontSize: '1rem' }}>Hàng tồn kho thấp (≤ 3)</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                <th style={{ textAlign: 'left', padding: '8px 12px' }}>Sản phẩm</th>
                <th style={{ textAlign: 'left', padding: '8px 12px' }}>Grade</th>
                <th style={{ textAlign: 'right', padding: '8px 12px', fontFamily: 'JetBrains Mono' }}>Còn</th>
              </tr>
            </thead>
            <tbody>
              {data.low_stock.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '8px 12px' }}>{p.name}</td>
                  <td style={{ padding: '8px 12px' }}><span className={`badge badge-${p.grade}`}>{p.grade}</span></td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono', color: p.stock === 0 ? 'var(--color-highlight)' : 'inherit', fontWeight: 700 }}>{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
