import { test, expect } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview'

const file = (name: string, content = 'hello', mimeType = 'text/plain') => ({ name, mimeType, buffer: Buffer.from(content) })

test('Upload submits selected files, removes them accessibly, and resets native required state', async ({ page }) => {
  const preview = new ComponentPreview(page, 'file-upload')
  await preview.goto()
  const section = preview.section('Multiple files')
  const input = section.getByLabel('Attachments', { exact: true })
  await input.setInputFiles(file('one.txt', 'one'))
  await input.setInputFiles(file('two.txt', 'two'))
  await expect(section.locator('.upload-file-name')).toHaveText(['one.txt', 'two.txt'])
  expect(await input.evaluate((node: HTMLInputElement) => Array.from(node.files!).map(file => file.name))).toEqual(['one.txt', 'two.txt'])
  await section.getByRole('button', { name: 'Save attachments', exact: true }).click()
  await expect(section.locator('output')).toHaveText('Saved: one.txt (3 B), two.txt (3 B)')
  await section.getByRole('button', { name: 'Remove one.txt', exact: true }).click()
  await expect(section.getByRole('button', { name: 'Remove two.txt', exact: true })).toBeFocused()
  await section.getByRole('button', { name: 'Save attachments', exact: true }).click()
  await expect(section.locator('output')).toHaveText('Saved: two.txt (3 B)')
  await section.getByRole('button', { name: 'Clear attachments', exact: true }).click()
  await expect(section.locator('.upload-file-item')).toHaveCount(0)
  expect(await input.evaluate((node: HTMLInputElement) => node.files!.length)).toBe(0)
  await expect(input).toHaveAttribute('required', '')
  await section.getByRole('button', { name: 'Save attachments', exact: true }).click()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(section.locator('output')).toHaveText('Saved: two.txt (3 B)')
})

test('Upload rejects disallowed types, oversized files, and overflow without losing valid selection', async ({ page }) => {
  const preview = new ComponentPreview(page, 'file-upload')
  await preview.goto()
  const single = preview.section('Single file')
  const photo = single.getByLabel('Profile photo', { exact: true })
  await photo.setInputFiles(file('photo.png', 'image', 'image/png'))
  await photo.setInputFiles(file('bad.exe', 'bad', 'application/octet-stream'))
  await expect(single.locator('.upload-file-name')).toHaveText('photo.png')
  await expect(single.locator('.upload-error-message')).toContainText('file type is not allowed')
  expect(await photo.evaluate((node: HTMLInputElement) => node.files![0].name)).toBe('photo.png')
  await photo.setInputFiles(file('new.jpg', 'jpg', 'image/jpeg'))
  await expect(single.locator('.upload-file-name')).toHaveText('new.jpg')
  await expect(photo).toHaveAttribute('aria-invalid', 'false')

  const multiple = preview.section('Multiple files')
  const attachments = multiple.getByLabel('Attachments', { exact: true })
  await attachments.setInputFiles(file('large.txt', 'x'.repeat(1025)))
  await expect(multiple.locator('.upload-error-message')).toContainText('file is too large')
  await expect(multiple.locator('.upload-file-item')).toHaveCount(0)
  await attachments.setInputFiles(Array.from({ length: 6 }, (_, index) => file(`${index}.txt`)))
  await expect(multiple.locator('.upload-file-item')).toHaveCount(5)
  await expect(multiple.locator('.upload-error-message')).toContainText('5.txt: too many files')
  expect(await attachments.evaluate((node: HTMLInputElement) => node.files!.length)).toBe(5)
})

test('Upload handles real DataTransfer drops, ignores disabled drops, and keeps files through reconnects', async ({ page }) => {
  const preview = new ComponentPreview(page, 'file-upload')
  await preview.goto()
  const section = preview.section('Multiple files')
  const input = section.getByLabel('Attachments', { exact: true })
  await section.locator('.upload-dropzone').evaluate(node => {
    const transfer = new DataTransfer()
    transfer.items.add(new File(['dropped'], 'drop.txt', { type: 'text/plain' }))
    node.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }))
  })
  await expect(section.locator('.upload-file-name')).toHaveText('drop.txt')
  expect(await input.evaluate((node: HTMLInputElement) => {
    const host = node.closest('um-upload')!
    const parent = host.parentNode!
    node.focus()
    host.setAttribute('description', 'Updated description')
    const retainedFocus = document.activeElement === node
    host.remove()
    parent.appendChild(host)
    return retainedFocus && host.querySelector('input') === node && node.files![0].name === 'drop.txt'
  })).toBe(true)
  await section.locator('um-upload').evaluate(node => node.setAttribute('disabled', ''))
  await expect(input).toBeDisabled()
  expect(await input.evaluate((node: HTMLInputElement) => new FormData(node.form!).getAll('attachments'))).toEqual([])
  await section.locator('.upload-dropzone').evaluate(node => {
    const transfer = new DataTransfer()
    transfer.items.add(new File(['ignored'], 'ignored.txt', { type: 'text/plain' }))
    node.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }))
  })
  await expect(section.locator('.upload-file-name')).toHaveText('drop.txt')
  await expect(section.getByRole('button', { name: 'Remove drop.txt' })).toBeDisabled()
})
