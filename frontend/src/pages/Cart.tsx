import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { formatVND, calcShipping, SHIPPING_THRESHOLD } from '../utils'

export default function Cart() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping
  const toFreeShip = SHIPPING_THRESHOLD - subtotal

  if (items.length === 0) {
    return (
      <main style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🛒</div>
        <h2 style={{ marginBottom: 8, fontWeight: 700 }}>Giỏ hàng trống</h2>
        <p style={{ color: '#7a9aa5', marginBottom: 28 }}>Thêm sản phẩm để bắt đầu mua hàng.</p>
        <Link to="/" className="btn btn-primary">Tiếp tục mua hàng</Link>
      </main>
    )
  }

  return (
    <main style={{ padding: '36px 0 60px' }}>
      <div className="page-wrap">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 28 }}>
          Giỏ hàng <span style={{ fontWeight: 400, fontSize: '1rem', color: '#7a9aa5', fontFamily: 'JetBrains Mono, monospace' }}>({items.reduce((s, i) => s + i.quantity, 0)} món)</span>
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map(({ product, quantity }) => (
              <div key={product.id} style={{
                background: 'var(--color-panel)',
                borderRadius: 14,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                boxShadow: '0 1px 4px rgba(7,59,76,0.06)',
              }}>
                {/* Thumb */}
                <div style={{ width: 68, height: 68, borderRadius: 10, overflow: 'hidden', background: '#e8f0f2', flexShrink: 0 }}>
                  {product.image
                    ? <img src={`/seed/${product.image}`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem' }}>📦</div>
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {product.name}
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem', color: '#7a9aa5' }}>
                    {formatVND(product.price)} / cái
                  </div>
                </div>

                {/* Qty */}
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #d0dde0', borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                  <button
                    onClick={() => updateQty(product.id, quantity - 1)}
                    style={{ width: 36, height: 36, background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', color: 'var(--color-midnight)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >−</button>
                  <span style={{ width: 28, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '0.9rem' }}>{quantity}</span>
                  <button
                    onClick={() => updateQty(product.id, Math.min(product.stock, quantity + 1))}
                    style={{ width: 36, height: 36, background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', color: 'var(--color-midnight)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >+</button>
                </div>

                {/* Line total */}
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '0.92rem', minWidth: 110, textAlign: 'right', flexShrink: 0 }}>
                  {formatVND(product.price * quantity)}
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeItem(product.id)}
                  style={{
                    width: 30, height: 30, borderRadius: '50%', background: 'none', border: 'none',
                    fontSize: '1.1rem', cursor: 'pointer', color: '#b0bec5', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 0.12s, color 0.12s',
                  }}
                  onMouseEnter={e => { const el = e.currentTarget; el.style.background = '#fce4ec'; el.style.color = '#EF476F' }}
                  onMouseLeave={e => { const el = e.currentTarget; el.style.background = 'none'; el.style.color = '#b0bec5' }}
                >×</button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div style={{ position: 'sticky', top: 76 }}>
            <div style={{ background: 'var(--color-panel)', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(7,59,76,0.06)' }}>
              {/* Free shipping indicator */}
              {toFreeShip > 0 ? (
                <div style={{
                  background: '#f0f9f6', borderRadius: 10, padding: '10px 12px',
                  marginBottom: 16, fontSize: '0.8rem', color: '#3a9a7a', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <span>🚚</span>
                  <span>Thêm <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(toFreeShip)}</strong> để miễn ship</span>
                </div>
              ) : (
                <div style={{
                  background: '#f0f9f6', borderRadius: 10, padding: '10px 12px',
                  marginBottom: 16, fontSize: '0.8rem', color: '#06D6A0', fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <span>✓</span> Miễn phí vận chuyển
                </div>
              )}

              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>Tóm tắt</h2>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
                <span style={{ color: '#7a9aa5' }}>Tạm tính</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: '0.9rem' }}>
                <span style={{ color: '#7a9aa5' }}>Vận chuyển</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : 'inherit', fontWeight: shipping === 0 ? 700 : 400 }}>
                  {shipping === 0 ? 'Miễn phí' : formatVND(shipping)}
                </span>
              </div>

              <div style={{ borderTop: '2px solid #e8f0f2', paddingTop: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', marginBottom: 16 }}>
                <span>Tổng cộng</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', fontSize: '0.98rem', height: 46 }}
                onClick={() => navigate('/checkout')}
              >
                Tiến hành thanh toán →
              </button>

              <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: '0.84rem', color: '#7a9aa5' }}>
                ← Tiếp tục mua hàng
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
