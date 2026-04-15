import '@umstack/core/css/card'
import { cls } from '@umstack/core'
import type { CardRadius, Shadow } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface CardProps {
  radius?: CardRadius
  shadow?: Shadow
  fullWidth?: boolean
  hoverable?: boolean
  pressable?: boolean
  blurred?: boolean
  footerBlurred?: boolean
  disableAnimation?: boolean
  disabled?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Card({
  radius,
  shadow,
  fullWidth,
  hoverable,
  pressable,
  blurred,
  footerBlurred,
  disableAnimation,
  disabled,
  className,
  children,
  ref,
}: CardProps) {
  return (
    <div
      ref={ref}
      className={cls('card', className)}
      data-radius={radius}
      data-shadow={shadow}
      {...(fullWidth ? { 'data-full-width': '' } : {})}
      {...(hoverable ? { 'data-hoverable': '' } : {})}
      {...(pressable ? { 'data-pressable': '' } : {})}
      {...(blurred ? { 'data-blurred': '' } : {})}
      {...(footerBlurred ? { 'data-footer-blurred': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={disabled ? 'true' : undefined}
    >
      {children}
    </div>
  )
}

export interface CardHeaderProps {
  className?: string
  children?: ReactNode
}

export function CardHeader({ className, children }: CardHeaderProps) {
  return <header className={cls('card-header', className)}>{children}</header>
}

export interface CardBodyProps {
  className?: string
  children?: ReactNode
}

export function CardBody({ className, children }: CardBodyProps) {
  return <div className={cls('card-body', className)}>{children}</div>
}

export interface CardFooterProps {
  className?: string
  children?: ReactNode
}

export function CardFooter({ className, children }: CardFooterProps) {
  return <footer className={cls('card-footer', className)}>{children}</footer>
}
