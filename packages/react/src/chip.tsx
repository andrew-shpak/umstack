import '@umstack/core/css/chip'
import { cls, xIcon } from '@umstack/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface ChipProps {
  variant?: ChipVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  onClose?: () => void
  avatar?: ReactNode
  startContent?: ReactNode
  endContent?: ReactNode
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLSpanElement>
}

export function Chip({
  variant,
  color,
  size,
  radius,
  disabled,
  onClose,
  avatar,
  startContent,
  endContent,
  className,
  children,
  ref,
}: ChipProps) {
  const text = typeof children === 'string' ? children : ''
  const isOneChar = text.length === 1
  const isCloseable = !!onClose
  const isDot = variant === 'dot'

  return (
    <span
      ref={ref}
      className={cls('chip', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      data-disabled={disabled ? 'true' : undefined}
      {...(isOneChar ? { 'data-one-char': '' } : {})}
      {...(isCloseable ? { 'data-closeable': '' } : {})}
    >
      {isDot && <span className="chip-dot" aria-hidden="true" />}
      {avatar && <span className="chip-avatar">{avatar}</span>}
      {startContent}
      <span className="chip-content">{children}</span>
      {endContent}
      {isCloseable && (
        <button
          type="button"
          className="chip-close"
          aria-label="Close"
          disabled={disabled}
          onClick={onClose}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
    </span>
  )
}
