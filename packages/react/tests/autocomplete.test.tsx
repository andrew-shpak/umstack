import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Autocomplete } from '../src/autocomplete.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

it('selects a suggestion on click only', () => {
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  cleanup = () => flushSync(() => root.unmount())
  const items = [{ value: 'apple', label: 'Apple' }, { value: 'banana', label: 'Banana' }]
  flushSync(() => root.render(<Autocomplete items={items} onSelectionChange={change} />))
  const input = container.querySelector('input')!
  flushSync(() => input.focus())
  const option = container.querySelector<HTMLElement>('[data-value="banana"]')!

  flushSync(() => option.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true, cancelable: true })))
  expect(change).not.toHaveBeenCalled()
  flushSync(() => option.click())
  expect(change.mock.calls).toEqual([['banana', 'Banana']])
  expect(input.value).toBe('Banana')
})
