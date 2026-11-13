import { describe, expect, it } from 'vitest'
import { describeTooltipTrigger, mergeAriaIds, syncAriaAttributes } from '../a11y.js'

describe('accessible names and descriptions', () => {
  it('merges optional ID references without duplicating existing help', () => {
    expect(mergeAriaIds('hint error', undefined, ' error extra ', '')).toBe('hint error extra')
    expect(mergeAriaIds(null, ' ')).toBeUndefined()
  })
  it('updates and removes author overrides without losing component-owned help', () => {
    const host = document.createElement('div'), input = document.createElement('input')
    input.setAttribute('aria-label', 'Default')
    input.setAttribute('aria-describedby', 'help')
    host.setAttribute('aria-label', 'Email')
    host.setAttribute('aria-describedby', 'external help')
    syncAriaAttributes(host, input)
    expect(input.getAttribute('aria-label')).toBe('Email')
    expect(input.getAttribute('aria-describedby')).toBe('help external')
    syncAriaAttributes(host, input)
    host.removeAttribute('aria-label'); host.removeAttribute('aria-describedby')
    syncAriaAttributes(host, input)
    expect(input.getAttribute('aria-label')).toBe('Default')
    expect(input.getAttribute('aria-describedby')).toBe('help')
  })
  it('keeps newly rendered errors instead of stale help during an author update', () => {
    const host = document.createElement('div'), input = document.createElement('input')
    input.setAttribute('aria-describedby', 'help')
    host.setAttribute('aria-describedby', 'external')
    syncAriaAttributes(host, input)
    input.setAttribute('aria-describedby', 'error')
    syncAriaAttributes(host, input)
    expect(input.getAttribute('aria-describedby')).toBe('error external')
    host.removeAttribute('aria-describedby'); syncAriaAttributes(host, input)
    expect(input.getAttribute('aria-describedby')).toBe('error')
  })
  it('describes focusable tooltip children and cleans up dynamic targets', async () => {
    const root = document.createElement('span')
    root.innerHTML = '<button aria-describedby="help">Save</button>'
    const button = root.firstElementChild!
    const cleanup = describeTooltipTrigger(root, 'tooltip')
    expect(button.getAttribute('aria-describedby')).toBe('help tooltip')
    const input = document.createElement('input'); root.append(input)
    await Promise.resolve()
    expect(input.getAttribute('aria-describedby')).toBe('tooltip')
    button.remove(); await Promise.resolve()
    expect(button.getAttribute('aria-describedby')).toBe('help')
    cleanup()
    expect(root.hasAttribute('aria-describedby')).toBe(false)
    expect(input.hasAttribute('aria-describedby')).toBe(false)
    root.append(document.createElement('button')); await Promise.resolve()
    expect(root.lastElementChild!.hasAttribute('aria-describedby')).toBe(false)
  })
})
