import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatVND, GRADE_LABELS } from '../utils'

export default function ProductCard({ product }: { product: Product }) {
  const isSoldOut = product.stock === 0

  return (
    <Link to={`/products/${product.id}`} style={{ display: 'block' }}>
      <div className="card" style={{
        transition: 'transform 0.15s, box-shadow 0.15s',
        cursor: 'pointer',
        opacity: isSoldOut ? 0.7 : 1,
      }}
        onMouseEnter={e => {
          if (!isSoldOut) {
            (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)'
            ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(7,59,76,0.1)'
          }
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = ''
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = ''
        }}
      >
        <div style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 8, overflow: 'hidden', background: '#f0f4f5', marginBottom: 12 }}>
          {product.image ? (
            <img
              src={`/seed/${product.image}`}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>📦</div>
          )}
          {isSoldOut && (
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="sold-out-label">Hết hàng</span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
          <span style={{ fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.3 }}>{product.name}</span>
          <span className={`badge badge-${product.grade}`}>{product.grade}</span>
        </div>

        {product.battery != null && (
          <div className="battery-bar-wrap" style={{ marginBottom: 8 }}>
            <div className="battery-bar">
              <div className="battery-fill" style={{ width: `${product.battery}%` }} />
            </div>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{product.battery}%</span>
          </div>
        )}

        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-midnight)', fontFamily: 'JetBrains Mono' }}>
          {formatVND(product.price)}
        </div>

        <div style={{ fontSize: '0.78rem', color: '#888', marginTop: 4 }}>
          {GRADE_LABELS[product.grade]}
        </div>
      </div>
    </Link>
  )
}
