import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { fetchProducts } from '../api'
import type { Product } from '../types'
import { CATEGORIES, GRADES } from '../utils'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchProducts({ search, category, grade, sort })
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [search, category, grade, sort])

  return (
    <main style={{ padding: '32px 24px' }}>
      <div className="page-wrap">
        <h1 className="page-title">Thiết bị đã qua sử dụng</h1>

        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
          <input
            placeholder="Tìm theo tên..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 260 }}
          />
          <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Tất cả danh mục</option>
            {CATEGORIES.map(c => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select value={grade} onChange={e => setGrade(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Tất cả độ mới</option>
            {GRADES.map(g => (
              <option key={g} value={g}>Grade {g}</option>
            ))}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="battery_desc">Pin cao nhất</option>
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, opacity: 0.5 }}>Đang tải...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, opacity: 0.5 }}>Không tìm thấy sản phẩm</div>
        ) : (
          <div className="grid-3">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </main>
  )
}
