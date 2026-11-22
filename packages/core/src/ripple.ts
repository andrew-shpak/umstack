import { reducedMotionQuery } from './media-query.js'

export interface RippleOptions {
  color?: string
}

export function triggerRipple(
  container: HTMLElement,
  event: { clientX: number; clientY: number },
  options: RippleOptions = {},
): void {
  // Under prefers-reduced-motion, the CSS animation is disabled so animationend never fires — the ripple would stick in the DOM forever.
  if (typeof window !== 'undefined' && window.matchMedia?.(reducedMotionQuery).matches) return

  const rect = container.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height)
  if (size === 0) return

  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const duration = Math.max(200, Math.min(size > 100 ? 750 : 500, 10 * size))

  const ripple = document.createElement('span')
  ripple.className = 'ripple'
  ripple.style.setProperty('--ripple-x', `${x}px`)
  ripple.style.setProperty('--ripple-y', `${y}px`)
  ripple.style.setProperty('--ripple-size', `${size}px`)
  ripple.style.setProperty('--ripple-duration', `${duration}ms`)
  if (options.color) ripple.style.setProperty('--ripple-color', options.color)

  container.appendChild(ripple)
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
}

export function attachRipple(el: HTMLElement, options: RippleOptions = {}): () => void {
  const handler = (e: PointerEvent) => {
    if (e.button !== 0) return
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return
    if (el.dataset.ripple === 'false') return
    triggerRipple(el, e, options)
  }
  el.addEventListener('pointerdown', handler)
  return () => el.removeEventListener('pointerdown', handler)
}
