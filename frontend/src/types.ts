export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}
