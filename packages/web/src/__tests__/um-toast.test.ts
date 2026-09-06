import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from 'vitest'
import { UmToastRegion, UmToast } from '../elements/um-toast.js'

beforeEach(() => vi.useFakeTimers())
afterEach(() => { document.body.replaceChildren(); vi.useRealTimers(); vi.restoreAllMocks() })

beforeAll(() => {
  // jsdom has no top layer. Real pointer reachability is covered by Chromium.
  Object.defineProperty(HTMLElement.prototype, 'showPopover', { configurable: true, value: vi.fn() })
  if (!customElements.get('um-toast-region')) {
    customElements.define('um-toast-region', UmToastRegion)
  }
  if (!customElements.get('um-toast')) {
    customElements.define('um-toast', UmToast)
  }
})
afterAll(() => Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'))

describe('UmToastRegion', () => {
  it('adds notifications inside the region and preserves them across reconnects and host appends', async () => {
    const region = document.createElement('um-toast-region') as UmToastRegion
    document.body.append(region)
    const toast = region.addToast({ title: 'Saved', duration: 0 })
    const wrapper = region.querySelector('.toast-region')!
    expect(toast.parentElement).toBe(wrapper)
    expect(toast.querySelector('button')!.type).toBe('button')
    region.remove()
    const extra = document.createElement('um-toast')
    region.append(extra)
    document.body.append(region)
    await Promise.resolve()
    expect(region.querySelector('.toast-region')).toBe(wrapper)
    expect(wrapper.contains(toast)).toBe(true)
    expect(wrapper.contains(extra)).toBe(true)
    region.setAttribute('label', 'Updates')
    expect(wrapper.getAttribute('aria-label')).toBe('Updates')
  })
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
  it('removes itself on timeout, restarts when duration changes, and emits once', () => {
    const toast = document.createElement('um-toast') as UmToast
    toast.setAttribute('duration', '1000')
    const dismiss = vi.fn()
    toast.addEventListener('um-dismiss', dismiss)
    document.body.append(toast)
    vi.advanceTimersByTime(500)
    toast.setAttribute('duration', '2000')
    vi.advanceTimersByTime(1999)
    expect(toast.isConnected).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.isConnected).toBe(false)
    expect(dismiss).toHaveBeenCalledOnce()
    expect(dismiss.mock.calls[0][0].detail.reason).toBe('timeout')
    vi.runAllTimers()
    expect(dismiss).toHaveBeenCalledOnce()
  })

  it('pauses independently for hover, focus, visibility, and disconnection', () => {
    const toast = document.createElement('um-toast') as UmToast
    toast.setAttribute('duration', '1000')
    toast.setAttribute('closeable', '')
    document.body.append(toast)
    const node = toast.querySelector<HTMLElement>('.toast')!
    vi.advanceTimersByTime(300)
    node.dispatchEvent(new Event('pointerenter'))
    toast.querySelector('button')!.focus()
    node.dispatchEvent(new Event('pointerleave'))
    vi.advanceTimersByTime(5000)
    expect(toast.isConnected).toBe(true)
    toast.querySelector('button')!.blur()
    vi.advanceTimersByTime(200)
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(5000)
    hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    toast.remove()
    vi.advanceTimersByTime(5000)
    document.body.append(toast)
    expect(toast.querySelector('.toast')).toBe(node)
    vi.advanceTimersByTime(499)
    expect(toast.isConnected).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.isConnected).toBe(false)
  })

  it('keeps focused controls during updates and permits the owner to cancel removal', () => {
    const form = document.createElement('form')
    const trigger = document.createElement('button')
    trigger.type = 'button'
    const toast = document.createElement('um-toast') as UmToast
    toast.setAttribute('closeable', '')
    form.append(trigger, toast)
    document.body.append(form)
    const submit = vi.fn(event => event.preventDefault())
    form.addEventListener('submit', submit)
    trigger.focus()
    const close = toast.querySelector('button')!
    close.focus()
    toast.setAttribute('title', 'Updated')
    expect(document.activeElement).toBe(close)
    const cancel = (event: Event) => event.preventDefault()
    toast.addEventListener('um-dismiss', cancel)
    close.click()
    vi.advanceTimersByTime(10000)
    expect(toast.isConnected).toBe(true)
    expect(submit).not.toHaveBeenCalled()
    toast.removeEventListener('um-dismiss', cancel)
    close.click()
    expect(toast.isConnected).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })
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
