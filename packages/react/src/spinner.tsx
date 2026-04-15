import '@umstack/core/css/spinner'
import { cls } from '@umstack/core'
import type { SpinnerVariant, SemanticColor, Size } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface SpinnerProps {
  variant?: SpinnerVariant
  color?: SemanticColor
  size?: Size
  label?: string
  disableAnimation?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
}

export function Spinner({
  variant = 'default',
  color,
  size,
  label,
  disableAnimation,
  className,
  ref,
}: SpinnerProps) {
  const barClass = variant === 'wave' ? 'spinner-wave-bar' : 'spinner-dot'

  return (
    <div
      ref={ref}
      className={cls('spinner', className)}
      role="status"
      aria-label={label || 'Loading'}
      data-variant={variant !== 'default' ? variant : undefined}
      data-color={color}
      data-size={size}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {(variant === 'wave' || variant === 'dots') && (
        <>
          <span className={barClass} />
          <span className={barClass} />
          <span className={barClass} />
        </>
      )}
      {label && <span className="spinner-label">{label}</span>}
    </div>
  )
}
