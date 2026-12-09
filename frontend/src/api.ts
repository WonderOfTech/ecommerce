import type { Product, Order } from './types'

const BASE = '/api'

async function errorMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null)
  const detail = body?.detail
  if (Array.isArray(detail)) {
    return detail.map((d: { loc?: unknown[]; msg?: string }) => {
      const field = d.loc?.slice(1).join('.')
      return field ? `${field}: ${d.msg}` : d.msg
    }).join('; ')
  }
  return typeof detail === 'string' ? detail : `Request failed (${res.status})`
}

export async function fetchProducts(params?: {
  search?: string
  category?: string
  grade?: string
  sort?: string
}): Promise<Product[]> {
  const q = new URLSearchParams()
  if (params?.search) q.set('search', params.search)
  if (params?.category) q.set('category', params.category)
  if (params?.grade) q.set('grade', params.grade)
  if (params?.sort) q.set('sort', params.sort)
  const res = await fetch(`${BASE}/products?${q}`)
  return res.json()
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`)
  if (!res.ok) throw new Error('Product not found')
  return res.json()
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function updateProduct(id: string, data: Omit<Product, 'id'>): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`${BASE}/products/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await errorMessage(res))
}

export interface PlaceOrderInput {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

export async function placeOrder(data: PlaceOrderInput): Promise<{ id: string; code: string; total: number; shipping_fee: number }> {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function fetchOrders(): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders`)
  return res.json()
}

export async function fetchOrdersByPhone(phone: string): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders/lookup?phone=${encodeURIComponent(phone)}`)
  return res.json()
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const res = await fetch(`${BASE}/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function fetchAdminOverview(): Promise<{ revenue: number; order_count: number; low_stock: Product[] }> {
  const res = await fetch(`${BASE}/admin/overview`)
  return res.json()
}
