import { test, expect } from '@playwright/test'
import { SelectPage } from './pages/select'

test.describe('Select', () => {
  let select: SelectPage

  test.beforeEach(async ({ page }) => {
    select = new SelectPage(page)
    await select.goto()
  })

  test('renders the placeholder as the selected native option', async () => {
    await expect(select.select).toHaveValue('')
    await expect(select.select.locator('option:checked')).toHaveText('bordered variant')
  })

  test('exposes a labelled native select', async () => {
    await expect(select.select).toHaveAccessibleName('bordered')
    await expect(select.select).toBeEnabled()
  })

  test('selects an option through the native control', async () => {
    await select.selectOption('Cherry')
    await expect(select.select).toHaveValue('cherry')
    await expect(select.select.locator('option:checked')).toHaveText('Cherry')
  })

  test('combines the external instructions with the native select help and error', async () => {
    const section = select.section('External label and instructions')
    const field = section.getByRole('combobox', { name: 'Course delivery mode' })
    const host = section.locator('um-select')
    await expect(field).toHaveAccessibleDescription('Pick one delivery mode. Used for the course schedule.')
    await field.selectOption('online')
    await field.focus()

    await host.evaluate(node => node.setAttribute('error-message', 'Choose on-campus delivery.'))
    await expect(field).toHaveAccessibleDescription('Choose on-campus delivery. Used for the course schedule.')
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(field).toBeFocused()
    await expect(field).toHaveValue('online')
    expect(await section.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).get('delivery'))).toBe('online')

    await host.evaluate(node => {
      node.removeAttribute('error-message')
      node.removeAttribute('aria-describedby')
    })
    await expect(field).toHaveAccessibleDescription('Pick one delivery mode.')
  })
})
