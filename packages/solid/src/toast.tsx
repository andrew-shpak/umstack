import '@umstack/core/css/toast'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'

export interface ToastRegionProps extends ParentProps {
  placement?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
  class?: string
  ref?: (el: HTMLDivElement) => void
}

const TOAST_REGION_LOCAL_KEYS = [
  'children', 'class', 'ref', 'placement',
] as const

export function ToastRegion(props: ToastRegionProps) {
  const [local, rest] = splitProps(props, [...TOAST_REGION_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `toast-region ${local.class}` : 'toast-region'}
      data-placement={local.placement}
      aria-live="polite"
      {...rest}
    >
      {local.children}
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
  const [local, rest] = splitProps(props, [...TOAST_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `toast ${local.class}` : 'toast'}
      role="alert"
      data-variant={local.variant}
      data-color={local.color}
      data-exiting={local.exiting ? 'true' : undefined}
      {...rest}
    >
      {local.icon && <span class="toast-icon">{local.icon}</span>}
      <div class="toast-body">
        {local.title && <div class="toast-title">{local.title}</div>}
        {local.children && <div class="toast-description">{local.children}</div>}
      </div>
      {local.closeable && (
        <button
          class="toast-close"
          aria-label="Dismiss"
          onClick={local.onClose}
        >
          <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      )}
      {local.duration !== undefined && local.duration > 0 && (
        <div
          class="toast-progress"
          style={{ '--toast-duration': `${local.duration}ms` }}
        />
      )}
    </div>
  )
}
