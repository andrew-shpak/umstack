import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmAccordion, UmAccordionItem } from '../elements/um-accordion.js'

beforeAll(() => {
  if (!customElements.get('um-accordion')) {
    customElements.define('um-accordion', UmAccordion)
    customElements.define('um-accordion-item', UmAccordionItem)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmAccordion', () => {
  it('sets variant attribute', () => {
    const el = document.createElement('um-accordion') as UmAccordion
    el.setAttribute('variant', 'bordered')
    document.body.appendChild(el)

    const accordion = el.querySelector('.accordion') as HTMLElement
    expect(accordion.dataset.variant).toBe('bordered')

    el.remove()
  })

  it('sets show-divider attribute', () => {
    const el = document.createElement('um-accordion') as UmAccordion
    el.setAttribute('show-divider', '')
    document.body.appendChild(el)

    const accordion = el.querySelector('.accordion') as HTMLElement
    expect(accordion.dataset.showDivider).toBe('true')

    el.remove()
  })

  it('sets compact attribute', () => {
    const el = document.createElement('um-accordion') as UmAccordion
    el.setAttribute('compact', '')
    document.body.appendChild(el)

    const accordion = el.querySelector('.accordion') as HTMLElement
    expect(accordion.dataset.compact).toBe('true')

    el.remove()
  })
})

describe('UmAccordionItem', () => {
  it('renders details element with title', () => {
    const el = document.createElement('um-accordion-item') as UmAccordionItem
    el.setAttribute('title', 'Test Title')
    document.body.appendChild(el)

    const details = el.querySelector('.accordion-item')
    expect(details).toBeTruthy()

    const title = el.querySelector('.accordion-title')
    expect(title).toBeTruthy()
    expect(title!.textContent).toBe('Test Title')

    el.remove()
  })

  it('renders subtitle when provided', () => {
    const el = document.createElement('um-accordion-item') as UmAccordionItem
    el.setAttribute('title', 'Title')
    el.setAttribute('subtitle', 'Subtitle text')
    document.body.appendChild(el)

    const subtitle = el.querySelector('.accordion-subtitle')
    expect(subtitle).toBeTruthy()
    expect(subtitle!.textContent).toBe('Subtitle text')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-accordion-item') as UmAccordionItem
    el.setAttribute('title', 'Disabled')
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const details = el.querySelector('.accordion-item') as HTMLElement
    expect(details.dataset.disabled).toBe('true')
  })
})
