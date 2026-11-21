import { createUniqueId, createEffect, onSettled, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { cls, bindStepper } from '@umstack/core'
import type { StepperOptions, StepperItemOptions } from '@umstack/core'
import '@umstack/core/css/stepper'
export interface StepperProps extends StepperOptions {
  children?: JSX.Element
  class?: string
}
export interface StepperItemProps extends StepperItemOptions {
  title?: JSX.Element
  description?: JSX.Element
  icon?: JSX.Element
  errorMessage?: JSX.Element
  children?: JSX.Element
  class?: string
}

export function Stepper(p: StepperProps) {
  let root!: HTMLElement
  let binding: ReturnType<typeof bindStepper> | undefined
  onSettled(() => {
    const current = untrack(() => bindStepper(root, () => p))
    binding = current
    return () => current.dispose()
  })
  createEffect(() => [p.activeStep, p.disabled, p.error, p.orientation], () => untrack(() => { binding?.sync() }))
  return (
    <nav
      ref={(node) => {
        root = node
      }}
      class={cls('stepper', p.class)}
      aria-label={p.label ?? 'Progress'}
      data-orientation={p.orientation}
      data-disabled={p.disabled || undefined}
      data-disable-animation={p.disableAnimation ? '' : undefined}
    >
      <ol class="stepper-list">{p.children}</ol>
    </nav>
  )
}
export function StepperItem(p: StepperItemProps) {
  const id = createUniqueId()
  return (
    <li
      class={cls('stepper-item', p.class)}
      data-value={p.value}
      data-item-disabled={String(!!p.disabled)}
      data-error-prop={String(!!p.error)}
      data-completed-prop={
        p.completed === undefined ? undefined : String(p.completed)
      }
    >
      <button
        class="stepper-trigger"
        type="button"
        disabled={p.disabled}
        aria-controls={p.panelId}
        aria-label={p.ariaLabel}
        data-label={p.ariaLabel}
      >
        <span class="stepper-circle" aria-hidden="true">
          <span class="stepper-number" />
          {p.icon != null && <span class="stepper-icon">{p.icon}</span>}
          <span class="stepper-check" hidden>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
          <span class="stepper-error-icon" hidden>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="m12 3 10 18H2L12 3Z M12 9v5m0 3h.01" />
            </svg>
          </span>
          <span class="stepper-pulse" hidden />
        </span>
        <span class="stepper-label">
          <span class="stepper-caption" />
          <span class="stepper-title">{p.title ?? p.children}</span>
        </span>
      </button>
      {p.description != null && (
        <span class="stepper-description" id={`${id}-description`}>
          {p.description}
        </span>
      )}
      {p.errorMessage != null && (
        <span class="stepper-error-message" id={`${id}-error`} role="status">
          {p.errorMessage}
        </span>
      )}
      <span class="stepper-connector" aria-hidden="true" />
    </li>
  )
}
