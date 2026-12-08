import { describe, it, expect } from 'vitest'
import { calcShipping, validatePhone, validateEmail, formatVND, SHIPPING_THRESHOLD, SHIPPING_FEE } from './utils'

describe('calcShipping', () => {
  it('free shipping at threshold', () => {
    expect(calcShipping(SHIPPING_THRESHOLD)).toBe(0)
  })
  it('free shipping above threshold', () => {
    expect(calcShipping(600_000)).toBe(0)
  })
  it('paid shipping below threshold', () => {
    expect(calcShipping(100_000)).toBe(SHIPPING_FEE)
  })
  it('paid shipping at zero', () => {
    expect(calcShipping(0)).toBe(SHIPPING_FEE)
  })
})

describe('validatePhone', () => {
  it('valid phone', () => {
    expect(validatePhone('0901234567')).toBe(true)
  })
  it('wrong length', () => {
    expect(validatePhone('090123456')).toBe(false)
  })
  it('wrong prefix', () => {
    expect(validatePhone('1901234567')).toBe(false)
  })
})

describe('validateEmail', () => {
  it('valid email', () => {
    expect(validateEmail('test@example.com')).toBe(true)
  })
  it('invalid email', () => {
    expect(validateEmail('notanemail')).toBe(false)
  })
})

describe('formatVND', () => {
  it('formats correctly', () => {
    expect(formatVND(190000)).toContain('₫')
  })
})
