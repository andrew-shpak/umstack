import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { bindStepper, cls } from '@umstack/core'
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
  let binding: ReturnType<typeof bindStepper> | undefined
  const bind = ref((node: HTMLElement, signal: AbortSignal) => {
    binding = bindStepper(node, () => current)
    signal.addEventListener('abort', () => { binding?.dispose(); binding = undefined }, { once: true })
  })
  return () => {
    const props = handle.props

    current = { ...setup, ...props }
    handle.queueTask(() => binding?.sync())
    return <nav class={cls('stepper', current.class)} aria-label={current.label ?? 'Progress'}
      data-orientation={current.orientation} data-disabled={current.disabled || undefined}
      data-disable-animation={current.disableAnimation ? '' : undefined} mix={[bind, current.mix]}>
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
