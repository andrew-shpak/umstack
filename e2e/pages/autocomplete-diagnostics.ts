import type { Locator } from '@playwright/test'

/** Preserve the event sequence if the intermittent post-selection submission failure recurs. */
export async function captureAutocompleteEvents(section: Locator) {
  await section.evaluate(section => {
    const field = section.querySelector('um-multi-autocomplete') as HTMLElement & { selectedKeys: string[] }
    const events: unknown[] = []
    Object.assign(section, { autocompleteEvents: events })
    const describe = (node: Element | null) => node && ({
      tag: node.tagName, role: node.getAttribute('role'), label: node.getAttribute('aria-label') ?? node.textContent?.slice(0, 100),
      option: node.closest('[data-option-key]')?.getAttribute('data-option-key'), remove: node.closest('[data-remove-key]')?.getAttribute('data-remove-key'),
    })
    const snapshot = (event: Event, phase: string) => {
      events.push({
        type: event.type, phase, time: performance.now(), target: describe(event.target as Element), active: describe(document.activeElement), keys: field.selectedKeys,
        pointer: event instanceof MouseEvent ? { x: event.clientX, y: event.clientY, button: event.button } : undefined,
        inputs: [...field.querySelectorAll('input')].map(input => ({ type: input.type, name: input.name, value: input.value, disabled: input.disabled, associated: input.form === section.querySelector('form') })),
        detail: event instanceof CustomEvent ? event.detail : undefined,
        data: event instanceof FormDataEvent ? [...event.formData] : undefined,
      })
      if (events.length > 200) events.shift()
    }
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'focusin', 'focusout', 'reset', 'submit', 'formdata', 'um-selection-change', 'um-input-change', 'um-open-change']) {
      section.addEventListener(type, event => { snapshot(event, 'capture'); queueMicrotask(() => snapshot(event, 'after')) }, true)
    }
  })
  return () => section.evaluate(section => (section as HTMLElement & { autocompleteEvents: unknown[] }).autocompleteEvents)
}
