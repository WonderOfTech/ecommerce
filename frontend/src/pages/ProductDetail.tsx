import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchProduct } from '../api'
import type { Product } from '../types'
import { formatVND, GRADE_LABELS } from '../utils'
import { useCart } from '../CartContext'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    if (!id) return
    fetchProduct(id).then(setProduct).catch(() => navigate('/'))
  }, [id])

  if (!product) return <div style={{ padding: 60, textAlign: 'center', opacity: 0.5 }}>Đang tải...</div>

  const isSoldOut = product.stock === 0

  function handleAdd() {
    if (!product || isSoldOut) return
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main style={{ padding: '32px 24px' }}>
      <div className="page-wrap">
        <button className="btn btn-ghost" style={{ marginBottom: 20 }} onClick={() => navigate(-1)}>← Quay lại</button>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 40 }}>
          {/* Image */}
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#f0f4f5', aspectRatio: '4/3' }}>
            {product.image ? (
              <img src={`/seed/${product.image}`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>📦</div>
            )}
          </div>

          {/* Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <h1 style={{ fontSize: '1.5rem', flex: 1 }}>{product.name}</h1>
              <span className={`badge badge-${product.grade}`}>{product.grade} — {GRADE_LABELS[product.grade]}</span>
            </div>

            <div style={{ fontFamily: 'JetBrains Mono', fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-midnight)', marginBottom: 16 }}>
              {formatVND(product.price)}
            </div>

            {product.battery != null && (
              <div className="battery-bar-wrap" style={{ marginBottom: 16 }}>
                <div className="battery-bar" style={{ flex: 'none', width: 120 }}>
                  <div className="battery-fill" style={{ width: `${product.battery}%` }} />
                </div>
                <span style={{ fontFamily: 'JetBrains Mono' }}>Pin {product.battery}%</span>
              </div>
            )}

            {product.description && (
              <p style={{ lineHeight: 1.6, marginBottom: 16, color: '#444' }}>{product.description}</p>
            )}

            <div style={{ marginBottom: 20, fontSize: '0.9rem', color: '#555' }}>
              {isSoldOut ? (
                <span className="sold-out-label">Hết hàng</span>
              ) : (
                <span>Còn <strong>{product.stock}</strong> cái</span>
              )}
            </div>

            {!isSoldOut && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Số lượng</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="btn btn-ghost" style={{ padding: '4px 12px' }} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: '1rem', minWidth: 24, textAlign: 'center' }}>{qty}</span>
                  <button className="btn btn-ghost" style={{ padding: '4px 12px' }} onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
              </div>
            )}

            <button
              className="btn btn-primary"
              disabled={isSoldOut}
              onClick={handleAdd}
              style={{ minWidth: 180, fontSize: '1rem' }}
            >
              {added ? '✓ Đã thêm vào giỏ' : isSoldOut ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
