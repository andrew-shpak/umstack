import { afterEach, expect, it, vi } from 'vitest'
import { NativeSelectController } from '../native-select.js'

const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta', disabled: true }, { value: 'c', label: 'Gamma' }]
afterEach(() => document.body.replaceChildren())
function setup(controlled?: string) {
  const form = document.createElement('form')
  const select = document.createElement('select')
  select.name = 'choice'
  select.required = true
  select.append(new Option('', ''), ...options.map(option => {
    const node = new Option(option.label, option.value); node.disabled = Boolean(option.disabled); return node
  }))
  form.append(select); document.body.append(form)
  const change = vi.fn(() => new FormData(form).get('choice'))
  let disabled = false
  const controller = new NativeSelectController({ defaultValue: 'a', getValue: () => controlled,
    getOptions: () => options, isDisabled: () => disabled, onSelectionChange: change, onUpdate: () => {} })
  const dispose = controller.connect(select)
  const choose = (value: string) => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) }
  return { form, select, change, controller, choose, dispose, disable: () => { disabled = true; select.disabled = true } }
}
it('synchronizes accepted native form values before the selection callback', () => {
  const { choose, change, select } = setup()
  choose('c')
  expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
  expect(change.mock.results[0]?.value).toBe('c')
  expect(select.value).toBe('c')
})
it('restores a controlled rejection before notifying the owner', () => {
  const { choose, change, select } = setup('a')
  choose('c')
  expect(select.value).toBe('a')
  expect(change.mock.results[0]?.value).toBe('a')
  expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
})
it('guards disabled options and fields, including forged change events', () => {
  const { choose, change, disable, select, form } = setup()
  choose('b'); expect(select.value).toBe('a'); expect(change).not.toHaveBeenCalled()
  disable(); choose('c'); expect(change).not.toHaveBeenCalled()
  expect(new FormData(form).has('choice')).toBe(false)
})
it('restores initial defaults on accepted reset without notifying selection listeners', async () => {
  const { choose, select, form, change } = setup()
  choose('c'); form.reset(); await Promise.resolve()
  expect(select.value).toBe('a'); expect(change).toHaveBeenCalledOnce()
  const prevent = (event: Event) => event.preventDefault()
  form.addEventListener('reset', prevent)
  choose('c'); form.reset(); await Promise.resolve(); expect(select.value).toBe('c')
})
it('clears using native validity, restores focus, and removes listeners on disconnect', () => {
  const { controller, select, form, change, dispose, choose } = setup()
  controller.clear(); expect(select.value).toBe(''); expect(form.checkValidity()).toBe(false)
  expect(document.activeElement).toBe(select)
  dispose(); choose('c'); expect(change).toHaveBeenCalledOnce()
})
