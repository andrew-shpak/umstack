import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls, bindStepper } from '@umstack/core'
import type { StepperOptions, StepperItemOptions } from '@umstack/core'
import '@umstack/core/css/stepper'
export interface StepperProps extends StepperOptions {
  children?: ReactNode
  className?: string
}
export interface StepperItemProps extends StepperItemOptions {
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  errorMessage?: ReactNode
  children?: ReactNode
  className?: string
}

export function Stepper(p: StepperProps) {
  const root = useRef<HTMLElement>(null)
  const current = useRef(p)
  current.current = p
  const binding = useRef<ReturnType<typeof bindStepper> | undefined>(undefined)
  useLayoutEffect(() => {
    const b = bindStepper(root.current!, () => current.current)
    binding.current = b
    return () => b.dispose()
  }, [])
  useLayoutEffect(() => binding.current?.sync())
  return (
    <nav
      ref={root}
      className={cls('stepper', p.className)}
      aria-label={p.label ?? 'Progress'}
      data-orientation={p.orientation}
      data-disabled={p.disabled || undefined}
      data-disable-animation={p.disableAnimation ? '' : undefined}
    >
      <ol className="stepper-list">{p.children}</ol>
    </nav>
  )
}
export function StepperItem(p: StepperItemProps) {
  const id = useId()
  return (
    <li
      className={cls('stepper-item', p.className)}
      data-value={p.value}
      data-item-disabled={String(!!p.disabled)}
      data-error-prop={String(!!p.error)}
      data-completed-prop={
        p.completed === undefined ? undefined : String(p.completed)
      }
    >
      <button
        className="stepper-trigger"
        type="button"
        disabled={p.disabled}
        aria-controls={p.panelId}
        aria-label={p.ariaLabel}
        data-label={p.ariaLabel}
      >
        <span className="stepper-circle" aria-hidden="true">
          <span className="stepper-number" />
          {p.icon != null && <span className="stepper-icon">{p.icon}</span>}
          <span className="stepper-check" hidden>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
          <span className="stepper-error-icon" hidden>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m12 3 10 18H2L12 3Z M12 9v5m0 3h.01" />
            </svg>
          </span>
          <span className="stepper-pulse" hidden />
        </span>
        <span className="stepper-label">
          <span className="stepper-caption" />
          <span className="stepper-title">{p.title ?? p.children}</span>
        </span>
      </button>
      {p.description != null && (
        <span className="stepper-description" id={`${id}-description`}>
          {p.description}
        </span>
      )}
      {p.errorMessage != null && (
        <span
          className="stepper-error-message"
          id={`${id}-error`}
          role="status"
        >
          {p.errorMessage}
        </span>
      )}
      <span className="stepper-connector" aria-hidden="true" />
    </li>
  )
}
