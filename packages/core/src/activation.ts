/**
 * Keydown handler that clicks a focused item on Enter or Space, for item roles
 * (`menuitem`, `option`) on elements the browser does not activate itself.
 * Keys pressed on a control inside the item stay with that control. A held key clicks once, like a button.
 */
export function clickOnActivationKey(
  event: Pick<KeyboardEvent, 'key' | 'repeat' | 'target' | 'currentTarget' | 'preventDefault'>,
): void {
  if (event.key !== 'Enter' && event.key !== ' ') return
  const item = event.currentTarget
  if (item !== event.target || !(item instanceof HTMLElement)) return
  event.preventDefault()
  if (!event.repeat) item.click()
}
