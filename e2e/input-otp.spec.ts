import { test, expect } from '@playwright/test'
import { InputOtpPage } from './pages/input-otp'

test.describe('InputOtp', () => {
  let inputOtp: InputOtpPage

  test.beforeEach(async ({ page }) => {
    inputOtp = new InputOtpPage(page)
    await inputOtp.goto()
  })

  test('renders 6 OTP cells', async () => {
    await expect(inputOtp.cells).toHaveCount(6)
  })

  test('each cell has maxlength of 1', async () => {
    const count = await inputOtp.cells.count()
    for (let i = 0; i < count; i++) {
      await expect(inputOtp.cells.nth(i)).toHaveAttribute('maxlength', '1')
    }
  })

  test('each cell has inputmode numeric', async () => {
    const count = await inputOtp.cells.count()
    for (let i = 0; i < count; i++) {
      await expect(inputOtp.cells.nth(i)).toHaveAttribute('inputmode', 'numeric')
    }
  })
})
