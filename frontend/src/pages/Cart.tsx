import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { formatVND, calcShipping } from '../utils'

export default function Cart() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <main style={{ padding: '60px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🛒</div>
        <p style={{ opacity: 0.6, marginBottom: 24 }}>Giỏ hàng trống</p>
        <Link to="/" className="btn btn-primary">Tiếp tục mua hàng</Link>
      </main>
    )
  }

  return (
    <main style={{ padding: '32px 24px' }}>
      <div className="page-wrap">
        <h1 className="page-title">Giỏ hàng</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ width: 72, height: 72, borderRadius: 8, overflow: 'hidden', background: '#f0f4f5', flexShrink: 0 }}>
                  {product.image ? (
                    <img src={`/seed/${product.image}`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{product.name}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.9rem' }}>{formatVND(product.price)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => updateQty(product.id, quantity - 1)}>−</button>
                  <span style={{ fontFamily: 'JetBrains Mono', minWidth: 20, textAlign: 'center' }}>{quantity}</span>
                  <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => updateQty(product.id, Math.min(product.stock, quantity + 1))}>+</button>
                </div>
                <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, minWidth: 110, textAlign: 'right' }}>
                  {formatVND(product.price * quantity)}
                </div>
                <button
                  onClick={() => removeItem(product.id)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', opacity: 0.4, cursor: 'pointer', padding: '4px' }}
                >×</button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 76 }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Tóm tắt đơn hàng</h2>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ opacity: 0.7 }}>Tạm tính</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ opacity: 0.7 }}>Phí ship</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: 12 }}>
                  Miễn ship từ {formatVND(500_000)}
                </p>
              )}
              <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', marginBottom: 16 }}>
                <span>Tổng cộng</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(total)}</span>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '1rem' }}
                onClick={() => navigate('/checkout')}>
                Thanh toán
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
