import { describe, it, expect, beforeAll } from 'vitest'
import { UmSnippet } from '../elements/um-snippet.js'

beforeAll(() => {
  if (!customElements.get('um-snippet')) {
    customElements.define('um-snippet', UmSnippet)
  }
})

describe('UmSnippet', () => {
  it('renders snippet element', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    el.textContent = 'npm install'
    document.body.appendChild(el)

    const snippet = el.querySelector('.snippet')
    expect(snippet).toBeTruthy()

    const content = el.querySelector('.snippet-content')
    expect(content).toBeTruthy()
    expect(content!.textContent).toBe('npm install')

    el.remove()
  })

  it('shows default symbol', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    el.textContent = 'npm install'
    document.body.appendChild(el)

    const symbol = el.querySelector('.snippet-symbol')
    expect(symbol).toBeTruthy()
    expect(symbol!.textContent).toBe('$')

    el.remove()
  })

  it('sets variant, color, size, radius', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'md')
    document.body.appendChild(el)

    const snippet = el.querySelector('.snippet') as HTMLElement
    expect(snippet.dataset.variant).toBe('bordered')
    expect(snippet.dataset.color).toBe('primary')
    expect(snippet.dataset.size).toBe('lg')
    expect(snippet.dataset.radius).toBe('md')

    el.remove()
  })

  it('shows copy button by default', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    document.body.appendChild(el)

    const copyBtn = el.querySelector('.snippet-copy')
    expect(copyBtn).toBeTruthy()

    el.remove()
  })

  it('hides copy button when hide-copy-button set', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    el.setAttribute('hide-copy-button', '')
    document.body.appendChild(el)

    const copyBtn = el.querySelector('.snippet-copy')
    expect(copyBtn).toBeNull()

    el.remove()
  })

  it('custom symbol', () => {
    const el = document.createElement('um-snippet') as UmSnippet
    el.setAttribute('symbol', '>')
    document.body.appendChild(el)

    const symbol = el.querySelector('.snippet-symbol')
    expect(symbol!.textContent).toBe('>')

    el.remove()
  })
})
