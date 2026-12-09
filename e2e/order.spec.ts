import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  await page.goto('/')

  // Home page shows products
  await expect(page.locator('h1')).toContainText(/thiết bị/i)

  // Click on first in-stock product (MacBook Air M1)
  await page.getByText('MacBook Air M1').first().click()
  await expect(page.locator('h1')).toContainText('MacBook Air M1')

  // Add to cart
  await page.getByRole('button', { name: /thêm vào giỏ/i }).click()
  await expect(page.getByRole('button', { name: /đã thêm/i })).toBeVisible()

  // Go to cart
  await page.getByRole('link', { name: /giỏ hàng/i }).click()
  await expect(page.locator('h1')).toContainText('Giỏ hàng')

  // Proceed to checkout
  await page.getByRole('button', { name: /thanh toán/i }).click()

  // Fill checkout form
  await page.getByPlaceholder('Nguyễn Văn A').fill('Test User')
  await page.getByPlaceholder('0901234567').fill('0901234567')
  await page.getByPlaceholder('ten@example.com').fill('test@example.com')
  await page.getByPlaceholder(/số nhà/i).fill('123 Test Street, Hà Nội')

  // Place order
  await page.getByRole('button', { name: /đặt hàng/i }).click()

  // Confirmation page
  await expect(page.locator('h1')).toContainText('thành công')
  await expect(page.getByText(/TO-/)).toBeVisible()
})
