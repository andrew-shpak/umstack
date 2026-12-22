/**
 * Report a completed press outside every given element. A press that starts or
 * ends inside, or turns into a scroll, is ignored. Pass the trigger along with
 * its panel so the trigger's own click can still toggle the panel.
 * Elements are read on each press. Returns the cleanup function.
 */
export function observeInteractOutside(
  elements: () => Iterable<Element | null | undefined>,
  listener: (event: PointerEvent) => void,
): () => void {
  if (typeof document === 'undefined') return () => {}
  let startedOutside = false
  const isOutside = (event: Event) => {
    const path = event.composedPath()
    for (const element of elements()) if (element && path.includes(element)) return false
    return true
  }
  const controller = new AbortController()
  const options = { capture: true, signal: controller.signal }
  document.addEventListener('pointerdown', event => { startedOutside = isOutside(event) }, options)
  document.addEventListener('pointercancel', () => { startedOutside = false }, options)
  document.addEventListener('pointerup', event => {
    const outside = startedOutside && isOutside(event)
    startedOutside = false
    if (outside) listener(event)
  }, options)
  return () => controller.abort()
}
