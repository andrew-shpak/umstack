import { describe, it, expect, beforeAll } from 'vitest'
import { UmToastRegion, UmToast } from '../elements/um-toast.js'

beforeAll(() => {
  if (!customElements.get('um-toast-region')) {
    customElements.define('um-toast-region', UmToastRegion)
  }
  if (!customElements.get('um-toast')) {
    customElements.define('um-toast', UmToast)
  }
})

describe('UmToastRegion', () => {
  it('renders toast region with aria-live', () => {
    const el = document.createElement('um-toast-region') as UmToastRegion
    document.body.appendChild(el)

    const wrapper = el.querySelector('.toast-region') as HTMLElement
    expect(wrapper).toBeTruthy()
    expect(wrapper.getAttribute('aria-live')).toBe('polite')

    el.remove()
  })

  it('sets placement data attribute', () => {
    const el = document.createElement('um-toast-region') as UmToastRegion
    el.setAttribute('placement', 'top-right')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.toast-region') as HTMLElement
    expect(wrapper.dataset.placement).toBe('top-right')

    el.remove()
  })
})

describe('UmToast', () => {
  it('renders toast with role alert', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('title', 'Success')
    document.body.appendChild(el)

    const toast = el.querySelector('.toast') as HTMLElement
    expect(toast).toBeTruthy()
    expect(toast.getAttribute('role')).toBe('alert')

    el.remove()
  })

  it('renders title and description', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('title', 'Done')
    el.setAttribute('description', 'Task complete')
    document.body.appendChild(el)

    const title = el.querySelector('.toast-title') as HTMLElement
    expect(title.textContent).toBe('Done')
    const desc = el.querySelector('.toast-description') as HTMLElement
    expect(desc.textContent).toBe('Task complete')

    el.remove()
  })

  it('sets color data attribute', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('color', 'success')
    document.body.appendChild(el)

    const toast = el.querySelector('.toast') as HTMLElement
    expect(toast.dataset.color).toBe('success')

    el.remove()
  })

  it('renders close button when closeable', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('closeable', '')
    document.body.appendChild(el)

    const close = el.querySelector('.toast-close') as HTMLElement
    expect(close).toBeTruthy()
    expect(close.getAttribute('aria-label')).toBe('Dismiss')

    el.remove()
  })

  it('does not render close button when not closeable', () => {
    const el = document.createElement('um-toast') as UmToast
    document.body.appendChild(el)

    const close = el.querySelector('.toast-close') as HTMLElement
    expect(close).toBeNull()

    el.remove()
  })

  it('renders progress bar with duration', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('duration', '3000')
    document.body.appendChild(el)

    const progress = el.querySelector('.toast-progress') as HTMLElement
    expect(progress).toBeTruthy()

    el.remove()
  })

  it('dispatches um-dismiss on close click', () => {
    const el = document.createElement('um-toast') as UmToast
    el.setAttribute('closeable', '')
    document.body.appendChild(el)

    let dismissed = false
    el.addEventListener('um-dismiss', () => { dismissed = true })

    const close = el.querySelector('.toast-close') as HTMLElement
    close.click()
    expect(dismissed).toBe(true)

    el.remove()
  })
})
