import { test, expect } from '@playwright/test'
import { CounterPage } from './pages/counter'

test.describe('Counter', () => {
  let counter: CounterPage

  test.beforeEach(async ({ page }) => {
    counter = new CounterPage(page)
    await counter.goto()
  })

  test('renders with default count of 0', async () => {
    await expect(counter.count).toHaveText('0')
  })

  test('increments count when + is clicked', async () => {
    await counter.increment()
    await expect(counter.count).toHaveText('1')
  })

  test('decrements count when - is clicked', async () => {
    await counter.decrement()
    await expect(counter.count).toHaveText('-1')
  })

  test('increments and decrements across multiple clicks', async () => {
    await counter.increment()
    await counter.increment()
    await counter.increment()
    await expect(counter.count).toHaveText('3')

    await counter.decrement()
    await expect(counter.count).toHaveText('2')
  })
})
