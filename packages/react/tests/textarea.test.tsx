import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Textarea, type TextareaProps } from '../src/textarea.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(props: TextareaProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><Textarea aria-label="Notes" {...props} /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  return { textarea: container.querySelector('textarea')!, clear: () => container.querySelector<HTMLButtonElement>('.clear-button') }
}

it('clears once and reports the empty value once', () => {
  const change = vi.fn()
  const cleared = vi.fn()
  const view = mount({ defaultValue: 'draft', onValueChange: change, onClear: cleared })
  flushSync(() => view.clear()!.click())
  expect(view.textarea.value).toBe('')
  expect(change.mock.calls).toEqual([['']])
  expect(cleared).toHaveBeenCalledOnce()
  expect(document.activeElement).toBe(view.textarea)
})

it.each([{ disabled: true }, { readOnly: true }])('offers no clear action for %o', state => {
  const change = vi.fn()
  const view = mount({ defaultValue: 'locked', onValueChange: change, ...state })
  expect(view.clear()).toBeNull()
  expect(view.textarea.value).toBe('locked')
})
