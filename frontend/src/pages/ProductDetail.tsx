import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchProduct } from '../api'
import type { Product } from '../types'
import { formatVND, GRADE_LABELS } from '../utils'
import { useCart } from '../CartContext'
import { useToast } from '../components/Toast'
import { ProductDetailSkeleton } from '../components/Skeleton'

const GRADE_COLORS: Record<string, { bg: string; color: string }> = {
  A: { bg: '#06D6A0', color: '#073B4C' },
  B: { bg: '#FFC145', color: '#073B4C' },
  C: { bg: '#F78C6B', color: '#073B4C' },
  Parts: { bg: '#EF476F', color: 'white' },
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const { show: showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    if (!id) return
    fetchProduct(id).then(setProduct).catch(() => navigate('/'))
  }, [id])

  if (!product) return (
    <main style={{ padding: '36px 0 60px' }}>
      <div className="page-wrap">
        <ProductDetailSkeleton />
      </div>
    </main>
  )

  const isSoldOut = product.stock === 0
  const gc = GRADE_COLORS[product.grade] ?? GRADE_COLORS.A

  function handleAdd() {
    if (!product || isSoldOut) return
    addToCart(product, qty)
    showToast(`Đã thêm ${qty} × ${product.name} vào giỏ`)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main style={{ padding: '36px 0 60px' }}>
      <div className="page-wrap">
        <button
          className="btn btn-ghost"
          style={{ marginBottom: 24, fontSize: '0.87rem' }}
          onClick={() => navigate(-1)}
        >← Quay lại</button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
          {/* Image */}
          <div style={{
            borderRadius: 16,
            overflow: 'hidden',
            aspectRatio: '4/3',
            background: '#e8f0f2',
            boxShadow: '0 2px 20px rgba(7,59,76,0.1)',
          }}>
            {product.image ? (
              <img
                src={`/seed/${product.image}`}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem', color: '#a0b8c0' }}>📦</div>
            )}
          </div>

          {/* Info */}
          <div>
            {/* Grade pill */}
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              borderRadius: 8,
              background: gc.bg,
              color: gc.color,
              fontSize: '0.78rem',
              fontWeight: 800,
              fontFamily: 'JetBrains Mono, monospace',
              marginBottom: 12,
            }}>
              {product.grade} — {GRADE_LABELS[product.grade]}
            </span>

            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.2, marginBottom: 16, color: 'var(--color-midnight)' }}>
              {product.name}
            </h1>

            {/* Price */}
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '1.5rem',
              fontWeight: 700,
              color: 'var(--color-midnight)',
              marginBottom: 20,
            }}>
              {formatVND(product.price)}
            </div>

            {/* Battery */}
            {product.battery != null && (
              <div style={{
                background: '#f0f4f5',
                borderRadius: 12,
                padding: '12px 16px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}>
                <span style={{ fontSize: '0.82rem', color: '#7a9aa5', fontWeight: 600, whiteSpace: 'nowrap' }}>Dung lượng pin</span>
                <div style={{ flex: 1, height: 6, background: '#d8e4e8', borderRadius: 3 }}>
                  <div style={{ width: `${product.battery}%`, height: '100%', background: 'var(--color-primary)', borderRadius: 3 }} />
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-midnight)', whiteSpace: 'nowrap' }}>
                  {product.battery}%
                </span>
              </div>
            )}

            {/* Description */}
            {product.description && (
              <p style={{ lineHeight: 1.65, color: '#5a7a85', marginBottom: 24, fontSize: '0.93rem' }}>
                {product.description}
              </p>
            )}

            {/* Stock */}
            <div style={{ marginBottom: 24 }}>
              {isSoldOut ? (
                <span className="sold-out-label" style={{ fontSize: '0.88rem', padding: '5px 14px' }}>Hết hàng</span>
              ) : (
                <span style={{ fontSize: '0.88rem', color: '#7a9aa5' }}>
                  Còn <strong style={{ color: 'var(--color-midnight)' }}>{product.stock}</strong> cái trong kho
                </span>
              )}
            </div>

            {/* Qty + Add */}
            {!isSoldOut && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '1.5px solid #d0dde0',
                  borderRadius: 10,
                  overflow: 'hidden',
                }}>
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    style={{ width: 38, height: 44, background: 'none', border: 'none', fontSize: '1.1rem', color: 'var(--color-midnight)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >−</button>
                  <span style={{ width: 32, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    style={{ width: 38, height: 44, background: 'none', border: 'none', fontSize: '1.1rem', color: 'var(--color-midnight)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >+</button>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={handleAdd}
                  style={{ flex: 1, justifyContent: 'center', fontSize: '0.98rem', height: 44 }}
                >
                  {added ? '✓ Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
