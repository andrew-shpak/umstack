import { describe, it, expect, beforeAll } from 'vitest'
import { UmCard, UmCardHeader, UmCardBody, UmCardFooter } from '../elements/um-card.js'

beforeAll(() => {
  if (!customElements.get('um-card')) {
    customElements.define('um-card', UmCard)
    customElements.define('um-card-header', UmCardHeader)
    customElements.define('um-card-body', UmCardBody)
    customElements.define('um-card-footer', UmCardFooter)
  }
})

describe('UmCard', () => {
  it('renders card element', () => {
    const el = document.createElement('um-card') as UmCard
    document.body.appendChild(el)

    const card = el.querySelector('.card')
    expect(card).toBeTruthy()

    el.remove()
  })

  it('sets radius and shadow', () => {
    const el = document.createElement('um-card') as UmCard
    el.setAttribute('radius', 'sm')
    el.setAttribute('shadow', 'lg')
    document.body.appendChild(el)

    const card = el.querySelector('.card') as HTMLElement
    expect(card.dataset.radius).toBe('sm')
    expect(card.dataset.shadow).toBe('lg')

    el.remove()
  })

  it('sets boolean attributes', () => {
    const el = document.createElement('um-card') as UmCard
    el.setAttribute('hoverable', '')
    el.setAttribute('pressable', '')
    el.setAttribute('blurred', '')
    el.setAttribute('full-width', '')
    document.body.appendChild(el)

    const card = el.querySelector('.card') as HTMLElement
    expect(card.dataset.hoverable).toBe('')
    expect(card.dataset.pressable).toBe('')
    expect(card.dataset.blurred).toBe('')
    expect(card.dataset.fullWidth).toBe('')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-card') as UmCard
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const card = el.querySelector('.card') as HTMLElement
    expect(card.dataset.disabled).toBe('true')

    el.remove()
  })
})

describe('UmCardHeader', () => {
  it('renders header element', () => {
    const el = document.createElement('um-card-header') as UmCardHeader
    el.textContent = 'Title'
    document.body.appendChild(el)

    const header = el.querySelector('.card-header')
    expect(header).toBeTruthy()
    expect(header!.textContent).toBe('Title')

    el.remove()
  })
})

describe('UmCardBody', () => {
  it('renders body element', () => {
    const el = document.createElement('um-card-body') as UmCardBody
    el.textContent = 'Content'
    document.body.appendChild(el)

    const body = el.querySelector('.card-body')
    expect(body).toBeTruthy()
    expect(body!.textContent).toBe('Content')

    el.remove()
  })
})

describe('UmCardFooter', () => {
  it('renders footer element', () => {
    const el = document.createElement('um-card-footer') as UmCardFooter
    el.textContent = 'Actions'
    document.body.appendChild(el)

    const footer = el.querySelector('.card-footer')
    expect(footer).toBeTruthy()
    expect(footer!.textContent).toBe('Actions')

    el.remove()
  })
})
