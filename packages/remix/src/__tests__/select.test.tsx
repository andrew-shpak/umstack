import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { afterEach, expect, it, vi } from 'vitest'
import { Select } from '../select.js'

let root: ReturnType<typeof createRoot>
const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta', disabled: true }, { value: 'c', label: 'Gamma' }]
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div'); document.body.append(container)
  root = createRoot(container); root.render(node); root.flush()
  return { container, select: container.querySelector('select')!, form: container.querySelector('form')! }
}
function choose(select: HTMLSelectElement, value: string) {
  select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })); root.flush()
}
async function settle() { await Promise.resolve(); root.flush(); await Promise.resolve() }

it.each([
  { value: undefined, defaultValue: 'c', expected: 'c' },
  { value: 'a', defaultValue: 'c', expected: 'a' },
  { value: '', defaultValue: 'c', expected: '' },
  { value: 'pending', defaultValue: 'c', expected: 'pending' },
])('server-renders selection $expected for value $value and default $defaultValue', async ({ value, defaultValue, expected }) => {
  const container = document.createElement('div')
  container.innerHTML = await renderToString(<form><Select name="choice" options={options} value={value} defaultValue={defaultValue} /></form>)
  const select = container.querySelector('select')!
  expect(select.value).toBe(expected)
  expect([...select.querySelectorAll<HTMLOptionElement>('option[selected]')].map(option => option.value)).toEqual([expected])
  expect(new FormData(container.querySelector('form')!).get('choice')).toBe(expected)
})

it('uses a labelled native select with native disabled options and helper associations', () => {
  const { container, select } = mount(<Select label="Choice" description="Choose an option" options={options} required setup={{ labelPlacement: 'inside' }} />)
  expect(container.querySelector('label')!.htmlFor).toBe(select.id)
  expect(select.required).toBe(true)
  expect(select.options[2]!.disabled).toBe(true)
  expect(container.querySelector('[role="combobox"]')).toBeNull()
  expect(document.getElementById(select.getAttribute('aria-describedby')!)!.textContent).toBe('Choose an option')
})
it('merges external accessibility references and removes them on rerender', () => {
  const { container, select } = mount(<Select description="Choose an option" aria-label="Choice" aria-labelledby="delivery-label"
    aria-describedby="delivery-help delivery-help" />)
  const helperId = container.querySelector('.select-helper')!.id
  expect(select.getAttribute('aria-label')).toBe('Choice')
  expect(select.getAttribute('aria-labelledby')).toBe('delivery-label')
  expect(select.getAttribute('aria-describedby')).toBe(`${helperId} delivery-help`)

  root.render(<Select label="Delivery mode" errorMessage="Select a valid option" />)
  root.flush()
  expect(container.querySelector('select')).toBe(select)
  expect(container.querySelector('label')!.htmlFor).toBe(select.id)
  expect(select.hasAttribute('aria-label')).toBe(false)
  expect(select.hasAttribute('aria-labelledby')).toBe(false)
  expect(select.getAttribute('aria-describedby')).toBe(helperId)
  expect(select.getAttribute('aria-invalid')).toBe('true')
  expect(container.querySelector('.select-helper')!.textContent).toBe('Select a valid option')
})
it('preserves an uncontrolled selection across rendering and uses current callbacks', () => {
  const old = vi.fn(), change = vi.fn()
  const { select } = mount(<Select options={options} defaultValue="a" onSelectionChange={old} />)
  choose(select, 'c'); expect(old).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
  root.render(<Select options={options} defaultValue="b" onSelectionChange={change} />); root.flush()
  expect(select.value).toBe('c')
  choose(select, 'a'); expect(change).toHaveBeenCalledExactlyOnceWith('a', 'Alpha')
})
it('synchronizes native submission before callbacks and restores controlled rejections', () => {
  const submitted: FormDataEntryValue[][] = []
  let form: HTMLFormElement
  const change = vi.fn(() => submitted.push(new FormData(form).getAll('choice')))
  const mounted = mount(<form><Select name="choice" options={options} value="a" onSelectionChange={change} /></form>)
  form = mounted.form
  choose(mounted.select, 'c')
  expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
  expect(mounted.select.value).toBe('a'); expect(submitted).toEqual([['a']])
  root.render(<form><Select name="choice" options={options} value="c" onSelectionChange={change} /></form>); root.flush()
  expect(mounted.select.value).toBe('c')
})
it('submits accepted values immediately and guards disabled selections', () => {
  let form: HTMLFormElement
  const submitted: unknown[] = []
  const change = vi.fn(() => submitted.push(new FormData(form).get('choice')))
  const mounted = mount(<form><Select name="choice" options={options} onSelectionChange={change} /></form>); form = mounted.form
  choose(mounted.select, 'c'); expect(submitted).toEqual(['c'])
  choose(mounted.select, 'b'); expect(change).toHaveBeenCalledOnce(); expect(mounted.select.value).toBe('c')
  root.render(<form><Select name="choice" options={options} disabled onSelectionChange={change} /></form>); root.flush()
  choose(mounted.select, 'a'); expect(change).toHaveBeenCalledOnce()
  expect(new FormData(form).has('choice')).toBe(false)
})
it('clears without submitting, validates natively, and resets to the initial default', async () => {
  const change = vi.fn()
  const { container, select, form } = mount(<form><Select name="choice" options={options} defaultValue="a" required onSelectionChange={change} setup={{ clearable: true }} /></form>)
  const submit = vi.fn((event: Event) => event.preventDefault()); form.addEventListener('submit', submit)
  container.querySelector<HTMLButtonElement>('.select-clear-btn')!.click(); root.flush()
  expect(select.value).toBe(''); expect(form.checkValidity()).toBe(false)
  expect(document.activeElement).toBe(select); expect(submit).not.toHaveBeenCalled()
  form.reset(); await settle(); expect(select.value).toBe('a'); expect(change).toHaveBeenCalledOnce()
  choose(select, 'c'); form.addEventListener('reset', event => event.preventDefault(), { once: true })
  form.reset(); await settle(); expect(select.value).toBe('c')
})
