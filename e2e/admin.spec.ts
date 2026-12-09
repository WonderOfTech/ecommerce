import { test, expect } from '@playwright/test'
import { E2E_ADMIN_PASSWORD } from '../playwright.config'

test('admin needs sign-in, then can manage the shop and sign out', async ({ page }) => {
  await page.goto('/admin/orders')

  // Sign-in screen instead of the admin pages
  await expect(page.getByRole('heading', { name: /đăng nhập quản trị/i })).toBeVisible()

  // Wrong password is refused
  await page.getByLabel('Mật khẩu').fill('wrong-password')
  await page.getByRole('button', { name: /^đăng nhập$/i }).click()
  await expect(page.getByRole('alert')).toContainText(/sai mật khẩu/i)

  // Right password opens admin
  await page.getByLabel('Mật khẩu').fill(E2E_ADMIN_PASSWORD)
  await page.getByRole('button', { name: /^đăng nhập$/i }).click()
  await expect(page.getByRole('link', { name: /sản phẩm/i })).toBeVisible()

  // Still signed in after a reload; product table loads
  await page.goto('/admin/products')
  await expect(page.getByText('MacBook Air M1')).toBeVisible()

  // Sign out brings the sign-in screen back
  await page.getByRole('button', { name: /đăng xuất/i }).click()
  await expect(page.getByRole('heading', { name: /đăng nhập quản trị/i })).toBeVisible()
})
