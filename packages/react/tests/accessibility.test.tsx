import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { NumberInput } from '../src/number-input.js'
import { Textarea } from '../src/textarea.js'
import { Slider } from '../src/slider.js'
import { Select } from '../src/select.js'
import { Button } from '../src/button.js'
import { Toast } from '../src/toast.js'
import { Autocomplete } from '../src/autocomplete.js'
import { DatePicker } from '../src/date-picker.js'
import { Listbox, ListboxItem, ListboxSection } from '../src/listbox.js'
import { Menu, MenuItem, MenuSection } from '../src/menu.js'
import { NavbarMenuToggle } from '../src/navbar.js'
import { Alert } from '../src/alert.js'
import { Chip } from '../src/chip.js'
import { Snippet } from '../src/snippet.js'
import { Table, TableHeader, TableColumn } from '../src/table.js'
import { UmButton } from '../../web/src/elements/um-button.js'

customElements.define('um-button', UmButton)
beforeEach(() => { (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => document.body.replaceChildren())

it.each([NumberInput, Textarea, Slider, Select])('labels the native field and keeps author descriptions', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Component label="Quantity" aria-describedby="external-help" />))
    const input = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')!.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(input.getAttribute('aria-describedby')).toContain('external-help')
  } finally { await act(() => root.unmount()) }
})

it('forwards an icon-only button name through the custom-element boundary', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Button iconOnly aria-label="Save document">✓</Button>))
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Save document')
    await act(() => root.render(<Button iconOnly aria-label="Save again">✓</Button>))
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Save again')
  } finally { await act(() => root.unmount()) }
})

it('describes the tooltip trigger and cleans it up when disabled', async () => {
  const { Tooltip } = await import('../src/tooltip.js')
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Tooltip content="Extra help"><button aria-describedby="help">Save</button></Tooltip>))
    const button = container.querySelector('button')!
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(button.getAttribute('aria-describedby')).toBe(`help ${id}`)
    await act(() => root.render(<Tooltip content="Extra help" isDisabled><button aria-describedby="help">Save</button></Tooltip>))
    expect(button.getAttribute('aria-describedby')).toBe('help')
  } finally { await act(() => root.unmount()) }
})

it('Toast close button uses type="button" and hides decorative icon markup', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  const onSubmit = vi.fn((event: Event) => event.preventDefault())
  try {
    await act(() => root.render(
      <form onSubmit={e => onSubmit(e.nativeEvent)}>
        <Toast closeable icon={<span>!</span>}>Saved</Toast>
      </form>,
    ))
    const close = container.querySelector<HTMLButtonElement>('.toast-close')!
    expect(close.type).toBe('button')
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.toast-icon')?.getAttribute('aria-hidden')).toBe('true')
    await act(() => { close.click() })
    expect(onSubmit).not.toHaveBeenCalled()
  } finally { await act(() => root.unmount()) }
})

it('Autocomplete associates label, descriptions, disabled option state, and hides clear SVG', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(
      <Autocomplete
        label="City"
        description="Choose a city"
        errorMessage="Required"
        aria-describedby="ext-city"
        clearable
        items={[
          { value: 'kyiv', label: 'Kyiv' },
          { value: 'odesa', label: 'Odesa', disabled: true },
        ]}
      />,
    ))
    const input = container.querySelector<HTMLInputElement>('input[role="combobox"]')!
    const label = container.querySelector<HTMLLabelElement>('label.autocomplete-label')!
    expect(input.id).not.toBe('')
    expect(label.htmlFor).toBe(input.id)
    const described = input.getAttribute('aria-describedby')?.split(' ') ?? []
    expect(described).toContain('ext-city')
    expect(described.map(id => document.getElementById(id)?.textContent)).toContain('Required')
    const disabledOption = container.querySelector('[data-value="odesa"]')!
    expect(disabledOption.getAttribute('aria-disabled')).toBe('true')
    expect(container.querySelector('.autocomplete-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
  } finally { await act(() => root.unmount()) }
})

it('DatePicker associates label, description, dialog name, and hides decorative icons', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(
      <DatePicker
        label="Start date"
        description="YYYY-MM-DD"
        aria-describedby="ext-date"
        clearable
      />,
    ))
    const input = container.querySelector<HTMLInputElement>('input.date-picker-input')!
    const label = container.querySelector<HTMLLabelElement>('label.date-picker-label')!
    expect(input.id).not.toBe('')
    expect(label.htmlFor).toBe(input.id)
    const described = input.getAttribute('aria-describedby')?.split(' ') ?? []
    expect(described).toContain('ext-date')
    expect(described.map(id => document.getElementById(id)?.textContent)).toContain('YYYY-MM-DD')
    expect(container.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Start date calendar')
    expect(container.querySelector('.date-picker-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.date-picker-selector-button svg')?.getAttribute('aria-hidden')).toBe('true')
  } finally { await act(() => root.unmount()) }
})

it('Listbox and Menu guard disabled items with aria-disabled and label section groups', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  const onOptionClick = vi.fn()
  const onMenuClick = vi.fn()
  try {
    await act(() => root.render(
      <div>
        <Listbox aria-label="Cities">
          <ListboxSection title="Ukraine">
            <ListboxItem disabled onClick={onOptionClick}>Odesa</ListboxItem>
          </ListboxSection>
        </Listbox>
        <Menu aria-label="Actions">
          <MenuSection title="Danger">
            <MenuItem disabled icon={<span>×</span>} onClick={onMenuClick}>Delete</MenuItem>
          </MenuSection>
        </Menu>
      </div>,
    ))
    const option = container.querySelector<HTMLElement>('[role="option"]')!
    expect(option.getAttribute('aria-disabled')).toBe('true')
    await act(() => { option.click() })
    expect(onOptionClick).not.toHaveBeenCalled()
    const listboxGroup = container.querySelector('.listbox-section[role="group"]')!
    const listboxTitleId = listboxGroup.getAttribute('aria-labelledby')
    expect(listboxTitleId).toBeTruthy()
    expect(document.getElementById(listboxTitleId!)?.textContent).toBe('Ukraine')

    const menuItem = container.querySelector<HTMLElement>('[role="menuitem"]')!
    expect(menuItem.getAttribute('aria-disabled')).toBe('true')
    expect(menuItem.querySelector('.menu-item-icon')?.getAttribute('aria-hidden')).toBe('true')
    await act(() => { menuItem.click() })
    expect(onMenuClick).not.toHaveBeenCalled()
    const menuGroup = container.querySelector('.menu-section[role="group"]')!
    const menuTitleId = menuGroup.getAttribute('aria-labelledby')
    expect(menuTitleId).toBeTruthy()
    expect(document.getElementById(menuTitleId!)?.textContent).toBe('Danger')
  } finally { await act(() => root.unmount()) }
})

it('NavbarMenuToggle exposes aria-expanded state and hides decorative icon', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<NavbarMenuToggle isOpen={false} />))
    const toggle = container.querySelector<HTMLButtonElement>('.navbar-toggle')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.querySelector('.navbar-toggle-icon')?.getAttribute('aria-hidden')).toBe('true')
    await act(() => root.render(<NavbarMenuToggle isOpen />))
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
  } finally { await act(() => root.unmount()) }
})

it('Alert, Chip, Textarea, Snippet hide decorative icons and TableColumn exposes aria-sort', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(
      <div>
        <Alert dismissible icon={<span>i</span>}>Info</Alert>
        <Chip variant="dot" onClose={() => {}}>Tag</Chip>
        <Textarea label="Notes" clearable />
        <Snippet>pnpm test</Snippet>
        <Table aria-label="Courses">
          <TableHeader>
            <tr>
              <TableColumn sortable sortDirection="asc">Title</TableColumn>
              <TableColumn sortable sortDirection="desc">Credits</TableColumn>
            </tr>
          </TableHeader>
        </Table>
      </div>,
    ))
    expect(container.querySelector('.alert-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.alert-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.chip-dot')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.chip-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.clear-button svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-symbol')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-copy-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.snippet-check-icon')?.getAttribute('aria-hidden')).toBe('true')
    const headers = container.querySelectorAll('th')
    expect(headers[0]?.getAttribute('aria-sort')).toBe('ascending')
    expect(headers[1]?.getAttribute('aria-sort')).toBe('descending')
  } finally { await act(() => root.unmount()) }
})
