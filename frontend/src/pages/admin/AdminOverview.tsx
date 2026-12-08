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

  const stats = [
    { label: 'Doanh thu', value: formatVND(data.revenue), color: '#06D6A0', icon: '💰', bg: '#f0f9f6' },
    { label: 'Đơn hàng', value: String(data.order_count), color: '#118AB2', icon: '🧾', bg: '#f0f7fb' },
    { label: 'Hàng sắp hết', value: String(data.low_stock.length), color: data.low_stock.length > 0 ? '#EF476F' : '#06D6A0', icon: '⚠️', bg: data.low_stock.length > 0 ? '#fce4ec' : '#f0f9f6' },
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 6, fontSize: '1.4rem', fontWeight: 800 }}>Tổng quan</h1>
      <p style={{ color: '#7a9aa5', fontSize: '0.88rem', marginBottom: 24 }}>Dữ liệu thời gian thực</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'var(--color-panel)', borderRadius: 14, padding: '18px 20px', boxShadow: '0 1px 4px rgba(7,59,76,0.06)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#7a9aa5', fontWeight: 600, marginBottom: 3 }}>{s.label}</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.15rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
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
