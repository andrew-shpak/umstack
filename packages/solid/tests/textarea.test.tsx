import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { Textarea, type TextareaProps } from '../src/textarea.js'

const disposers: Array<() => void> = []
afterEach(() => { disposers.splice(0).forEach(dispose => dispose()); document.body.replaceChildren() })

function mount(props: TextareaProps) {
  const container = document.createElement('div')
  document.body.append(container)
  disposers.push(render(() => <Textarea aria-label="Notes" {...props} />, container))
  return { textarea: container.querySelector('textarea')!, clear: () => container.querySelector<HTMLButtonElement>('.clear-button') }
}

it('clears an editable value', () => {
  const change = vi.fn()
  const view = mount({ value: 'draft', onValueChange: change })
  view.clear()!.click(); flush()
  expect(change.mock.calls).toEqual([['']])
})

it.each([{ disabled: true }, { readOnly: true }])('offers no clear action for %o', state => {
  const view = mount({ value: 'locked', ...state })
  expect(view.clear()).toBeNull()
  expect(view.textarea.value).toBe('locked')
})
