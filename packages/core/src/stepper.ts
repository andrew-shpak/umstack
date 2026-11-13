import type { Orientation } from './types.js'
export interface StepperOptions {
  activeStep?: string
  defaultActiveStep?: string
  onActiveStepChange?: (value: string) => void
  label?: string
  disabled?: boolean
  error?: boolean
  orientation?: Orientation
  disableAnimation?: boolean
}

/** Binds native stepper markup; each framework owns the elements and content. */
export function bindStepper(
  element: HTMLElement,
  options: () => StepperOptions,
) {
  let activeStep: string | undefined
  let initialized = false
  const items = () =>
    Array.from(
      element?.querySelectorAll<HTMLElement>('.stepper-item') ?? [],
    ).filter((item) => item.closest('.stepper') === element)
  const sync = () => {
    if (!element) return
    const entries = items()
    const enabled = entries.filter(
      (item) => item.dataset.itemDisabled !== 'true',
    )
    if (!initialized) {
      initialized = true
      activeStep = options().defaultActiveStep
    }
    if (
      options().activeStep === undefined &&
      !enabled.some((item) => item.dataset.value === activeStep)
    )
      activeStep = enabled[0]?.dataset.value
    const value = options().activeStep ?? activeStep
    const activeIndex = entries.findIndex(
      (item) => item.dataset.value === value,
    )
    let focusable: HTMLElement | undefined =
      enabled.find((item) => item.dataset.value === value) ?? enabled[0]
    if (options().disabled) focusable = undefined
    entries.forEach((item, index) => {
      const button = item.querySelector<HTMLButtonElement>('.stepper-trigger')!
      const active = index === activeIndex
      const error =
        item.dataset.errorProp === 'true' || Boolean(options().error && active)
      const completed =
        !error &&
        (item.dataset.completedProp === undefined
          ? index < activeIndex
          : item.dataset.completedProp === 'true')
      const disabled = Boolean(
        options().disabled || item.dataset.itemDisabled === 'true',
      )
      item.dataset.current = String(active)
      item.dataset.completed = String(completed)
      item.dataset.error = String(error)
      item.dataset.disabled = String(disabled)
      button.disabled = disabled
      button.setAttribute('aria-disabled', String(disabled))
      if (active) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
      button.tabIndex = item === focusable ? 0 : -1
      if (!button.dataset.label)
        button.setAttribute(
          'aria-label',
          `Step ${index + 1}: ${item.querySelector('.stepper-title')?.textContent?.trim() ?? ''}`,
        )
      const number = item.querySelector<HTMLElement>('.stepper-number')!
      if (number.textContent !== String(index + 1))
        number.textContent = String(index + 1)
      const caption = item.querySelector<HTMLElement>('.stepper-caption')!
      if (caption.textContent !== `Step ${index + 1}`)
        caption.textContent = `Step ${index + 1}`
      item.querySelector<HTMLElement>('.stepper-check')!.hidden = !completed
      item.querySelector<HTMLElement>('.stepper-error-icon')!.hidden = !error
      item.querySelector<HTMLElement>('.stepper-number')!.hidden =
        completed || error
      const icon = item.querySelector<HTMLElement>('.stepper-icon')
      if (icon) {
        icon.hidden = completed || error
        number.hidden = true
      }
      item.querySelector<HTMLElement>('.stepper-pulse')!.hidden =
        !active || error
      const description = item.querySelector<HTMLElement>(
        '.stepper-description',
      )
      const message = item.querySelector<HTMLElement>('.stepper-error-message')
      if (message) message.hidden = !error
      const describedBy = [description?.id, error ? message?.id : undefined]
        .filter(Boolean)
        .join(' ')
      if (describedBy) button.setAttribute('aria-describedby', describedBy)
      else button.removeAttribute('aria-describedby')
    })
  }
  const targetItem = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>(
      '.stepper-trigger',
    )
    if (!button || button.disabled || button.closest('.stepper') !== element)
      return
    return button.closest<HTMLElement>('.stepper-item') ?? undefined
  }
  const select = (item: HTMLElement) => {
    if (options().disabled || item.dataset.itemDisabled === 'true') return
    const value = item.dataset.value
    if (value === undefined || value === (options().activeStep ?? activeStep))
      return
    if (options().activeStep === undefined) activeStep = value
    sync()
    options().onActiveStepChange?.(value)
    sync()
  }

  const listeners = new AbortController()
  element.addEventListener(
    'click',
    (event) => {
      if (!event.defaultPrevented) {
        const item = targetItem(event)
        if (item) select(item)
      }
    },
    { signal: listeners.signal },
  )
  element.addEventListener(
    'keydown',
    (event) => {
      const item = targetItem(event)
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !item ||
        options().disabled
      )
        return
      const enabled = items().filter(
        (entry) => entry.dataset.itemDisabled !== 'true',
      )
      const index = enabled.indexOf(item)
      const vertical = options().orientation === 'vertical'
      const rtl = getComputedStyle(element!).direction === 'rtl'
      const nextArrow = vertical
        ? 'ArrowDown'
        : rtl
          ? 'ArrowLeft'
          : 'ArrowRight'
      const previousArrow = vertical
        ? 'ArrowUp'
        : rtl
          ? 'ArrowRight'
          : 'ArrowLeft'
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? enabled.length - 1
            : event.key === nextArrow
              ? (index + 1) % enabled.length
              : event.key === previousArrow
                ? (index + enabled.length - 1) % enabled.length
                : undefined
      if (next === undefined || !enabled[next]) return
      event.preventDefault()
      enabled[next]
        .querySelector<HTMLButtonElement>('.stepper-trigger')!
        .focus()
      select(enabled[next])
    },
    { signal: listeners.signal },
  )
  const observer = new MutationObserver(sync)
  observer.observe(element, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      'data-value',
      'data-item-disabled',
      'data-error-prop',
      'data-completed-prop',
      'data-label',
    ],
  })
  sync()
  return {
    sync,
    dispose() {
      observer.disconnect()
      listeners.abort()
    },
  }
}
