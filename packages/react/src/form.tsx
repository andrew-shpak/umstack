import '@umstack/core/css/form'
import { cls } from '@umstack/core'
import type { ValidationBehavior } from '@umstack/core'
import type { FormEventHandler, ReactNode, Ref } from 'react'

export interface FormProps {
  validationBehavior?: ValidationBehavior
  inline?: boolean
  onSubmit?: FormEventHandler<HTMLFormElement>
  onReset?: FormEventHandler<HTMLFormElement>
  onInvalid?: FormEventHandler<HTMLFormElement>
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLFormElement>
}

export function Form({
  validationBehavior = 'native',
  inline,
  onSubmit,
  onReset,
  onInvalid,
  className,
  children,
  ref,
}: FormProps) {
  return (
    <form
      ref={ref}
      className={cls('form', className)}
      noValidate={validationBehavior !== 'native' || undefined}
      data-inline={inline ? 'true' : undefined}
      onSubmit={onSubmit}
      onReset={onReset}
      onInvalid={onInvalid}
    >
      {children}
    </form>
  )
}
