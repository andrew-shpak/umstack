import { useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { cls, xIcon } from '@umstack/core'
import type { BannerOptions } from '@umstack/core'
import '@umstack/core/css/banner'

export interface BannerProps extends BannerOptions, Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  actions?: ReactNode
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Banner({
  label,
  color,
  dismissible,
  closeLabel,
  onDismiss,
  actions,
  className,
  children,
  ref,
  'aria-label': ariaLabel,
  ...rest
}: BannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const dismissedRef = useRef(false)

  if (dismissed) return null

  const handleDismiss = () => {
    if (dismissedRef.current) return
    dismissedRef.current = true
    setDismissed(true)
    onDismiss?.()
  }

  return (
    <div
      ref={ref}
      {...rest}
      className={cls('banner', className)}
      role="region"
      aria-label={ariaLabel ?? label ?? 'Announcement'}
      data-color={color}
      data-dismissible={dismissible ? '' : undefined}
    >
      <div className="banner-content">{children}</div>
      {actions != null && <div className="banner-actions">{actions}</div>}
      {dismissible && (
        <button
          type="button"
          className="banner-close"
          aria-label={closeLabel ?? 'Dismiss'}
          onClick={handleDismiss}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={xIcon} />
          </svg>
        </button>
      )}
    </div>
  )
}
