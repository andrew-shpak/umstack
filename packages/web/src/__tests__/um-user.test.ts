import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmUser } from '../elements/um-user.js'

beforeAll(() => {
  if (!customElements.get('um-user')) {
    customElements.define('um-user', UmUser)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmUser', () => {
  it('renders avatar with src image', () => {
    const el = document.createElement('um-user') as UmUser
    el.setAttribute('name', 'John')
    el.setAttribute('avatar-src', 'https://example.com/avatar.png')
    document.body.appendChild(el)

    const img = el.querySelector('.avatar-img') as HTMLImageElement
    expect(img).toBeTruthy()
    expect(img.src).toContain('avatar.png')

    el.remove()
  })

  it('sets avatar size', () => {
    const el = document.createElement('um-user') as UmUser
    el.setAttribute('name', 'John')
    el.setAttribute('avatar-size', 'lg')
    document.body.appendChild(el)

    const avatar = el.querySelector('.avatar') as HTMLElement
    expect(avatar.dataset.size).toBe('lg')

    el.remove()
  })
})
