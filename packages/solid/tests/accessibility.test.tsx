import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { expect, it, vi } from 'vitest'
import { Textarea } from '../src/textarea.js'
import { NumberInput } from '../src/number-input.js'
import { Slider } from '../src/slider.js'
import { Select } from '../src/select.js'
import { DatePicker } from '../src/date-picker.js'
import { ToastRegion, Toast } from '../src/toast.js'
import { Menu, MenuItem, MenuSection } from '../src/menu.js'
import { Listbox, ListboxItem, ListboxSection } from '../src/listbox.js'
import { Navbar, NavbarMenu, NavbarMenuToggle } from '../src/navbar.js'
import { Alert } from '../src/alert.js'
import { Chip } from '../src/chip.js'
import { Snippet } from '../src/snippet.js'

it.each([Textarea, NumberInput, Slider, Select, DatePicker])('associates native controls with visible labels and external descriptions', Component => {
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => <Component label="Quantity" aria-describedby="external-help" />, container)
  try {
    const control = container.querySelector('input:not([type="hidden"]), textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
  } finally { dispose(); container.remove() }
})

it('describes the focusable tooltip trigger', async () => {
  const { Tooltip } = await import('../src/tooltip.js')
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => <Tooltip content="Extra help"><button aria-describedby="help">Save</button></Tooltip>, container)
  try {
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { dispose(); container.remove() }
})

it('uses type="button" on Toast close controls, names ToastRegion, and hides decorative icons', () => {
  const container = document.createElement('div'); document.body.append(container)
  const submit = vi.fn((event: Event) => event.preventDefault())
  const close = vi.fn()
  const dispose = render(() => (
    <form onSubmit={submit}>
      <ToastRegion>
        <Toast title="Saved" icon="!" closeable duration={3000} onClose={close}>Done</Toast>
      </ToastRegion>
    </form>
  ), container)
  try {
    flush()
    const region = container.querySelector('.toast-region')!
    expect(region.getAttribute('role')).toBe('region')
    expect(region.getAttribute('aria-label')).toBe('Notifications')
    const button = container.querySelector<HTMLButtonElement>('.toast-close')!
    expect(button.type).toBe('button')
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.toast-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.toast-progress')?.getAttribute('aria-hidden')).toBe('true')
    button.click()
    expect(close).toHaveBeenCalledOnce()
    expect(submit).not.toHaveBeenCalled()
  } finally { dispose(); container.remove() }
})

it('exposes disabled state, blocks clicks on disabled items, and names section groups in Menu and Listbox', () => {
  const container = document.createElement('div'); document.body.append(container)
  const menuClick = vi.fn()
  const listboxClick = vi.fn()
  const dispose = render(() => (
    <>
      <Menu aria-label="Actions">
        <MenuSection title="Danger zone">
          <MenuItem disabled icon="x" onClick={menuClick}>Delete</MenuItem>
        </MenuSection>
      </Menu>
      <Listbox aria-label="Cities">
        <ListboxSection title="Ukraine">
          <ListboxItem disabled onClick={listboxClick}>Odesa</ListboxItem>
          <ListboxItem>Kyiv</ListboxItem>
        </ListboxSection>
      </Listbox>
    </>
  ), container)
  try {
    flush()
    const menuSection = container.querySelector('.menu-section')!
    expect(menuSection.getAttribute('aria-label')).toBe('Danger zone')
    const menuItem = container.querySelector<HTMLElement>('.menu-item')!
    expect(menuItem.getAttribute('aria-disabled')).toBe('true')
    expect(menuItem.querySelector('.menu-item-icon')?.getAttribute('aria-hidden')).toBe('true')
    menuItem.click()
    expect(menuClick).not.toHaveBeenCalled()

    const listboxSection = container.querySelector('.listbox-section')!
    expect(listboxSection.getAttribute('aria-label')).toBe('Ukraine')
    const [disabledOption, enabledOption] = container.querySelectorAll<HTMLElement>('.listbox-item')
    expect(disabledOption!.getAttribute('aria-disabled')).toBe('true')
    expect(enabledOption!.getAttribute('aria-selected')).toBe('false')
    disabledOption!.click()
    expect(listboxClick).not.toHaveBeenCalled()
  } finally { dispose(); container.remove() }
})

it('exposes closed NavbarMenuToggle aria-expanded="false", hides closed NavbarMenu, and hides decorative icons', () => {
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => (
    <>
      <Navbar>
        <NavbarMenuToggle isOpen={false} />
        <NavbarMenu isOpen={false}>
          <a href="/home">Home</a>
        </NavbarMenu>
      </Navbar>
      <Alert icon="!" dismissible>Notice</Alert>
      <Chip variant="dot" onClose={() => {}}>Tag</Chip>
      <Snippet>pnpm test</Snippet>
      <Textarea label="Notes" clearable />
      <DatePicker label="Start" clearable />
    </>
  ), container)
  try {
    flush()
    const toggle = container.querySelector<HTMLButtonElement>('.navbar-toggle')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.querySelector('.navbar-toggle-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector<HTMLElement>('.navbar-menu')!.hidden).toBe(true)

    expect(container.querySelector('.alert-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.alert-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.chip-dot')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.chip-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-symbol')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-copy-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-check-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.clear-button svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.date-picker-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.date-picker-selector-button svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.date-picker-selector-button')?.getAttribute('aria-expanded')).toBe('false')
  } finally { dispose(); container.remove() }
})
