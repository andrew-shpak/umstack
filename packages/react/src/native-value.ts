/**
 * Updates an input or textarea through the native prototype value setter and
 * dispatches a bubbling `input` event so React's change tracker reports the
 * transition once.
 */
export function setNativeValue(
  control: HTMLInputElement | HTMLTextAreaElement,
  value: string,
): void {
  const prototype = control instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype
    : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
  if (setter) setter.call(control, value)
  else control.value = value
  control.dispatchEvent(new Event('input', { bubbles: true }))
}
