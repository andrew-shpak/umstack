import { StrictMode, act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Radio, RadioGroup } from '../src/radio.js'

const roots: Root[] = []

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
})

afterEach(async () => {
  await act(() => {
    for (const root of roots.splice(0)) root.unmount()
  })
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})

it('generates a shared name when omitted so uncontrolled radios stay mutually exclusive', async () => {
  const onValueChange = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  roots.push(root)

  await act(() =>
    root.render(
      <StrictMode>
        <div>
          <RadioGroup aria-label="First group" defaultValue="a" onValueChange={onValueChange}>
            <Radio value="a">Option A</Radio>
            <Radio value="b">Option B</Radio>
          </RadioGroup>
          <RadioGroup aria-label="Second group">
            <Radio value="x">Option X</Radio>
          </RadioGroup>
        </div>
      </StrictMode>,
    ),
  )

  const groups = container.querySelectorAll<HTMLDivElement>('[role="radiogroup"]')
  const [a, b] = groups[0]!.querySelectorAll<HTMLInputElement>('input[type="radio"]')
  const x = groups[1]!.querySelector<HTMLInputElement>('input[type="radio"]')!

  expect(a!.name).not.toBe('')
  expect(b!.name).toBe(a!.name)
  expect(x.name).not.toBe('')
  expect(x.name).not.toBe(a!.name)

  expect(a!.checked).toBe(true)
  expect(b!.checked).toBe(false)

  await act(() => { b!.click() })
  expect(a!.checked).toBe(false)
  expect(b!.checked).toBe(true)
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('b')
})

it('exposes aria-required, aria-disabled, aria-orientation, and submits explicit name in FormData', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  roots.push(root)

  await act(() =>
    root.render(
      <StrictMode>
        <form>
          <RadioGroup aria-label="Format" name="format" orientation="horizontal" required disabled defaultValue="online">
            <Radio value="online">Online</Radio>
            <Radio value="campus">Campus</Radio>
          </RadioGroup>
        </form>
      </StrictMode>,
    ),
  )

  const group = container.querySelector<HTMLDivElement>('[role="radiogroup"]')!
  expect(group.getAttribute('aria-orientation')).toBe('horizontal')
  expect(group.getAttribute('aria-required')).toBe('true')
  expect(group.getAttribute('aria-disabled')).toBe('true')

  await act(() =>
    root.render(
      <StrictMode>
        <form>
          <RadioGroup aria-label="Format" name="format" defaultValue="online">
            <Radio value="online">Online</Radio>
            <Radio value="campus">Campus</Radio>
          </RadioGroup>
        </form>
      </StrictMode>,
    ),
  )
  expect(group.getAttribute('aria-orientation')).toBe('vertical')
  expect(group.hasAttribute('aria-required')).toBe(false)
  expect(group.hasAttribute('aria-disabled')).toBe(false)
  expect(new FormData(container.querySelector('form')!).get('format')).toBe('online')
})
