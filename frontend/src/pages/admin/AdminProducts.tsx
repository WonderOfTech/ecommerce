import { useEffect, useState } from 'react'
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../../api'
import type { Product } from '../../types'
import { formatVND, CATEGORIES, GRADES } from '../../utils'
import { AdminProductsSkeleton } from '../../components/Skeleton'
import { useToast } from '../../components/Toast'

const EMPTY: Omit<Product, 'id'> = {
  name: '', category: 'laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: '', image: null,
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [error, setError] = useState('')
  const { show: showToast } = useToast()

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    setProducts(await fetchProducts())
    setLoading(false)
  }

  function openAdd() {
    setEditing(null)
    setForm(EMPTY)
    setShowForm(true)
    setError('')
  }

  function openEdit(p: Product) {
    setEditing(p)
    const { id: _id, ...rest } = p
    setForm(rest)
    setShowForm(true)
    setError('')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (editing) {
        await updateProduct(editing.id, form)
        showToast(`Đã cập nhật: ${form.name}`, 'success')
      } else {
        await createProduct(form)
        showToast(`Đã thêm: ${form.name}`, 'success')
      }
      setShowForm(false)
      await load()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Lỗi')
    }
  }

  async function handleDelete(id: string) {
    const name = products.find(p => p.id === id)?.name ?? ''
    await deleteProduct(id)
    setDeleteConfirm(null)
    showToast(`Đã xóa: ${name}`, 'error')
    await load()
  }

  const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>Sản phẩm</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ Thêm sản phẩm</button>
      </div>

      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: 20 }}>{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
            <form onSubmit={handleSave}>
              {[
                { key: 'name', label: 'Tên', type: 'text', required: true },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>{f.label}</label>
                  <input
                    type={f.type}
                    required={f.required}
                    value={(form as Record<string, unknown>)[f.key] as string ?? ''}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Danh mục</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value, battery: ['laptop','dien-thoai','may-tinh-bang'].includes(e.target.value) ? (p.battery ?? 100) : null }))}>
                  {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Grade</label>
                <select value={form.grade} onChange={e => setForm(p => ({ ...p, grade: e.target.value as Product['grade'] }))}>
                  {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              {needsBattery && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Pin (%)</label>
                  <input type="number" required min={0} max={100} value={form.battery ?? ''} onChange={e => setForm(p => ({ ...p, battery: e.target.value ? parseInt(e.target.value) : null }))} />
                </div>
              )}
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Giá (VND)</label>
                <input type="number" min={0} required value={form.price} onChange={e => setForm(p => ({ ...p, price: parseFloat(e.target.value) }))} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Tồn kho</label>
                <input type="number" min={0} required value={form.stock} onChange={e => setForm(p => ({ ...p, stock: parseInt(e.target.value) }))} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Mô tả</label>
                <textarea rows={3} value={form.description ?? ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} style={{ width: '100%' }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Ảnh (đường dẫn từ seed/)</label>
                <input value={form.image ?? ''} onChange={e => setForm(p => ({ ...p, image: e.target.value || null }))} placeholder="images/macbook-air-m1.jpg" />
              </div>
              {error && <div style={{ color: 'var(--color-highlight)', marginBottom: 12, fontSize: '0.85rem' }}>{error}</div>}
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-primary" type="submit">Lưu</button>
                <button className="btn btn-ghost" type="button" onClick={() => setShowForm(false)}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ maxWidth: 360, textAlign: 'center' }}>
            <p style={{ marginBottom: 20 }}>Xác nhận xóa sản phẩm này?</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Xóa</button>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background: 'var(--color-panel)', borderRadius: 14, boxShadow: '0 1px 4px rgba(7,59,76,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e8f0f2', background: '#fafcfd' }}>
              {['Tên', 'Danh mục', 'Grade', 'Pin', 'Giá', 'Kho', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.78rem', fontWeight: 700, color: '#7a9aa5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          {loading ? (
            <AdminProductsSkeleton />
          ) : (
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f0f4f5', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#fafcfd'}
                  onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = ''}
                >
                  <td style={{ padding: '12px 14px', fontWeight: 600, fontSize: '0.88rem' }}>{p.name}</td>
                  <td style={{ padding: '12px 14px', fontSize: '0.88rem', color: '#7a9aa5' }}>{CATEGORIES.find(c => c.slug === p.category)?.name ?? p.category}</td>
                  <td style={{ padding: '12px 14px' }}><span className={`badge badge-${p.grade}`}>{p.grade}</span></td>
                  <td style={{ padding: '12px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{p.battery != null ? `${p.battery}%` : '—'}</td>
                  <td style={{ padding: '12px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{formatVND(p.price)}</td>
                  <td style={{ padding: '12px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.88rem', color: p.stock === 0 ? 'var(--color-highlight)' : 'inherit', fontWeight: p.stock === 0 ? 700 : 400 }}>{p.stock}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '0.8rem' }} onClick={() => openEdit(p)}>Sửa</button>
                      <button className="btn btn-danger" style={{ padding: '4px 12px', fontSize: '0.8rem' }} onClick={() => setDeleteConfirm(p.id)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  )
}
