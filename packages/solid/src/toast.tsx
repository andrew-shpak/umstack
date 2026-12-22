import '@umstack/core/css/toast'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

export interface ToastRegionProps extends ParentProps {
  label?: string
  'aria-label'?: string
  placement?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
  class?: string
  ref?: (el: HTMLDivElement) => void
}

const TOAST_REGION_LOCAL_KEYS = [
  'children', 'class', 'ref', 'placement', 'label', 'aria-label',
] as const

export function ToastRegion(props: ToastRegionProps) {
  const rest = omit(props, ...TOAST_REGION_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `toast-region ${props.class}` : 'toast-region'}
      data-placement={props.placement}
      role="region"
      aria-label={props['aria-label'] ?? props.label ?? 'Notifications'}
      aria-live="polite"
      {...rest}
    >
      {props.children}
    </div>
  )
}

export interface ToastProps extends ParentProps {
  title?: JSX.Element
  icon?: JSX.Element
  color?: string
  variant?: string
  closeable?: boolean
  exiting?: boolean
  duration?: number
  class?: string
  ref?: (el: HTMLDivElement) => void
  onClose?: () => void
}

const TOAST_LOCAL_KEYS = [
  'children', 'class', 'ref', 'title', 'icon', 'color', 'variant',
  'closeable', 'exiting', 'duration', 'onClose',
] as const

export function Toast(props: ToastProps) {
  const rest = omit(props, ...TOAST_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `toast ${props.class}` : 'toast'}
      role="alert"
      data-variant={props.variant}
      data-color={props.color}
      data-exiting={props.exiting ? 'true' : undefined}
      {...rest}
    >
      {props.icon && <span class="toast-icon" aria-hidden="true">{props.icon}</span>}
      <div class="toast-body">
        {props.title && <div class="toast-title">{props.title}</div>}
        {props.children && <div class="toast-description">{props.children}</div>}
      </div>
      {props.closeable && (
        <button
          type="button"
          class="toast-close"
          aria-label="Dismiss"
          onClick={props.onClose}
        >
          <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      )}
      {props.duration !== undefined && props.duration > 0 && (
        <div
          class="toast-progress"
          aria-hidden="true"
          style={{ '--toast-duration': `${props.duration}ms` }}
        />
      )}
    </div>
  )
}
