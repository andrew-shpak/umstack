import { describe, it, expect, beforeAll } from 'vitest'
import { UmKbd } from '../elements/um-kbd.js'

beforeAll(() => {
  if (!customElements.get('um-kbd')) {
    customElements.define('um-kbd', UmKbd)
  }
})

describe('UmKbd', () => {
  it('renders a kbd element', () => {
    const el = document.createElement('um-kbd') as UmKbd
    el.textContent = 'K'
    document.body.appendChild(el)

    const kbd = el.querySelector('.kbd') as HTMLElement
    expect(kbd).toBeTruthy()
    expect(kbd.tagName).toBe('KBD')

    el.remove()
  })

  it('renders key symbols from keys attribute', () => {
    const el = document.createElement('um-kbd') as UmKbd
    el.setAttribute('keys', 'command,shift')
    document.body.appendChild(el)

    const kbd = el.querySelector('.kbd') as HTMLElement
    const abbrs = kbd.querySelectorAll('.kbd-abbr')
    expect(abbrs.length).toBe(2)
    expect(abbrs[0]!.textContent).toBe('\u2318') // command
    expect(abbrs[0]!.getAttribute('title')).toBe('Command')
    expect(abbrs[1]!.textContent).toBe('\u21E7') // shift
    expect(abbrs[1]!.getAttribute('title')).toBe('Shift')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-kbd') as UmKbd
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const kbd = el.querySelector('.kbd') as HTMLElement
    expect(kbd.dataset.size).toBe('lg')

    el.remove()
  })

  it('wraps text children in a span', () => {
    const el = document.createElement('um-kbd') as UmKbd
    el.setAttribute('keys', 'command')
    el.textContent = 'K'
    document.body.appendChild(el)

    const kbd = el.querySelector('.kbd') as HTMLElement
    const span = kbd.querySelector('span')
    expect(span).toBeTruthy()
    expect(span!.textContent).toBe('K')

    el.remove()
  })

  it('re-renders on keys attribute change', () => {
    const el = document.createElement('um-kbd') as UmKbd
    el.setAttribute('keys', 'command')
    document.body.appendChild(el)

    let abbrs = el.querySelectorAll('.kbd-abbr')
    expect(abbrs.length).toBe(1)
    expect(abbrs[0]!.textContent).toBe('\u2318')

    el.setAttribute('keys', 'shift,ctrl')
    abbrs = el.querySelectorAll('.kbd-abbr')
    expect(abbrs.length).toBe(2)

    el.remove()
  })
})
