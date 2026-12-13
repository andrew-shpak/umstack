import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmAvatar, UmAvatarGroup } from '../elements/um-avatar.js'

beforeAll(() => {
  if (!customElements.get('um-avatar')) {
    customElements.define('um-avatar', UmAvatar)
    customElements.define('um-avatar-group', UmAvatarGroup)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmAvatar', () => {
  it('sets color, size, radius', () => {
    const el = document.createElement('um-avatar') as UmAvatar
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'md')
    document.body.appendChild(el)

    const avatar = el.querySelector('.avatar') as HTMLElement
    expect(avatar.dataset.color).toBe('primary')
    expect(avatar.dataset.size).toBe('lg')
    expect(avatar.dataset.radius).toBe('md')

    el.remove()
  })

  it('shows initials from name', () => {
    const el = document.createElement('um-avatar') as UmAvatar
    el.setAttribute('name', 'John Doe')
    document.body.appendChild(el)

    const nameEl = el.querySelector('.avatar-name') as HTMLElement
    expect(nameEl.textContent).toBe('JD')

    el.remove()
  })

  it('keeps initials while the image is loading', () => {
    const el = document.createElement('um-avatar') as UmAvatar
    el.setAttribute('name', 'John Doe')
    el.setAttribute('src', 'https://example.com/avatar.png')
    document.body.appendChild(el)

    const nameEl = el.querySelector('.avatar-name') as HTMLElement
    expect(nameEl.hidden).toBe(false)

    const img = el.querySelector('.avatar-img') as HTMLImageElement
    expect(img.src).toContain('avatar.png')

    el.remove()
  })

  it('sets bordered attribute', () => {
    const el = document.createElement('um-avatar') as UmAvatar
    el.setAttribute('bordered', '')
    document.body.appendChild(el)

    const avatar = el.querySelector('.avatar') as HTMLElement
    expect(avatar.dataset.bordered).toBe('')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-avatar') as UmAvatar
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const avatar = el.querySelector('.avatar') as HTMLElement
    expect(avatar.dataset.disabled).toBe('true')
  })
})
