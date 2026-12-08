import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { placeOrder } from '../api'
import { formatVND, calcShipping, validatePhone, validateEmail } from '../utils'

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

export default function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>({
    customer_name: '', customer_phone: '', customer_email: '', customer_address: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (items.length === 0) {
    navigate('/')
    return null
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
      clearCart()
      navigate('/order-confirmed', { state: result })
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  function field(key: keyof FormData, label: string, placeholder: string) {
    return (
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{label}</label>
        <input
          className={errors[key] ? 'error' : ''}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        />
        {errors[key] && <div className="field-error">{errors[key]}</div>}
      </div>
    )
  }

  return (
    <main style={{ padding: '32px 24px' }}>
      <div className="page-wrap">
        <h1 className="page-title">Thanh toán</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 }}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: 16 }}>Thông tin giao hàng</h2>
              {field('customer_name', 'Họ tên', 'Nguyễn Văn A')}
              {field('customer_phone', 'Số điện thoại', '0901234567')}
              {field('customer_email', 'Email', 'ten@example.com')}
              {field('customer_address', 'Địa chỉ', 'Số nhà, đường, quận, thành phố')}
              {serverError && <div style={{ color: 'var(--color-highlight)', marginBottom: 12, fontSize: '0.9rem' }}>{serverError}</div>}
              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%', justifyContent: 'center', fontSize: '1rem' }}>
                {submitting ? 'Đang đặt...' : 'Đặt hàng'}
              </button>
            </div>
          </form>

          <div className="card" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Đơn hàng của bạn</h2>
            {items.map(i => (
              <div key={i.product.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
                <span>{i.product.name} × {i.quantity}</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(i.product.price * i.quantity)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: 8, marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.9rem' }}>
                <span style={{ opacity: 0.7 }}>Phí ship</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Tổng</span>
                <span style={{ fontFamily: 'JetBrains Mono' }}>{formatVND(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
