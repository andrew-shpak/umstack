import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmSnippet } from '../elements/um-snippet.js'

// Mirrors core/test-support/snippet-contract.ts, which sits outside this package's rootDir.
beforeAll(() => {
  if (!customElements.get('um-snippet')) customElements.define('um-snippet', UmSnippet)
})
afterEach(() => {
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function mount(text: string) {
  const snippet = document.createElement('um-snippet')
  snippet.textContent = text
  document.body.append(snippet)
  const button = () => snippet.querySelector<HTMLButtonElement>('.snippet-copy')!
  const press = async () => {
    button().click()
    await Promise.resolve()
    await Promise.resolve()
  }
  return { snippet, button, press }
}

it('keeps the copy control usable when clipboard access is denied or unavailable', async () => {
  const writeText = vi.fn().mockRejectedValue(new Error('Clipboard access denied'))
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const { button, press } = mount('npm install')
  await press()
  expect(writeText).toHaveBeenCalledWith('npm install')
  expect(button().hasAttribute('data-copied')).toBe(false)
  vi.stubGlobal('navigator', {})
  await press()
  expect(button().hasAttribute('data-copied')).toBe(false)
})

it('restarts the copied feedback on each successful copy', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
  const { button, press } = mount('npm install')
  await press()
  expect(button().getAttribute('data-copied')).toBe('true')
  await vi.advanceTimersByTimeAsync(1500)
  await press()
  await vi.advanceTimersByTimeAsync(1000)
  expect(button().getAttribute('data-copied')).toBe('true')
  await vi.advanceTimersByTimeAsync(1000)
  expect(button().hasAttribute('data-copied')).toBe(false)
})

it('keeps its content when moved to another parent', () => {
  const first = document.createElement('div')
  const second = document.createElement('div')
  document.body.append(first, second)
  const snippet = document.createElement('um-snippet')
  snippet.textContent = 'npm install'
  first.append(snippet)
  second.append(snippet)
  expect(snippet.querySelectorAll('.snippet')).toHaveLength(1)
  expect(snippet.querySelector('.snippet-content')!.textContent).toBe('npm install')
  expect(snippet.querySelector('.snippet-copy')).not.toBeNull()
})
