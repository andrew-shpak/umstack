import { mount, unmount, tick } from 'svelte'
import { expect, it } from 'vitest'
import Autocomplete from '../src/Autocomplete.svelte'
import DatePicker from '../src/date-picker.svelte'
import Input from '../src/Input.svelte'
import Textarea from '../src/Textarea.svelte'
import NumberInput from '../src/NumberInput.svelte'
import Slider from '../src/Slider.svelte'
import Select from '../src/Select.svelte'
import AccessibilityComponentsHarness from './AccessibilityComponentsHarness.svelte'

it.each([Input, Textarea, NumberInput, Slider, Select])('preserves visible labels and merges native field descriptions', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Component as any, { target: container, props: { label: 'Quantity', description: 'Required for checkout', 'aria-describedby': 'external-help' } })
  try {
    await tick()
    const control = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
    if (Component !== Slider) {
      const ids = control.getAttribute('aria-describedby')!.split(' ')
      expect(ids.some(id => document.getElementById(id)?.textContent?.includes('Required for checkout'))).toBe(true)
    }
  } finally { await unmount(app); container.remove() }
})

it('describes the focusable tooltip child', async () => {
  const { default: Harness } = await import('./AccessibilityTooltipHarness.svelte')
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Harness, { target: container })
  try {
    await tick()
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { await unmount(app); container.remove() }
})

it('uses type="button", aria-selected, and native hidden on tabs and toast close buttons', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(AccessibilityComponentsHarness, { target: container })
  try {
    await tick()
    const tabs = container.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    expect(tabs[0]!.type).toBe('button')
    expect(tabs[1]!.type).toBe('button')
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true')
    expect(tabs[1]!.getAttribute('aria-selected')).toBe('false')

    const panels = container.querySelectorAll<HTMLElement>('[role="tabpanel"]')
    expect(panels[0]!.hidden).toBe(false)
    expect(panels[1]!.hidden).toBe(true)

    const toastClose = container.querySelector<HTMLButtonElement>('.toast-close')!
    expect(toastClose.type).toBe('button')
  } finally { await unmount(app); container.remove() }
})

it('exposes loading aria-busy on Button and radiogroup ARIA state on RadioGroup', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(AccessibilityComponentsHarness, { target: container })
  try {
    await tick()
    const loadingBtn = container.querySelector<HTMLButtonElement>('button.btn')!
    expect(loadingBtn.getAttribute('aria-busy')).toBe('true')

    const radioGroup = container.querySelector<HTMLElement>('[role="radiogroup"]')!
    expect(radioGroup.getAttribute('aria-orientation')).toBe('horizontal')
    expect(radioGroup.getAttribute('aria-required')).toBe('true')
    expect(radioGroup.getAttribute('aria-disabled')).toBe('true')
  } finally { await unmount(app); container.remove() }
})

it('hides decorative icons and chrome from assistive technology', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(AccessibilityComponentsHarness, { target: container })
  try {
    await tick()
    for (const selector of [
      '.toast-icon',
      '.toast-close svg',
      '.toast-progress',
      '.alert-icon',
      '.alert-close svg',
      '.chip-dot',
      '.chip-close svg',
      '.snippet-symbol',
      '.snippet-copy-icon',
      '.snippet-check-icon',
      '.upload-dropzone-icon',
      '.modal-close-btn svg',
      '.drawer-close svg',
    ]) {
      expect(container.querySelector(selector)?.getAttribute('aria-hidden'), selector).toBe('true')
    }
  } finally { await unmount(app); container.remove() }
})

it('links descriptions, forwards aria attributes, and hides decorative icons in Autocomplete, DatePicker, Input, and Textarea', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const apps = [
    mount(Autocomplete, { target: container, props: { label: 'City', description: 'Pick a city', clearable: true, 'aria-describedby': 'ext-ac' } }),
    mount(DatePicker, { target: container, props: { label: 'Start date', description: 'ISO date', clearable: true, 'aria-describedby': 'ext-dp' } }),
    mount(Input, { target: container, props: { label: 'Title', clearable: true } }),
    mount(Textarea, { target: container, props: { label: 'Notes', clearable: true } }),
  ]
  try {
    await tick()
    const acInput = container.querySelector<HTMLInputElement>('.autocomplete-input')!
    const acDescribed = acInput.getAttribute('aria-describedby') ?? ''
    expect(acDescribed).toContain('ext-ac')
    expect(acDescribed.split(' ').some((id) => document.getElementById(id)?.textContent?.includes('Pick a city'))).toBe(true)
    expect(container.querySelector('.autocomplete-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')

    const dpInput = container.querySelector<HTMLInputElement>('.date-picker-input')!
    const dpDescribed = dpInput.getAttribute('aria-describedby') ?? ''
    expect(dpDescribed).toContain('ext-dp')
    expect(dpDescribed.split(' ').some((id) => document.getElementById(id)?.textContent?.includes('ISO date'))).toBe(true)
    expect(container.querySelector('.date-picker-selector-button')?.getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('.date-picker-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.date-picker-selector-icon')?.getAttribute('aria-hidden')).toBe('true')

    expect(container.querySelector('.input-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.clear-button svg')?.getAttribute('aria-hidden')).toBe('true')
  } finally {
    for (const app of apps) await unmount(app)
    container.remove()
  }
})
