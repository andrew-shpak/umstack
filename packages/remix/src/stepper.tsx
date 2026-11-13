import { on, ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import '@umstack/core/css/stepper'

export interface StepperProps {
  activeStep?: string
  defaultActiveStep?: string
  onActiveStepChange?: (value: string) => void
  label?: string
  disabled?: boolean
  error?: boolean
  orientation?: Orientation
  disableAnimation?: boolean
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

/** Value-based wizard progress, with the circles and finite ping from UMSystem WizardStepper. */
export function Stepper(handle: Handle<StepperProps & { setup?: StepperProps }>) {
  const setup = handle.props.setup ?? {}

  let current: StepperProps = {}
  let element: HTMLElement | undefined
  let activeStep: string | undefined
  let initialized = false
  const items = () => Array.from(element?.querySelectorAll<HTMLElement>('.stepper-item') ?? [])
    .filter(item => item.closest('.stepper') === element)
  const sync = () => {
    if (!element) return
    const entries = items()
    const enabled = entries.filter(item => item.dataset.itemDisabled !== 'true')
    if (!initialized) { initialized = true; activeStep = current.defaultActiveStep }
    if (current.activeStep === undefined && !enabled.some(item => item.dataset.value === activeStep)) activeStep = enabled[0]?.dataset.value
    const value = current.activeStep ?? activeStep
    const activeIndex = entries.findIndex(item => item.dataset.value === value)
    let focusable: HTMLElement | undefined = enabled.find(item => item.dataset.value === value) ?? enabled[0]
    if (current.disabled) focusable = undefined
    entries.forEach((item, index) => {
      const button = item.querySelector<HTMLButtonElement>('.stepper-trigger')!
      const active = index === activeIndex
      const error = item.dataset.errorProp === 'true' || Boolean(current.error && active)
      const completed = !error && (item.dataset.completedProp === undefined ? index < activeIndex : item.dataset.completedProp === 'true')
      const disabled = Boolean(current.disabled || item.dataset.itemDisabled === 'true')
      item.dataset.current = String(active)
      item.dataset.completed = String(completed)
      item.dataset.error = String(error)
      item.dataset.disabled = String(disabled)
      button.disabled = disabled
      button.setAttribute('aria-disabled', String(disabled))
      if (active) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
      button.tabIndex = item === focusable ? 0 : -1
      if (!button.dataset.label) button.setAttribute('aria-label', `Step ${index + 1}: ${item.querySelector('.stepper-title')?.textContent?.trim() ?? ''}`)
      const number = item.querySelector<HTMLElement>('.stepper-number')!
      if (number.textContent !== String(index + 1)) number.textContent = String(index + 1)
      const caption = item.querySelector<HTMLElement>('.stepper-caption')!
      if (caption.textContent !== `Step ${index + 1}`) caption.textContent = `Step ${index + 1}`
      item.querySelector<HTMLElement>('.stepper-check')!.hidden = !completed
      item.querySelector<HTMLElement>('.stepper-error-icon')!.hidden = !error
      item.querySelector<HTMLElement>('.stepper-number')!.hidden = completed || error
      const icon = item.querySelector<HTMLElement>('.stepper-icon')
      if (icon) { icon.hidden = completed || error; number.hidden = true }
      item.querySelector<HTMLElement>('.stepper-pulse')!.hidden = !active || error
      const description = item.querySelector<HTMLElement>('.stepper-description')
      const message = item.querySelector<HTMLElement>('.stepper-error-message')
      if (message) message.hidden = !error
      const describedBy = [description?.id, error ? message?.id : undefined].filter(Boolean).join(' ')
      if (describedBy) button.setAttribute('aria-describedby', describedBy)
      else button.removeAttribute('aria-describedby')
    })
  }
  const targetItem = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('.stepper-trigger')
    if (!button || button.disabled || button.closest('.stepper') !== element) return
    return button.closest<HTMLElement>('.stepper-item') ?? undefined
  }
  const select = (item: HTMLElement) => {
    if (current.disabled || item.dataset.itemDisabled === 'true') return
    const value = item.dataset.value
    if (value === undefined || value === (current.activeStep ?? activeStep)) return
    if (current.activeStep === undefined) activeStep = value
    current.onActiveStepChange?.(value)
    sync()
    handle.update()
  }
  const binding = [
    ref((node: HTMLElement, signal) => {
      element = node
      sync()
      const observer = new MutationObserver(sync)
      observer.observe(node, { subtree: true, childList: true, characterData: true, attributes: true,
        attributeFilter: ['data-value', 'data-item-disabled', 'data-error-prop', 'data-completed-prop'] })
      signal.addEventListener('abort', () => { observer.disconnect(); element = undefined }, { once: true })
    }),
    on<HTMLElement, 'click'>('click', event => { const item = targetItem(event); if (item) select(item) }),
    on<HTMLElement, 'keydown'>('keydown', event => {
      const item = targetItem(event)
      if (!item || current.disabled) return
      const enabled = items().filter(entry => entry.dataset.itemDisabled !== 'true')
      const index = enabled.indexOf(item)
      const vertical = current.orientation === 'vertical'
      const rtl = getComputedStyle(element!).direction === 'rtl'
      const nextArrow = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
      const previousArrow = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
        : event.key === nextArrow ? (index + 1) % enabled.length
          : event.key === previousArrow ? (index + enabled.length - 1) % enabled.length : undefined
      if (next === undefined || !enabled[next]) return
      event.preventDefault()
      enabled[next].querySelector<HTMLButtonElement>('.stepper-trigger')!.focus()
      select(enabled[next])
    }),
  ]
  return () => {
    const props = handle.props

    current = { ...setup, ...props }
    handle.queueTask(sync)
    return <nav class={cls('stepper', current.class)} aria-label={current.label ?? 'Progress'}
      data-orientation={current.orientation} data-disabled={current.disabled || undefined}
      data-disable-animation={current.disableAnimation ? '' : undefined} mix={[...binding, current.mix]}>
      <ol class="stepper-list">{current.children}</ol>
    </nav>
  }
}

export interface StepperItemProps {
  value: string
  title?: RemixNode
  description?: RemixNode
  icon?: RemixNode
  error?: boolean
  errorMessage?: RemixNode
  completed?: boolean
  disabled?: boolean
  panelId?: string
  ariaLabel?: string
  class?: string
  children?: RemixNode
}

export function StepperItem(handle: Handle<StepperItemProps & { setup?: Partial<StepperItemProps> }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const props = handle.props

    const descriptionId = `${handle.id}-description`
    const errorId = `${handle.id}-error`
    const describedBy = [props.description != null ? descriptionId : '', props.errorMessage != null ? errorId : ''].filter(Boolean).join(' ')
    return <li class={cls('stepper-item', props.class)} data-value={props.value}
      data-item-disabled={String(Boolean(props.disabled))} data-error-prop={String(Boolean(props.error))}
      data-completed-prop={props.completed === undefined ? undefined : String(props.completed)}>
      <button class="stepper-trigger" type="button" disabled={props.disabled} aria-disabled={props.disabled || undefined}
        aria-controls={props.panelId} aria-describedby={describedBy || undefined} aria-label={props.ariaLabel} data-label={props.ariaLabel}>
        <span class="stepper-circle" aria-hidden="true">
          <span class="stepper-number" />
          {props.icon != null && <span class="stepper-icon">{props.icon}</span>}
          <span class="stepper-check" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 4 4L19 6" /></svg></span>
          <span class="stepper-error-icon" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 10 18H2L12 3Z" /><path d="M12 9v5m0 3h.01" /></svg></span>
          <span class="stepper-pulse" hidden />
        </span>
        <span class="stepper-label"><span class="stepper-caption" /><span class="stepper-title">{props.title ?? props.children}</span></span>
      </button>
      {props.description != null && <span class="stepper-description" id={descriptionId}>{props.description}</span>}
      {props.errorMessage != null && <span class="stepper-error-message" id={errorId} role="status">{props.errorMessage}</span>}
      <span class="stepper-connector" aria-hidden="true" />
    </li>
  }
}
