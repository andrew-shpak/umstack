import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmTooltip } from '../elements/um-tooltip.js'

beforeAll(() => {
  if (!customElements.get('um-tooltip')) {
    customElements.define('um-tooltip', UmTooltip)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmTooltip', () => {
  it('renders trigger and tooltip elements', () => {
    const el = document.createElement('um-tooltip') as UmTooltip
    el.setAttribute('content', 'Hello')
    el.textContent = 'Hover me'
    document.body.appendChild(el)

    const trigger = el.querySelector('.tooltip-trigger') as HTMLElement
    expect(trigger).toBeTruthy()

    const tooltip = el.querySelector('.tooltip') as HTMLElement
    expect(tooltip).toBeTruthy()
    expect(tooltip.getAttribute('role')).toBe('tooltip')
    expect(tooltip.getAttribute('popover')).toBe('manual')

    el.remove()
  })

  it('defaults placement to top', () => {
    const el = document.createElement('um-tooltip') as UmTooltip
    el.setAttribute('content', 'Test')
    document.body.appendChild(el)

    const tooltip = el.querySelector('.tooltip') as HTMLElement
    expect(tooltip.dataset.placement).toBe('top')
    expect(tooltip.dataset.side).toBe('top')

    el.remove()
  })

  it('sets placement and side', () => {
    const el = document.createElement('um-tooltip') as UmTooltip
    el.setAttribute('content', 'Test')
    el.setAttribute('placement', 'bottom-start')
    document.body.appendChild(el)

    const tooltip = el.querySelector('.tooltip') as HTMLElement
    expect(tooltip.dataset.placement).toBe('bottom-start')
    expect(tooltip.dataset.side).toBe('bottom')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-tooltip') as UmTooltip
    el.setAttribute('content', 'Test')
    el.setAttribute('is-disabled', '')
    document.body.appendChild(el)

    const trigger = el.querySelector('.tooltip-trigger') as HTMLElement
    expect(trigger.dataset.disabled).toBe('')

    const tooltip = el.querySelector('.tooltip') as HTMLElement
    expect(tooltip.getAttribute('aria-hidden')).toBe('true')

    el.remove()
  })
})
