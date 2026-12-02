import { expect } from 'vitest'

/** A disabled item must not toggle from a click, which keyboard activation of a summary also dispatches. */
export function expectDisabledSummaries(container: HTMLElement) {
  const [disabled, enabled] = [...container.querySelectorAll<HTMLElement>('summary.accordion-trigger')]
  expect(disabled!.getAttribute('aria-disabled')).toBe('true')
  expect(disabled!.tabIndex).toBe(-1)
  const press = (summary: HTMLElement) => summary.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  expect(press(disabled!)).toBe(false)
  expect(disabled!.closest('details')!.open).toBe(false)
  expect(enabled!.hasAttribute('aria-disabled')).toBe(false)
  expect(enabled!.tabIndex).toBe(0)
  expect(press(enabled!)).toBe(true)
}
