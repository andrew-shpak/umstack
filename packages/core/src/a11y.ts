/** Author-supplied names and descriptions for the component's semantic control. */
export interface AccessibilityProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
}

/** Combine ID references without dropping built-in help/error associations. */
export function mergeAriaIds(...values: (string | null | undefined)[]): string | undefined {
  const ids = values.flatMap(value => value?.trim().split(/\s+/).filter(Boolean) ?? [])
  return ids.length ? [...new Set(ids)].join(' ') : undefined
}

export const accessibilityAttributes = ['aria-label', 'aria-labelledby', 'aria-describedby'] as const
const forwarded = new WeakMap<Element, Map<string, { authored: string; original: string | null; output: string | null }>>()

/** Forward host naming to a native control while retaining component-owned descriptions. */
export function syncAriaAttributes(host: Element, control: Element | null): void {
  if (!control) return
  let attributes = forwarded.get(control)
  if (!attributes) forwarded.set(control, attributes = new Map())
  for (const name of accessibilityAttributes) {
    const previous = attributes.get(name)
    let original = control.getAttribute(name)
    if (previous && original === previous.output) original = previous.original
    const authored = host.getAttribute(name)
    const value = authored === null ? original : name === 'aria-describedby' ? mergeAriaIds(original, authored) : authored
    if (value == null) control.removeAttribute(name)
    else if (control.getAttribute(name) !== value) control.setAttribute(name, value)
    if (authored === null) attributes.delete(name)
    else attributes.set(name, { authored, original, output: value ?? null })
  }
}

/** Describe the focusable trigger itself, not merely its non-focusable wrapper. */
export function describeTooltipTrigger(root: HTMLElement, id: string): () => void {
  const targets = new Set<Element>()
  const selector = 'button, a[href], input:not([type="hidden"]), select, textarea, [tabindex], [contenteditable="true"]'
  const sync = () => {
    const current = new Set<Element>([root, ...root.querySelectorAll(selector)])
    for (const target of targets) {
      if (!current.has(target)) { remove(target); targets.delete(target) }
    }
    for (const target of current) {
      const value = mergeAriaIds(target.getAttribute('aria-describedby'), id)!
      if (target.getAttribute('aria-describedby') !== value) target.setAttribute('aria-describedby', value)
      targets.add(target)
    }
  }
  const remove = (target: Element) => {
    const value = mergeAriaIds(target.getAttribute('aria-describedby')?.split(/\s+/).filter(token => token !== id).join(' '))
    if (value) target.setAttribute('aria-describedby', value)
    else target.removeAttribute('aria-describedby')
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-describedby'] })
  return () => { observer.disconnect(); targets.forEach(remove) }
}
