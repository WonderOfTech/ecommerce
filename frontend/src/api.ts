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

// ── admin sign-in ────────────────────────────────────────────────────────────

const TOKEN_KEY = 'take-ownership-admin-token'
/** Fired when an admin request is refused, so the admin layout shows sign-in again. */
export const ADMIN_SIGNED_OUT_EVENT = 'admin-signed-out'

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY)
}

/** fetch for admin-only endpoints: sends the token and handles a 401. */
async function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem(TOKEN_KEY)
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(url, { ...init, headers })
  if (res.status === 401) {
    clearAdminToken()
    window.dispatchEvent(new Event(ADMIN_SIGNED_OUT_EVENT))
  }
  return res
}

export async function fetchAdminSession(): Promise<{ required: boolean; signed_in: boolean }> {
  const res = await adminFetch(`${BASE}/admin/session`)
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function adminLogin(password: string): Promise<void> {
  const res = await fetch(`${BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  if (!res.ok) throw new Error(res.status === 401 ? 'Sai mật khẩu' : await errorMessage(res))
  const { token } = await res.json()
  localStorage.setItem(TOKEN_KEY, token)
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
  const res = await adminFetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function updateProduct(id: string, data: Omit<Product, 'id'>): Promise<Product> {
  const res = await adminFetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await adminFetch(`${BASE}/products/${id}`, { method: 'DELETE' })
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
  const res = await adminFetch(`${BASE}/orders`)
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function fetchOrdersByPhone(phone: string): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders/lookup?phone=${encodeURIComponent(phone)}`)
  return res.json()
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const res = await adminFetch(`${BASE}/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}

export async function fetchAdminOverview(): Promise<{ revenue: number; order_count: number; low_stock: Product[] }> {
  const res = await adminFetch(`${BASE}/admin/overview`)
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json()
}
