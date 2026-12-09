import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { placeOrder } from '../api'
import { formatVND, calcShipping, validatePhone, validateEmail } from '../utils'
import { useToast } from '../components/Toast'

interface FormData {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
}

interface Errors {
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  customer_address?: string
}

function StepBar({ current }: { current: 1 | 2 | 3 }) {
  const steps = ['Giỏ hàng', 'Thông tin', 'Xác nhận']
  return (
    <div style={{ display: 'flex', marginBottom: 32 }}>
      {steps.map((label, i) => {
        const idx = i + 1
        const done = idx < current
        const active = idx === current
        return (
          <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
            {/* Connector line */}
            {i > 0 && (
              <div style={{
                position: 'absolute', top: 14, right: '50%', width: '100%', height: 2,
                background: done || active ? 'var(--color-primary)' : '#d0dde0',
                zIndex: 0,
              }} />
            )}
            {/* Circle */}
            <div style={{
              width: 28, height: 28, borderRadius: '50%', zIndex: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 800,
              background: done ? 'var(--color-primary)' : active ? 'var(--color-midnight)' : '#d0dde0',
              color: done ? 'var(--color-midnight)' : active ? 'white' : '#7a9aa5',
              border: active ? '2px solid var(--color-midnight)' : '2px solid transparent',
              boxShadow: active ? '0 0 0 3px rgba(6,214,160,0.2)' : 'none',
              marginBottom: 6,
            }}>
              {done ? '✓' : idx}
            </div>
            <span style={{
              fontSize: '0.75rem', fontWeight: active ? 700 : 500,
              color: active ? 'var(--color-midnight)' : done ? 'var(--color-primary)' : '#a0b8c0',
            }}>{label}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const { show: showToast } = useToast()
  const [form, setForm] = useState<FormData>({
    customer_name: '', customer_phone: '', customer_email: '', customer_address: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  // Set once the order is placed, so emptying the cart does not bounce the
  // customer back to the home page before the confirmation page opens.
  const placedRef = useRef(false)

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (items.length === 0 && !placedRef.current) {
    return <Navigate to="/" replace />
  }

  function validate(): boolean {
    const e: Errors = {}
    if (!form.customer_name.trim()) e.customer_name = 'Vui lòng nhập tên'
    if (!form.customer_phone.trim()) {
      e.customer_phone = 'Vui lòng nhập số điện thoại'
    } else if (!validatePhone(form.customer_phone)) {
      e.customer_phone = 'Số điện thoại không hợp lệ (10 chữ số, bắt đầu bằng 0)'
    }
    if (!form.customer_email.trim()) {
      e.customer_email = 'Vui lòng nhập email'
    } else if (!validateEmail(form.customer_email)) {
      e.customer_email = 'Email không hợp lệ'
    }
    if (!form.customer_address.trim()) e.customer_address = 'Vui lòng nhập địa chỉ'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setServerError('')
    try {
      const result = await placeOrder({
        ...form,
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      placedRef.current = true
      navigate('/order-confirmed', { state: result })
      clearCart()
      showToast('Đặt hàng thành công!')
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  function field(key: keyof FormData, label: string, placeholder: string, type = 'text') {
    const hasError = !!errors[key]
    return (
      <div style={{ marginBottom: 18 }}>
        <label style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6, color: 'var(--color-midnight)' }}>
          {label} <span style={{ color: 'var(--color-highlight)' }}>*</span>
        </label>
        <input
          type={type}
          className={hasError ? 'error' : ''}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); if (errors[key]) setErrors(er => ({ ...er, [key]: undefined })) }}
        />
        {hasError && <div className="field-error">⚠ {errors[key]}</div>}
      </div>
    )
  }

  return (
    <main style={{ padding: '36px 0 60px' }}>
      <div className="page-wrap">
        <StepBar current={2} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 28, alignItems: 'start' }}>
          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ background: 'var(--color-panel)', borderRadius: 14, padding: '24px 28px', boxShadow: '0 1px 4px rgba(7,59,76,0.06)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 28, height: 28, background: '#f0f9f6', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>📋</span>
                Thông tin giao hàng
              </h2>
              {field('customer_name', 'Họ tên', 'Nguyễn Văn A')}
              {field('customer_phone', 'Số điện thoại', '0901234567', 'tel')}
              {field('customer_email', 'Email', 'ten@example.com', 'email')}
              {field('customer_address', 'Địa chỉ', 'Số nhà, đường, quận, thành phố')}

              {serverError && (
                <div style={{ background: '#fce4ec', borderRadius: 10, padding: '10px 14px', color: '#c62828', fontSize: '0.88rem', marginBottom: 16, display: 'flex', gap: 8 }}>
                  <span>⚠</span> {serverError}
                </div>
              )}

              <button
                className="btn btn-primary"
                type="submit"
                disabled={submitting}
                style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', height: 48, marginTop: 4 }}
              >
                {submitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 16, height: 16, border: '2px solid rgba(7,59,76,0.3)', borderTopColor: 'var(--color-midnight)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                    Đang đặt hàng...
                  </span>
                ) : 'Đặt hàng →'}
              </button>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          </form>

          {/* Order summary */}
          <div style={{ position: 'sticky', top: 76, background: 'var(--color-panel)', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(7,59,76,0.06)' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 14, color: '#7a9aa5', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.78rem' }}>
              Đơn hàng của bạn
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
              {items.map(i => (
                <div key={i.product.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, overflow: 'hidden', background: '#e8f0f2', flexShrink: 0 }}>
                    {i.product.image
                      ? <img src={`/seed/${i.product.image}`} alt={i.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>📦</div>
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{i.product.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#7a9aa5' }}>× {i.quantity}</div>
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.82rem', fontWeight: 700, flexShrink: 0 }}>
                    {formatVND(i.product.price * i.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1.5px solid #e8f0f2', paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.87rem', marginBottom: 6, color: '#7a9aa5' }}>
                <span>Tạm tính</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.87rem', marginBottom: 12, color: '#7a9aa5' }}>
                <span>Vận chuyển</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : 'inherit', fontWeight: shipping === 0 ? 700 : 400 }}>
                  {shipping === 0 ? 'Miễn phí' : formatVND(shipping)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem' }}>
                <span>Tổng cộng</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
