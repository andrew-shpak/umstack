import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { cls } from '@umstack/core'
import type { KeyValueItemOptions, KeyValueOptions } from '@umstack/core'
import '@umstack/core/css/key-value'

export interface KeyValueProps extends KeyValueOptions, HTMLAttributes<HTMLDListElement> {
  children?: ReactNode
  ref?: Ref<HTMLDListElement>
}

export function KeyValue({
  orientation,
  divided,
  className,
  children,
  ref,
  ...rest
}: KeyValueProps) {
  return (
    <dl
      ref={ref}
      {...rest}
      className={cls('key-value', className)}
      data-orientation={orientation}
      data-divided={divided ? '' : undefined}
    >
      {children}
    </dl>
  )
}

export interface KeyValueItemProps
  extends Omit<KeyValueItemOptions, 'label'>,
    HTMLAttributes<HTMLDivElement> {
  label: ReactNode
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function KeyValueItem({
  label,
  className,
  children,
  ref,
  ...rest
}: KeyValueItemProps) {
  return (
    <div ref={ref} {...rest} className={cls('key-value-item', className)}>
      <dt className="key-value-label">{label}</dt>
      <dd className="key-value-value">{children}</dd>
    </div>
  )
}
