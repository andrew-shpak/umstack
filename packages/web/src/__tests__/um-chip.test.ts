import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmChip } from '../elements/um-chip.js'

beforeAll(() => {
  if (!customElements.get('um-chip')) {
    customElements.define('um-chip', UmChip)
  }
})

describe('UmChip', () => {
  it('renders chip element', () => {
    const el = document.createElement('um-chip') as UmChip
    el.textContent = 'Tag'
    document.body.appendChild(el)

    const chip = el.querySelector('.chip')
    expect(chip).toBeTruthy()

    const content = el.querySelector('.chip-content')
    expect(content).toBeTruthy()
    expect(content!.textContent).toBe('Tag')

    el.remove()
  })

  it('sets variant, color, size, radius', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'md')
    document.body.appendChild(el)

    const chip = el.querySelector('.chip') as HTMLElement
    expect(chip.dataset.variant).toBe('bordered')
    expect(chip.dataset.color).toBe('primary')
    expect(chip.dataset.size).toBe('lg')
    expect(chip.dataset.radius).toBe('md')

    el.remove()
  })

  it('shows close button when closeable', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('closeable', '')
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.chip-close')
    expect(closeBtn).toBeTruthy()

    el.remove()
  })

  it('disables the close button while the chip is disabled', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('closeable', '')
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const closeBtn = el.querySelector<HTMLButtonElement>('.chip-close')!
    expect(closeBtn.disabled).toBe(true)
    el.removeAttribute('disabled')
    expect(closeBtn.disabled).toBe(false)

    el.remove()
  })

  it('hides close button when not closeable', () => {
    const el = document.createElement('um-chip') as UmChip
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.chip-close')
    expect(closeBtn).toBeNull()

    el.remove()
  })

  it('dispatches um-close when close button clicked', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('closeable', '')
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-close', handler)

    const closeBtn = el.querySelector('.chip-close') as HTMLButtonElement
    closeBtn.click()

    expect(handler).toHaveBeenCalledTimes(1)

    el.remove()
  })

  it('shows dot for dot variant', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('variant', 'dot')
    document.body.appendChild(el)

    const dot = el.querySelector('.chip-dot')
    expect(dot).toBeTruthy()

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-chip') as UmChip
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const chip = el.querySelector('.chip') as HTMLElement
    expect(chip.dataset.disabled).toBe('true')

    el.remove()
  })
})
