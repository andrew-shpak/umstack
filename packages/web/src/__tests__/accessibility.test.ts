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
