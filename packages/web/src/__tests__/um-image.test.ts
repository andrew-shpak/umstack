import { describe, it, expect, beforeAll } from 'vitest'
import { UmImage } from '../elements/um-image.js'

beforeAll(() => {
  if (!customElements.get('um-image')) {
    customElements.define('um-image', UmImage)
  }
})

describe('UmImage', () => {
  it('renders img inside a frame', () => {
    const el = document.createElement('um-image') as UmImage
    el.setAttribute('src', 'test.jpg')
    el.setAttribute('alt', 'Test image')
    document.body.appendChild(el)

    const frame = el.querySelector('.img-frame')
    expect(frame).toBeTruthy()

    const img = el.querySelector('.img') as HTMLImageElement
    expect(img).toBeTruthy()
    expect(img.alt).toBe('Test image')

    el.remove()
  })

  it('sets shadow and radius on frame', () => {
    const el = document.createElement('um-image') as UmImage
    el.setAttribute('src', 'test.jpg')
    el.setAttribute('shadow', 'md')
    el.setAttribute('radius', 'lg')
    document.body.appendChild(el)

    const frame = el.querySelector('.img-frame') as HTMLElement
    expect(frame.dataset.shadow).toBe('md')
    expect(frame.dataset.radius).toBe('lg')

    el.remove()
  })

  it('sets loading state initially', () => {
    const el = document.createElement('um-image') as UmImage
    el.setAttribute('src', 'test.jpg')
    document.body.appendChild(el)

    const frame = el.querySelector('.img-frame') as HTMLElement
    expect(frame.dataset.loading).toBe('true')

    el.remove()
  })

  it('updates on attribute change', () => {
    const el = document.createElement('um-image') as UmImage
    el.setAttribute('src', 'test.jpg')
    document.body.appendChild(el)

    el.setAttribute('shadow', 'lg')
    const frame = el.querySelector('.img-frame') as HTMLElement
    expect(frame.dataset.shadow).toBe('lg')

    el.remove()
  })
})
