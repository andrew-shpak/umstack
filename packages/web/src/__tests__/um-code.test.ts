import { describe, it, expect, beforeAll } from 'vitest'
import { UmCode } from '../elements/um-code.js'

beforeAll(() => {
  if (!customElements.get('um-code')) {
    customElements.define('um-code', UmCode)
  }
})

describe('UmCode', () => {
  it('renders a code element with class', () => {
    const el = document.createElement('um-code') as UmCode
    el.textContent = 'npm install'
    document.body.appendChild(el)

    const code = el.querySelector('.code') as HTMLElement
    expect(code).toBeTruthy()
    expect(code.tagName).toBe('CODE')
    expect(code.textContent).toBe('npm install')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-code') as UmCode
    el.setAttribute('color', 'primary')
    document.body.appendChild(el)

    const code = el.querySelector('.code') as HTMLElement
    expect(code.dataset.color).toBe('primary')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-code') as UmCode
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const code = el.querySelector('.code') as HTMLElement
    expect(code.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets data-radius', () => {
    const el = document.createElement('um-code') as UmCode
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const code = el.querySelector('.code') as HTMLElement
    expect(code.dataset.radius).toBe('full')

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-code') as UmCode
    el.setAttribute('color', 'default')
    document.body.appendChild(el)

    let code = el.querySelector('.code') as HTMLElement
    expect(code.dataset.color).toBe('default')

    el.setAttribute('color', 'danger')
    code = el.querySelector('.code') as HTMLElement
    expect(code.dataset.color).toBe('danger')

    el.remove()
  })
})
