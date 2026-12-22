import { createApp, h, nextTick } from 'vue'
import { expect, it, vi } from 'vitest'
import Input from '../src/Input.vue'
import Textarea from '../src/Textarea.vue'
import NumberInput from '../src/NumberInput.vue'
import Slider from '../src/Slider.vue'
import Select from '../src/Select.vue'
import Autocomplete from '../src/Autocomplete.vue'
import DatePicker from '../src/date-picker.vue'
import Tab from '../src/Tab.vue'
import Toast from '../src/Toast.vue'
import Button from '../src/Button.vue'
import NavbarMenuToggle from '../src/NavbarMenuToggle.vue'
import Alert from '../src/Alert.vue'
import Chip from '../src/Chip.vue'
import Snippet from '../src/Snippet.vue'
import Upload from '../src/Upload.vue'

it.each([Input, Textarea, NumberInput, Slider, Select, Autocomplete, DatePicker])('associates a visible label and author description with its native control', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Component as any, { label: 'Quantity', description: 'Required for checkout', 'aria-describedby': 'external-help' }) })
  try {
    app.mount(container); await nextTick()
    const control = container.querySelector('input:not([type="hidden"]), textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
    if (Component !== Slider) {
      const ids = control.getAttribute('aria-describedby')!.split(' ')
      expect(ids.some(id => document.getElementById(id)?.textContent?.includes('Required for checkout'))).toBe(true)
    }
  } finally { app.unmount(); container.remove() }
})

it('describes the focusable tooltip trigger', async () => {
  const { default: Tooltip } = await import('../src/Tooltip.vue')
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Tooltip, { content: 'Extra help' }, { default: () => h('button', { 'aria-describedby': 'help' }, 'Save') }) })
  try {
    app.mount(container); await nextTick()
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { app.unmount(); container.remove() }
})

it('uses type="button" on Tab and Toast dismiss buttons so clicking them does not submit a form', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const onSubmit = vi.fn((event: Event) => event.preventDefault())
  const onClose = vi.fn()
  const app = createApp({
    render: () => h('form', { onSubmit }, [
      h(Tab, { tabId: 'overview', selected: false }, { default: () => 'Overview' }),
      h(Toast, { closeable: true, duration: 5000, onClose }, { default: () => 'Saved' }),
    ]),
  })
  try {
    app.mount(container); await nextTick()
    const tab = container.querySelector<HTMLButtonElement>('[role="tab"]')!
    const dismiss = container.querySelector<HTMLButtonElement>('.toast-close')!
    expect(tab.getAttribute('type')).toBe('button')
    expect(tab.getAttribute('aria-selected')).toBe('false')
    expect(dismiss.getAttribute('type')).toBe('button')
    tab.click()
    dismiss.click()
    await nextTick()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledOnce()
  } finally { app.unmount(); container.remove() }
})

it('exposes aria-busy on loading Button and explicit aria-expanded on NavbarMenuToggle', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({
    render: () => h('div', [
      h(Button, { loading: true }, { default: () => 'Saving' }),
      h(NavbarMenuToggle, { isOpen: false }),
    ]),
  })
  try {
    app.mount(container); await nextTick()
    const button = container.querySelector<HTMLButtonElement>('button.btn')!
    const toggle = container.querySelector<HTMLButtonElement>('button.navbar-toggle')!
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.querySelector('.navbar-toggle-icon')?.getAttribute('aria-hidden')).toBe('true')
  } finally { app.unmount(); container.remove() }
})

it('hides decorative icons from assistive technology', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({
    render: () => h('div', [
      h(Alert, { dismissible: true, title: 'Heads up' }, { icon: () => '!', default: () => 'Check status' }),
      h(Chip, { closeable: true }, { default: () => 'Tag' }),
      h(Input, { label: 'Name', clearable: true }),
      h(Textarea, { label: 'Bio', clearable: true }),
      h(Snippet, {}, { default: () => 'pnpm test' }),
      h(Upload, { label: 'Resume' }),
      h(Toast, { closeable: true, duration: 3000 }, { icon: () => 'i', default: () => 'Updated' }),
      h(Autocomplete, { label: 'City', clearable: true, items: [] }),
      h(DatePicker, { label: 'Date', clearable: true }),
    ]),
  })
  try {
    app.mount(container); await nextTick()
    const svgs = [...container.querySelectorAll('svg')]
    expect(svgs.length).toBeGreaterThanOrEqual(10)
    const exposed = svgs.filter(svg => !svg.closest('[aria-hidden="true"]'))
    expect(exposed).toEqual([])
    expect(container.querySelector('.alert-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.toast-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.toast-progress')?.getAttribute('aria-hidden')).toBe('true')
  } finally { app.unmount(); container.remove() }
})
