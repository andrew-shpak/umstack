import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { ValidationBehavior } from '@umstack/core'
import '@umstack/core/css/form'

export interface FormSetup {
  validationBehavior?: ValidationBehavior
  inline?: boolean
}

export interface FormProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLFormElement>
}

export function Form(handle: Handle, setup: FormSetup = {}) {
  let { validationBehavior = 'native', inline } = setup

  return ({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, class: className, children, mix }: FormProps) => (
    <form
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
      class={cls('form', className)}
      novalidate={validationBehavior !== 'native' || undefined}
      data-inline={inline ? 'true' : undefined}
      mix={mix}
    >
      {children}
    </form>
  )
}
