import '@umstack/core/css/toast'
import { cls } from '@umstack/core'
import type { SemanticColor, ToastVariant, ToastPlacement } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface ToastRegionProps {
  placement?: ToastPlacement
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function ToastRegion({
  placement,
  className,
  children,
  ref,
}: ToastRegionProps) {
  return (
    <div
      ref={ref}
      className={cls('toast-region', className)}
      data-placement={placement}
      aria-live="polite"
    >
      {children}
    </div>
  )
}

export interface ToastProps {
  title?: ReactNode
  icon?: ReactNode
  color?: SemanticColor
  variant?: ToastVariant
  closeable?: boolean
  exiting?: boolean
  duration?: number
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
  onClose?: () => void
}

export function Toast({
  title,
  icon,
  color,
  variant,
  closeable,
  exiting,
  duration,
  className,
  children,
  ref,
  onClose,
}: ToastProps) {
  return (
    <div
      ref={ref}
      className={cls('toast', className)}
      role="alert"
      data-variant={variant}
      data-color={color}
      data-exiting={exiting ? 'true' : undefined}
    >
      {icon && <span className="toast-icon" aria-hidden="true">{icon}</span>}
      <div className="toast-body">
        {title && <div className="toast-title">{title}</div>}
        {children && <div className="toast-description">{children}</div>}
      </div>
      {closeable && (
        <button
          type="button"
          className="toast-close"
          aria-label="Dismiss"
          onClick={onClose}
        >
          <svg
            aria-hidden="true"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      )}
      {duration !== undefined && duration > 0 && (
        <div
          className="toast-progress"
          style={{ '--toast-duration': `${duration}ms` } as React.CSSProperties}
        />
      )}
    </div>
  )
}
