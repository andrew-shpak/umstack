import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmAlert } from '../elements/um-alert.js'

beforeAll(() => {
  if (!customElements.get('um-alert')) {
    customElements.define('um-alert', UmAlert)
  }
})

describe('UmAlert', () => {
  it('renders alert with role', () => {
    const el = document.createElement('um-alert') as UmAlert
    document.body.appendChild(el)

    const alert = el.querySelector('.alert') as HTMLElement
    expect(alert).toBeTruthy()
    expect(alert.getAttribute('role')).toBe('alert')

    el.remove()
  })

  it('sets variant, color, radius', () => {
    const el = document.createElement('um-alert') as UmAlert
    el.setAttribute('variant', 'flat')
    el.setAttribute('color', 'success')
    el.setAttribute('radius', 'md')
    document.body.appendChild(el)

    const alert = el.querySelector('.alert') as HTMLElement
    expect(alert.dataset.variant).toBe('flat')
    expect(alert.dataset.color).toBe('success')
    expect(alert.dataset.radius).toBe('md')

    el.remove()
  })

  it('shows title when set', () => {
    const el = document.createElement('um-alert') as UmAlert
    el.setAttribute('title', 'Warning!')
    document.body.appendChild(el)

    const title = el.querySelector('.alert-title') as HTMLElement
    expect(title.textContent).toBe('Warning!')

    el.remove()
  })

  it('shows close button when dismissible', () => {
    const el = document.createElement('um-alert') as UmAlert
    el.setAttribute('dismissible', '')
    document.body.appendChild(el)

    const alert = el.querySelector('.alert') as HTMLElement
    expect(alert.dataset.dismissible).toBe('true')

    const closeBtn = el.querySelector('.alert-close')
    expect(closeBtn).toBeTruthy()

    el.remove()
  })

  it('hides close button when not dismissible', () => {
    const el = document.createElement('um-alert') as UmAlert
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.alert-close')
    expect(closeBtn).toBeNull()

    el.remove()
  })

  it('dispatches um-dismiss on close click', () => {
    const el = document.createElement('um-alert') as UmAlert
    el.setAttribute('dismissible', '')
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-dismiss', handler)

    const closeBtn = el.querySelector('.alert-close') as HTMLButtonElement
    closeBtn.click()

    // Dismiss happens after animation ends
    const alert = el.querySelector('.alert') as HTMLElement
    expect(alert.dataset.dismissing).toBe('true')

    // Simulate animation end
    alert.dispatchEvent(new Event('animationend'))

    expect(handler).toHaveBeenCalledTimes(1)
    expect(alert.dataset.dismissed).toBe('true')

    el.remove()
  })
})
