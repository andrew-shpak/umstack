import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CheckboxGroupConfiguration } from '../src/checkbox-group.js'

export interface CheckboxTestItem {
  value: string
  label?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  indeterminate?: boolean
  color?: 'success' | 'danger'
  size?: 'sm' | 'lg'
  radius?: 'none' | 'full'
  lineThrough?: boolean
  disableAnimation?: boolean
  onValueChange?: (checked: boolean) => void
}
export interface CheckboxGroupTestOptions {
  group: CheckboxGroupConfiguration & { onValueChange?: (value: string[]) => void; 'aria-label'?: string; 'aria-describedby'?: string }
  items?: CheckboxTestItem[]
  noValidate?: boolean
  nested?: boolean
}
export interface CheckboxGroupTestView {
  container: HTMLElement
  flush: () => Promise<void>
  update: (next: Partial<CheckboxGroupTestOptions>) => Promise<void>
  destroy: () => void | Promise<void>
}

export function checkboxGroupContract(adapter: string, mount: (options: CheckboxGroupTestOptions) => Promise<CheckboxGroupTestView>) {
  describe(`${adapter} CheckboxGroup runtime`, () => {
    let view: CheckboxGroupTestView
    afterEach(async () => { await view?.destroy(); document.body.replaceChildren() })
    const setup = async (options: CheckboxGroupTestOptions) => { view = await mount({ items: [{ value: 'a' }, { value: 'b' }, { value: 'c', disabled: true }], ...options }) }
    const form = () => view.container.querySelector('form')!
    const group = () => view.container.querySelector('fieldset')!
    const input = (value: string) => group().querySelector<HTMLInputElement>(`input[value="${value}"]`)!
    const helper = () => group().querySelector('.checkbox-group-helper')
    const values = (name = 'choices') => new FormData(form()).getAll(name)
    const click = async (value: string) => { input(value).click(); await view.flush() }

    it('serializes repeated selected values and retains state, DOM, and focus through updates', async () => {
      const change = vi.fn()
      await setup({ group: { name: 'choices', label: 'Destinations', defaultValue: ['a', 'a'], onValueChange: change } })
      expect(values()).toEqual(['a'])
      const a = input('a'); a.focus()
      await view.update({ group: { name: 'choices', description: 'Updated help', defaultValue: ['b'], onValueChange: change } })
      expect(input('a')).toBe(a)
      expect(document.activeElement).toBe(a)
      expect(values()).toEqual(['a'])
      expect(group().querySelector('strong')?.textContent).toBe('a')
      expect(change).not.toHaveBeenCalled()
    })

    it('emits one group request and child notification, and uses current callbacks', async () => {
      const first = vi.fn(), second = vi.fn(), child = vi.fn()
      await setup({ group: { name: 'choices', defaultValue: ['a'], onValueChange: first }, items: [{ value: 'a' }, { value: 'b', onValueChange: child }] })
      await click('b')
      expect(values()).toEqual(['a', 'b'])
      expect(first).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
      expect(child).toHaveBeenCalledExactlyOnceWith(true)
      await view.update({ group: { name: 'choices', onValueChange: second } })
      await click('a')
      expect(second).toHaveBeenCalledExactlyOnceWith(['b'])
      expect(first).toHaveBeenCalledOnce()
    })

    it('restores a rejected controlled toggle and accepts only new owner props', async () => {
      const change = vi.fn()
      await setup({ group: { name: 'choices', value: ['a'], onValueChange: change } })
      await click('b')
      expect(change).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
      expect(input('b').checked).toBe(false)
      expect(values()).toEqual(['a'])
      await view.update({ group: { name: 'choices', value: ['b'], onValueChange: change } })
      expect(values()).toEqual(['b'])
      expect(change).toHaveBeenCalledOnce()
      form().reset(); await view.flush()
      expect(values()).toEqual(['b'])
      expect(change).toHaveBeenCalledOnce()
    })

    it('keeps disabled children disabled across group changes and ignores readonly activation', async () => {
      const change = vi.fn()
      await setup({ group: { name: 'choices', defaultValue: ['a'], disabled: true, onValueChange: change } })
      expect(values()).toEqual([])
      await click('b')
      await view.update({ group: { name: 'choices', readOnly: true, onValueChange: change } })
      expect(input('c').disabled).toBe(true)
      expect(input('a').disabled).toBe(false)
      input('a').focus(); await click('a')
      expect(document.activeElement).toBe(input('a'))
      expect(values()).toEqual(['a'])
      expect(input('a').getAttribute('aria-readonly')).toBe('true')
      expect(change).not.toHaveBeenCalled()
      await view.update({ group: { name: 'choices', onValueChange: change } })
      await click('b')
      expect(change).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    })

    it('guards synthetic disabled/readonly change events and restores native state', async () => {
      const change = vi.fn()
      await setup({ group: { name: 'choices', readOnly: true, onValueChange: change } })
      input('a').checked = true
      input('a').dispatchEvent(new Event('change', { bubbles: true }))
      await view.flush()
      expect(input('a').checked).toBe(false)
      expect(change).not.toHaveBeenCalled()
    })

    it('associates native validation errors and clears every required input after one selection', async () => {
      await setup({ group: { name: 'choices', label: 'Cities', description: 'Choose a city', required: true } })
      expect(helper()?.textContent).toBe('Choose a city')
      expect(input('a').required).toBe(true)
      expect(form().checkValidity()).toBe(false)
      await view.flush()
      expect(helper()?.textContent).toBe('Select at least one option.')
      expect(input('a').getAttribute('aria-describedby')).toBe(helper()?.id)
      expect(group().getAttribute('aria-describedby')).toBe(helper()?.id)
      expect(input('a').getAttribute('aria-invalid')).toBe('true')
      expect(group().getAttribute('data-invalid')).toBe('true')
      await click('a')
      expect(form().checkValidity()).toBe(true)
      expect(input('a').required).toBe(false)
      expect(input('b').required).toBe(false)
      expect(input('b').validationMessage).toBe('')
      expect(helper()?.textContent).toBe('Choose a city')
      expect(input('a').hasAttribute('aria-invalid')).toBe(false)
    })

    it('synchronizes native group validity before notifying the owner', async () => {
      const validity: boolean[] = []
      await setup({ group: { name: 'choices', required: true, onValueChange: () => validity.push(form().checkValidity()) } })
      await click('a')
      expect(validity).toEqual([true])
    })

    it('retains independent child requirements and readonly children never block', async () => {
      await setup({ group: { name: 'choices', required: true }, items: [{ value: 'a', required: true }, { value: 'b' }, { value: 'c', readOnly: true, required: true }] })
      await click('b')
      expect(input('a').required).toBe(true)
      expect(form().checkValidity()).toBe(false)
      await click('a')
      expect(input('c').required).toBe(false)
      expect(form().checkValidity()).toBe(true)
    })

    it('inherits and updates form validation behavior while honoring an explicit override', async () => {
      await setup({ noValidate: true, group: { name: 'choices', required: true } })
      expect(helper()?.textContent).toBe('Select at least one option.')
      expect(input('a').required).toBe(false)
      expect(input('a').getAttribute('aria-required')).toBe('true')
      expect(form().checkValidity()).toBe(true)
      await view.update({ noValidate: false })
      expect(input('a').required).toBe(true)
      expect(helper()).toBeNull()
      await view.update({ group: { name: 'choices', required: true, validationBehavior: 'aria' } })
      expect(input('a').required).toBe(false)
      expect(form().checkValidity()).toBe(true)
      expect(helper()?.textContent).toBe('Select at least one option.')
    })

    it('uses current custom validators and external errors without blocking readonly groups', async () => {
      const validate = (values: readonly string[]) => values.length < 2 ? 'Choose two' : undefined
      await setup({ group: { name: 'choices', validate, defaultValue: ['a'] } })
      expect(helper()).toBeNull()
      expect(form().checkValidity()).toBe(false)
      await view.flush()
      expect(helper()?.textContent).toBe('Choose two')
      await click('b')
      expect(form().checkValidity()).toBe(true)
      await view.update({ group: { name: 'choices', validationState: 'invalid', errorMessage: 'Server error' } })
      expect(helper()?.textContent).toBe('Server error')
      await view.update({ group: { name: 'choices', readOnly: true, required: true, validate: () => 'Unavailable' } })
      expect(form().checkValidity()).toBe(true)
      expect(values()).toEqual(['a', 'b'])
    })

    it('resets selection and validation to initial defaults without user-change events', async () => {
      const change = vi.fn()
      await setup({ group: { name: 'choices', defaultValue: ['a'], required: true, description: 'Help', onValueChange: change } })
      await click('a')
      expect(form().checkValidity()).toBe(false)
      await view.flush()
      expect(helper()?.textContent).toBe('Select at least one option.')
      await view.update({ group: { name: 'choices', defaultValue: ['b'], required: true, description: 'Help', onValueChange: change } })
      form().reset(); await view.flush()
      expect(values()).toEqual(['a'])
      expect(helper()?.textContent).toBe('Help')
      expect(form().checkValidity()).toBe(true)
      expect(change).toHaveBeenCalledOnce()
    })

    it('honors a cancelled native reset', async () => {
      await setup({ group: { name: 'choices', defaultValue: ['a'] } })
      await click('b')
      form().addEventListener('reset', event => event.preventDefault())
      form().reset(); await view.flush()
      expect(values()).toEqual(['a', 'b'])
    })

    it('handles dynamic children and names without replacing the focused checkbox', async () => {
      await setup({ group: { name: 'choices', defaultValue: ['a', 'd'] } })
      const a = input('a'); a.focus()
      await view.update({ group: { name: 'updated' }, items: [{ value: 'a' }, { value: 'd' }] })
      expect(input('a')).toBe(a)
      expect(document.activeElement).toBe(a)
      expect(values()).toEqual([])
      expect(values('updated')).toEqual(['a', 'd'])
      await view.update({ items: [{ value: 'a' }] })
      expect(values('updated')).toEqual(['a'])
      await view.update({ items: [{ value: 'a' }, { value: 'd' }] })
      expect(input('d').checked).toBe(true)
    })

    it('inherits appearance and preserves explicit child overrides, including false', async () => {
      await setup({ group: { color: 'success', size: 'lg', radius: 'full', lineThrough: true, disableAnimation: true },
        items: [{ value: 'a' }, { value: 'b', color: 'danger', size: 'sm', radius: 'none', lineThrough: false, disableAnimation: false }] })
      const a = input('a').closest('label')!, b = input('b').closest('label')!
      expect(a.dataset).toMatchObject({ color: 'success', size: 'lg', radius: 'full' })
      expect(a.hasAttribute('data-line-through')).toBe(true)
      expect(a.hasAttribute('data-disable-animation')).toBe(true)
      expect(b.dataset).toMatchObject({ color: 'danger', size: 'sm', radius: 'none' })
      expect(b.hasAttribute('data-line-through')).toBe(false)
      expect(b.hasAttribute('data-disable-animation')).toBe(false)
      await view.update({ group: { color: 'primary', orientation: 'horizontal' } })
      expect(a.dataset.color).toBe('primary')
      expect(b.dataset.color).toBe('danger')
      expect(group().dataset.orientation).toBe('horizontal')
    })

    it('isolates nested groups and gives helper associations unique IDs', async () => {
      const change = vi.fn()
      await setup({ nested: true, group: { name: 'choices', description: 'Outer help', onValueChange: change } })
      const inner = group().querySelector('fieldset')!
      const child = inner.querySelector<HTMLInputElement>('input')!
      child.click(); await view.flush()
      expect(values('inner')).toEqual(['a'])
      expect(values()).toEqual([])
      expect(change).not.toHaveBeenCalled()
      expect(inner.getAttribute('aria-describedby')).not.toBe(group().getAttribute('aria-describedby'))
    })

    it('preserves a supplied group name and description alongside the helper', async () => {
      await setup({ group: { 'aria-label': 'Choices', 'aria-describedby': 'external', description: 'Details' } })
      expect(group().getAttribute('aria-label')).toBe('Choices')
      expect(group().getAttribute('aria-describedby')?.split(' ')).toEqual(['external', helper()?.id])
      expect(group().querySelector('legend')).toBeNull()
    })
  })
}
