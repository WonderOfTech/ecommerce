import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProducts } from '../api'
import type { Product } from '../types'
import { CATEGORIES, GRADES, formatVND } from '../utils'
import { ProductCardSkeleton } from '../components/Skeleton'

function ProductCard({ product }: { product: Product }) {
  const isSoldOut = product.stock === 0
  const gradeColors: Record<string, { bg: string; color: string }> = {
    A: { bg: '#06D6A0', color: '#073B4C' },
    B: { bg: '#FFC145', color: '#073B4C' },
    C: { bg: '#F78C6B', color: '#073B4C' },
    Parts: { bg: '#EF476F', color: 'white' },
  }
  const gc = gradeColors[product.grade] ?? gradeColors.A

  return (
    <Link to={`/products/${product.id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div className={`product-card${isSoldOut ? ' sold-out' : ''}`}>
        {/* Thumbnail */}
        <div className="thumb">
          {product.image ? (
            <img src={`/seed/${product.image}`} alt={product.name} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: '#a0b8c0' }}>📦</div>
          )}
          <span className="grade-pill" style={{ background: gc.bg, color: gc.color }}>
            {product.grade}
          </span>
          {isSoldOut && (
            <div className="sold-out-overlay">
              <span className="sold-out-label">Hết hàng</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="body">
          <div className="prod-name">{product.name}</div>

          {product.battery != null && (
            <div className="bat-row">
              <div className="bat-bar">
                <div className="bat-fill" style={{ width: `${product.battery}%` }} />
              </div>
              <span className="bat-num">{product.battery}%</span>
            </div>
          )}

          <div className="price">{formatVND(product.price)}</div>
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [inputVal, setInputVal] = useState('')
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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setSearch(inputVal)
  }

  const gradeLabels: Record<string, string> = {
    A: 'Grade A', B: 'Grade B', C: 'Grade C', Parts: 'Parts',
  }

  return (
    <>
      {/* Hero */}
      <div className="hero-section">
        <div className="hero-inner">
          <div className="hero-tagline">Thiết bị đã qua sử dụng — kiểm tra kỹ, giá thật</div>
          <h1 className="hero-title">
            Mua thiết bị hoàn hảo<br />
            <span>không cần đoán mò</span>
          </h1>
          <p className="hero-sub">Mỗi máy đều có grade, % pin thực tế và ảnh thật. Không phải lúc nào cũng mới — nhưng luôn trung thực.</p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              placeholder="Tìm MacBook, iPhone, iPad..."
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              autoFocus
            />
            <button type="submit">Tìm kiếm</button>
          </form>

          {/* Category chips */}
          <div className="cat-chips">
            <button
              className={`cat-chip${category === '' ? ' active' : ''}`}
              onClick={() => setCategory('')}
            >Tất cả</button>
            {CATEGORIES.map(c => (
              <button
                key={c.slug}
                className={`cat-chip${category === c.slug ? ' active' : ''}`}
                onClick={() => setCategory(c.slug)}
              >{c.name}</button>
            ))}
            {GRADES.map(g => (
              <button
                key={g}
                className={`cat-chip${grade === g ? ' active' : ''}`}
                onClick={() => setGrade(grade === g ? '' : g)}
                style={{ borderColor: grade === g ? undefined : 'rgba(255,255,255,0.12)' }}
              >{gradeLabels[g]}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Sort row */}
      <div className="sort-row">
        <span className="result-count">
          {loading ? 'Đang tải...' : `${products.length} sản phẩm`}
          {search && <> cho "<strong>{search}</strong>"</>}
        </span>
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          style={{ width: 'auto' }}
        >
          <option value="">Mặc định</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="battery_desc">Pin cao nhất</option>
        </select>
      </div>

      {/* Grid */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 28px 48px' }}>
        {loading ? (
          <div className="grid-3">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔍</div>
            <p style={{ opacity: 0.5 }}>Không tìm thấy sản phẩm phù hợp</p>
            <button className="btn btn-ghost" onClick={() => { setSearch(''); setInputVal(''); setCategory(''); setGrade('') }}>
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  )
}
