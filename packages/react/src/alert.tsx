import '@umstack/core/css/alert'
import { cls, xIcon } from '@umstack/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core'
import { useState, useCallback, type ReactNode, type Ref } from 'react'

export interface AlertProps {
  variant?: AlertVariant
  color?: SemanticColor
  radius?: Radius
  title?: string
  icon?: ReactNode
  dismissible?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
  onDismiss?: () => void
}

export function Alert({
  variant = 'flat',
  color = 'default',
  radius,
  title,
  icon,
  dismissible = false,
  className,
  children,
  ref,
  onDismiss,
}: AlertProps) {
  const [dismissing, setDismissing] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  const handleDismiss = useCallback(() => {
    setDismissing(true)
  }, [])

  const handleAnimationEnd = useCallback(() => {
    if (dismissing) {
      setDismissed(true)
      setDismissing(false)
      onDismiss?.()
    }
  }, [dismissing, onDismiss])

  if (dismissed) return null

  return (
    <div
      ref={ref}
      className={cls('alert', className)}
      role="alert"
      data-variant={variant}
      data-color={color}
      data-radius={radius}
      data-dismissible={dismissible ? 'true' : undefined}
      data-dismissing={dismissing ? 'true' : undefined}
      onAnimationEnd={handleAnimationEnd}
    >
      {icon && <span className="alert-icon" aria-hidden="true">{icon}</span>}
      <div className="alert-body">
        {title && <div className="alert-title">{title}</div>}
        {children && <div className="alert-description">{children}</div>}
      </div>
      {dismissible && (
        <button
          type="button"
          className="alert-close"
          aria-label="Dismiss"
          onClick={handleDismiss}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
    </div>
  )
}
