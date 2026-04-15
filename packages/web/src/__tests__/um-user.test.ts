import { describe, it, expect, beforeAll } from 'vitest'
import { UmUser } from '../elements/um-user.js'

beforeAll(() => {
  if (!customElements.get('um-user')) {
    customElements.define('um-user', UmUser)
  }
})

describe('UmUser', () => {
  it('renders user element', () => {
    const el = document.createElement('um-user') as UmUser
    el.setAttribute('name', 'John Doe')
    document.body.appendChild(el)

    const user = el.querySelector('.user')
    expect(user).toBeTruthy()

    el.remove()
  })

  it('displays name and description', () => {
    const el = document.createElement('um-user') as UmUser
    el.setAttribute('name', 'Jane Smith')
    el.setAttribute('description', 'Engineer')
    document.body.appendChild(el)

    const nameEl = el.querySelector('.user-name') as HTMLElement
    expect(nameEl.textContent).toBe('Jane Smith')

    const descEl = el.querySelector('.user-description') as HTMLElement
    expect(descEl.textContent).toBe('Engineer')

    el.remove()
  })

  it('renders avatar with initials when no src', () => {
    const el = document.createElement('um-user') as UmUser
    el.setAttribute('name', 'John Doe')
    document.body.appendChild(el)

    const avatarName = el.querySelector('.avatar-name') as HTMLElement
    expect(avatarName.textContent).toBe('JD')

    el.remove()
  })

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
