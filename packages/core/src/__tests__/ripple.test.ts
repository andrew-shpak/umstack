import { afterEach, describe, expect, it, vi } from 'vitest'
import { attachRipple, triggerRipple } from '../ripple.js'

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); document.body.replaceChildren() })
function container() {
  const el = document.createElement('button')
  document.body.append(el)
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ width: 100, height: 40, left: 10, top: 20 } as DOMRect)
  return el
}
describe('ripple', () => {
  it('positions the effect relative to its container and removes it after animation', () => {
    const el = container()
    triggerRipple(el, { clientX: 35, clientY: 40 }, { color: 'red' })
    const ripple = el.querySelector<HTMLElement>('.ripple')!
    expect(ripple.style.getPropertyValue('--ripple-x')).toBe('25px')
    expect(ripple.style.getPropertyValue('--ripple-y')).toBe('20px')
    expect(ripple.style.getPropertyValue('--ripple-color')).toBe('red')
    ripple.dispatchEvent(new Event('animationend'))
    expect(el.childElementCount).toBe(0)
  })
  it('removes the ripple when its animation is cancelled', () => {
    const el = container()
    triggerRipple(el, { clientX: 35, clientY: 40 })
    el.querySelector('.ripple')!.dispatchEvent(new Event('animationcancel'))
    expect(el.childElementCount).toBe(0)
  })
  it('removes the ripple after its duration when no animation event arrives', () => {
    vi.useFakeTimers()
    const el = container()
    // An ancestor [data-disable-animation] sets animation: none, so animationend never fires.
    triggerRipple(el, { clientX: 35, clientY: 40 })
    triggerRipple(el, { clientX: 50, clientY: 40 })
    expect(el.querySelector<HTMLElement>('.ripple')!.style.getPropertyValue('--ripple-duration')).toBe('500ms')
    vi.advanceTimersByTime(599)
    expect(el.childElementCount).toBe(2)
    vi.advanceTimersByTime(1)
    expect(el.childElementCount).toBe(0)
  })
  it('clears the fallback deadline once the animation ends', () => {
    vi.useFakeTimers()
    const el = container()
    triggerRipple(el, { clientX: 35, clientY: 40 })
    el.querySelector('.ripple')!.dispatchEvent(new Event('animationend'))
    expect(vi.getTimerCount()).toBe(0)
  })
  it('honors reduced motion and ignores zero-sized containers', () => {
    const el = container()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    triggerRipple(el, { clientX: 0, clientY: 0 })
    expect(el.childElementCount).toBe(0)
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.mocked(el.getBoundingClientRect).mockReturnValue({ width: 0, height: 0 } as DOMRect)
    triggerRipple(el, { clientX: 0, clientY: 0 })
    expect(el.childElementCount).toBe(0)
  })
  it('ignores secondary clicks, disabled targets, and the opt-out flag', () => {
    const el = container()
    attachRipple(el)
    el.dispatchEvent(new MouseEvent('pointerdown', { button: 2 }))
    el.disabled = true
    el.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    el.disabled = false
    el.setAttribute('aria-disabled', 'true')
    el.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    el.removeAttribute('aria-disabled')
    el.dataset.ripple = 'false'
    el.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(el.childElementCount).toBe(0)
  })
  it('detaches its pointer listener', () => {
    const el = container()
    const cleanup = attachRipple(el)
    cleanup()
    el.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(el.childElementCount).toBe(0)
  })
})
