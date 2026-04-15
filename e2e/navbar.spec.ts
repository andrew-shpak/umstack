import { test, expect } from '@playwright/test'
import { NavbarPage } from './pages/navbar'

test.describe('Navbar', () => {
  let navbar: NavbarPage

  test.beforeEach(async ({ page }) => {
    navbar = new NavbarPage(page)
    await navbar.goto()
  })

  test('renders navbar', async () => {
    await expect(navbar.navbar).toBeVisible()
  })

  test('has brand', async () => {
    await expect(navbar.brand).toBeVisible()
  })

  test('has nav items', async () => {
    await expect(navbar.items).toHaveCount(4)
  })
})
