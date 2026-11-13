import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection, reflectComponentType } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmSwitch } from '../dist/switch.js'

const cleanups: Array<() => void> = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
})

async function mount(inputs: Record<string, unknown> = {}) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const form = document.createElement('form')
  const host = document.createElement('div')
  form.append(host)
  document.body.append(form)
  const ref = createComponent(UmSwitch, {
    environmentInjector: app.injector,
    hostElement: host,
    projectableNodes: [[document.createTextNode('Notifications')]],
  })
  for (const [name, value] of Object.entries({ name: 'notifications', ...inputs })) ref.setInput(name, value)
  app.attachView(ref.hostView)
  const values: boolean[] = []
  const submitted: FormDataEntryValue[][] = []
  ref.instance.checked.subscribe(value => {
    values.push(value)
    submitted.push(new FormData(form).getAll('notifications'))
  })
  const flush = async () => {
    app.tick()
    await Promise.resolve()
    app.tick()
  }
  await flush()
  const input = form.querySelector<HTMLInputElement>('input[type="checkbox"]')!
  const destroy = () => { ref.destroy(); app.destroy() }
  cleanups.push(destroy)
  return { app, form, ref, input, values, submitted, flush, destroy }
}

describe('Angular Switch compiled runtime', () => {
  it('exposes a single generated checkedChange and synchronizes before notifying', async () => {
    expect(reflectComponentType(UmSwitch)?.outputs.filter(output => output.templateName === 'checkedChange')).toHaveLength(1)
    const view = await mount()
    view.input.click()
    await view.flush()
    expect(view.values).toEqual([true])
    expect(view.submitted).toEqual([['on']])
    expect(view.ref.instance.checked()).toBe(true)
    view.input.click()
    await view.flush()
    expect(view.values).toEqual([true, false])
    expect(view.submitted).toEqual([['on'], []])
  })

  it('captures defaultChecked once and resets both the native input and the model', async () => {
    const view = await mount({ defaultChecked: true, value: 'enabled' })
    expect(view.input.checked).toBe(true)
    expect(view.ref.instance.checked()).toBe(true)
    expect(view.values).toEqual([true])
    expect(view.submitted).toEqual([['enabled']])
    view.ref.setInput('defaultChecked', false)
    await view.flush()
    view.input.click()
    await view.flush()
    view.form.reset()
    await view.flush()
    expect(view.input.checked).toBe(true)
    expect(view.ref.instance.checked()).toBe(true)
    expect(view.values).toEqual([true, false, true])
    expect(view.submitted).toEqual([['enabled'], [], ['enabled']])
    view.form.reset()
    await view.flush()
    expect(view.values).toEqual([true, false, true])
  })

  it('gives explicit checked precedence and accepts subsequent owner updates', async () => {
    const view = await mount({ checked: false, defaultChecked: true })
    expect(view.input.checked).toBe(false)
    expect(view.values).toEqual([])
    view.ref.setInput('checked', true)
    await view.flush()
    expect(view.input.checked).toBe(true)
    expect(view.values).toEqual([])
    view.form.reset()
    await view.flush()
    expect(view.input.checked).toBe(false)
    expect(view.ref.instance.checked()).toBe(false)
    expect(view.values).toEqual([false])
  })

  it('leaves readonly switches focusable and successful without hidden duplicate values', async () => {
    const view = await mount({ checked: true, readOnly: true, value: 'yes', ariaDescribedby: 'hint' })
    expect(view.input.disabled).toBe(false)
    expect(view.input.getAttribute('aria-readonly')).toBe('true')
    expect(view.input.getAttribute('aria-describedby')).toBe('hint')
    expect(view.form.querySelectorAll('input')).toHaveLength(1)
    view.input.focus()
    expect(document.activeElement).toBe(view.input)
    view.input.click()
    await view.flush()
    expect(view.input.checked).toBe(true)
    expect(new FormData(view.form).getAll('notifications')).toEqual(['yes'])
    expect(view.values).toEqual([])
  })

  it('excludes disabled readonly switches from submission and blocks synthetic changes', async () => {
    const view = await mount({ checked: true, readOnly: true, disabled: true })
    expect(view.input.disabled).toBe(true)
    expect(new FormData(view.form).getAll('notifications')).toEqual([])
    view.input.checked = false
    view.input.dispatchEvent(new Event('change', { bubbles: true }))
    await view.flush()
    expect(view.input.checked).toBe(true)
    expect(view.values).toEqual([])
  })

  it('removes required validity for readonly switches and restores it when editable', async () => {
    const view = await mount({ required: true, readOnly: true })
    expect(view.form.checkValidity()).toBe(true)
    view.ref.setInput('readOnly', false)
    await view.flush()
    expect(view.form.checkValidity()).toBe(false)
    view.input.click()
    await view.flush()
    expect(view.form.checkValidity()).toBe(true)
  })

  it('respects canceled resets', async () => {
    const view = await mount({ defaultChecked: true })
    view.input.click()
    await view.flush()
    view.form.addEventListener('reset', event => event.preventDefault(), { once: true })
    view.form.reset()
    await view.flush()
    expect(view.input.checked).toBe(false)
    expect(view.ref.instance.checked()).toBe(false)
    expect(view.values).toEqual([true, false])
  })

  it('removes the reset listener on destroy and ignores a pending reset', async () => {
    const view = await mount()
    const remove = vi.spyOn(view.form, 'removeEventListener')
    view.input.click()
    await view.flush()
    view.form.reset()
    view.destroy()
    cleanups.pop()
    await Promise.resolve()
    expect(remove).toHaveBeenCalledWith('reset', expect.any(Function))
    expect(view.values).toEqual([true])
  })
})
