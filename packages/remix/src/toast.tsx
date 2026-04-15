import { on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/toast'

export interface ToastRegionSetup {
  placement?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
}

export interface ToastRegionProps {
  class?: string
  children?: RemixNode
}

export function ToastRegion(handle: Handle, setup: ToastRegionSetup = {}) {
  let { placement } = setup

  return ({ class: className, children }: ToastRegionProps) => (
    <div
      class={cls('toast-region', className)}
      data-placement={placement}
      aria-live="polite"
    >
      {children}
    </div>
  )
}

export interface ToastSetup {
  color?: string
  variant?: 'solid' | 'bordered' | 'flat' | 'faded'
  closeable?: boolean
}

export interface ToastProps {
  title?: RemixNode
  icon?: RemixNode
  onClose?: () => void
  class?: string
  children?: RemixNode
}

export function Toast(handle: Handle, setup: ToastSetup = {}) {
  let { color, variant, closeable } = setup

  return ({ title, icon, onClose, class: className, children }: ToastProps) => (
    <div
      class={cls('toast', className)}
      role="alert"
      data-variant={variant}
      data-color={color}
    >
      {icon && <span class="toast-icon">{icon}</span>}
      <div class="toast-body">
        {title && <div class="toast-title">{title}</div>}
        {children && <div class="toast-description">{children}</div>}
      </div>
      {closeable && (
        <button
          class="toast-close"
          aria-label="Dismiss"
          mix={onClose ? [on('click', onClose)] : undefined}
        >
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      )}
    </div>
  )
}
