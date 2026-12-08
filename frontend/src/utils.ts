export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + ' ₫'
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const CATEGORIES = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]

export const GRADES = ['A', 'B', 'C', 'Parts']

export function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone)
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const SHIPPING_THRESHOLD = 500_000
export const SHIPPING_FEE = 30_000

export function calcShipping(subtotal: number): number {
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
