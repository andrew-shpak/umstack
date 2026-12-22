import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../register.js'

beforeEach(() => vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} }))
afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals() })

const controls = [
  ['button', 'button'], ['input', 'input.input'], ['textarea', 'textarea'],
  ['number-input', 'input.number-input'], ['slider', 'input[type="range"]'],
  ['checkbox', 'input[type="checkbox"]'], ['radio', 'input[type="radio"]'],
  ['switch', 'input[role="switch"]'], ['toggle-button', 'button'],
  ['link', 'a'], ['breadcrumbs', 'nav'], ['input-otp', '[role="group"]'],
  ['table', 'table'], ['form', 'form'], ['scroll-shadow', '.scroll-shadow'],
  ['upload', 'input[type="file"]'],
] as const

describe.each(controls)('%s author accessibility attributes', (name, selector) => {
  it('forwards and updates the semantic control without stale names or descriptions', () => {
    const host = document.createElement(`um-${name}`)
    host.setAttribute('aria-label', 'Original name')
    host.setAttribute('aria-labelledby', 'visible-label')
    host.setAttribute('aria-describedby', 'external-help')
    document.body.append(host)
    const control = () => host.querySelector(selector)!
    expect(control()).not.toBeNull()
    expect(control().getAttribute('aria-label')).toBe('Original name')
    expect(control().getAttribute('aria-labelledby')).toBe('visible-label')
    expect(control().getAttribute('aria-describedby')?.split(' ')).toContain('external-help')
    host.setAttribute('aria-label', 'Updated name')
    expect(control().getAttribute('aria-label')).toBe('Updated name')
    host.removeAttribute('aria-label')
    host.removeAttribute('aria-labelledby')
    host.removeAttribute('aria-describedby')
    expect(control().getAttribute('aria-label')).not.toBe('Updated name')
    expect(control().getAttribute('aria-labelledby')).not.toBe('visible-label')
    expect(control().getAttribute('aria-describedby')?.split(' ') ?? []).not.toContain('external-help')
  })
})

it('keeps external descriptions together with changing input error text', () => {
  const host = document.createElement('um-input')
  host.setAttribute('description', 'Use your work address')
  host.setAttribute('aria-describedby', 'external-help')
  document.body.append(host)
  host.setAttribute('error-message', 'Enter an email address')
  const input = host.querySelector('input')!
  const ids = input.getAttribute('aria-describedby')!.split(' ')
  expect(ids).toContain('external-help')
  expect(ids.some(id => document.getElementById(id)?.textContent === 'Enter an email address')).toBe(true)
})

it('connects tooltip text to nested focusable controls and removes it when disabled', async () => {
  const host = document.createElement('um-tooltip')
  host.setAttribute('content', 'Save changes')
  host.innerHTML = '<button aria-describedby="help">Save</button>'
  document.body.append(host)
  const button = host.querySelector('button')!
  const tooltip = host.querySelector('[role="tooltip"]')!
  expect(button.getAttribute('aria-describedby')).toBe(`help ${tooltip.id}`)
  host.setAttribute('is-disabled', '')
  expect(button.getAttribute('aria-describedby')).toBe('help')
  host.removeAttribute('is-disabled')
  expect(button.getAttribute('aria-describedby')).toBe(`help ${tooltip.id}`)
  host.remove()
  expect(button.getAttribute('aria-describedby')).toBe('help')
})

it('hides decorative close, clear, stepper, and toggle icons from assistive technology', () => {
  const alert = document.createElement('um-alert')
  alert.setAttribute('dismissible', '')
  const chip = document.createElement('um-chip')
  chip.setAttribute('closeable', '')
  chip.textContent = 'Tag'
  const numberInput = document.createElement('um-number-input')
  numberInput.setAttribute('label', 'Quantity')
  const toggle = document.createElement('um-navbar-menu-toggle')
  document.body.append(alert, chip, numberInput, toggle)

  expect(alert.querySelector('.alert-close svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(chip.querySelector('.chip-close svg')?.getAttribute('aria-hidden')).toBe('true')
  for (const svg of numberInput.querySelectorAll('.number-input-stepper svg')) {
    expect(svg.getAttribute('aria-hidden')).toBe('true')
  }
  expect(toggle.querySelector('.navbar-toggle-icon')?.getAttribute('aria-hidden')).toBe('true')
})

it('keeps author ARIA attributes on um-textarea across label-placement and dynamic label changes', () => {
  const host = document.createElement('um-textarea')
  host.setAttribute('aria-label', 'Notes')
  host.setAttribute('aria-describedby', 'external-help')
  document.body.append(host)

  host.setAttribute('label-placement', 'inside')
  const textarea = host.querySelector('textarea')!
  expect(textarea.getAttribute('aria-label')).toBe('Notes')
  expect(textarea.getAttribute('aria-describedby')?.split(' ')).toContain('external-help')

  host.setAttribute('label', 'Course notes')
  const label = host.querySelector('label')
  expect(label?.textContent).toBe('Course notes')
  expect(label?.htmlFor).toBe(host.querySelector('textarea')!.id)

  host.removeAttribute('label')
  expect(host.querySelector('label')).toBeNull()
})

it('preserves author aria-describedby on um-checkbox when its parent checkbox-group updates', () => {
  const group = document.createElement('um-checkbox-group')
  group.setAttribute('label', 'Topics')
  group.setAttribute('description', 'Choose at least one')
  const checkbox = document.createElement('um-checkbox')
  checkbox.setAttribute('value', 'math')
  checkbox.setAttribute('aria-describedby', 'custom-hint')
  checkbox.textContent = 'Math'
  group.append(checkbox)
  document.body.append(group)

  const input = checkbox.querySelector<HTMLInputElement>('input[type="checkbox"]')!
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('custom-hint')

  group.setAttribute('error-message', 'Pick one')
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('custom-hint')

  group.removeAttribute('error-message')
  group.removeAttribute('description')
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('custom-hint')
})

it('preserves author aria-describedby on um-upload when file validation updates the control', () => {
  const host = document.createElement('um-upload')
  host.setAttribute('label', 'Syllabus')
  host.setAttribute('accept', '.pdf')
  host.setAttribute('aria-describedby', 'upload-policy')
  document.body.append(host)

  const input = host.querySelector<HTMLInputElement>('input[type="file"]')!
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('upload-policy')

  const rejected = new File(['hello'], 'notes.txt', { type: 'text/plain' })
  Object.defineProperty(input, 'files', { configurable: true, value: [rejected] })
  input.dispatchEvent(new Event('change', { bubbles: true }))
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('upload-policy')
})

it('hides closed um-navbar-menu with native hidden and reveals it when opened', () => {
  const host = document.createElement('div')
  host.innerHTML = `<um-navbar>
    <um-navbar-menu-toggle></um-navbar-menu-toggle>
    <um-navbar-menu><a href="#home">Home</a></um-navbar-menu>
  </um-navbar>`
  document.body.append(host)

  const toggle = host.querySelector<HTMLButtonElement>('.navbar-toggle')!
  const menu = host.querySelector<HTMLElement>('.navbar-menu')!
  expect(menu.hidden).toBe(true)
  toggle.click()
  expect(menu.hidden).toBe(false)
  toggle.click()
  expect(menu.hidden).toBe(true)
})

it('disables breadcrumb links semantically when the item or breadcrumbs host is disabled', () => {
  const nav = document.createElement('um-breadcrumbs')
  const item = document.createElement('um-breadcrumb-item')
  item.setAttribute('href', '/courses')
  item.setAttribute('disabled', '')
  item.textContent = 'Courses'
  nav.append(item)
  document.body.append(nav)

  let link = item.querySelector<HTMLAnchorElement>('.breadcrumb-link')!
  expect(link.hasAttribute('href')).toBe(false)
  expect(link.getAttribute('aria-disabled')).toBe('true')
  expect(link.tabIndex).toBe(-1)

  item.removeAttribute('disabled')
  link = item.querySelector<HTMLAnchorElement>('.breadcrumb-link')!
  expect(link.getAttribute('href')).toBe('/courses')
  expect(link.hasAttribute('aria-disabled')).toBe(false)

  nav.setAttribute('disabled', '')
  link = item.querySelector<HTMLAnchorElement>('.breadcrumb-link')!
  expect(link.hasAttribute('href')).toBe(false)
  expect(link.getAttribute('aria-disabled')).toBe('true')
  expect(link.tabIndex).toBe(-1)
})
