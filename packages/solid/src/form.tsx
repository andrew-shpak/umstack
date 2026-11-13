import '@umstack/core/css/form'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import { cls } from '@umstack/core'
import type { ValidationBehavior } from '@umstack/core'

export interface FormProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  validationBehavior?: ValidationBehavior
  inline?: boolean
  onSubmit?: JSX.EventHandlerUnion<HTMLFormElement, SubmitEvent>
  onReset?: JSX.EventHandlerUnion<HTMLFormElement, Event>
  onInvalid?: JSX.EventHandlerUnion<HTMLFormElement, Event>
  class?: string
  ref?: (el: HTMLFormElement) => void
}

export function Form(props: FormProps) {
  const [local, rest] = splitProps(props, [
    'children', 'class', 'ref', 'validationBehavior', 'inline',
    'onSubmit', 'onReset', 'onInvalid',
  ])

  return (
    <form
      ref={local.ref}
      class={cls('form', local.class)}
      noValidate={local.validationBehavior !== undefined && local.validationBehavior !== 'native'}
      data-inline={local.inline ? 'true' : undefined}
      onSubmit={local.onSubmit}
      onReset={local.onReset}
      onInvalid={local.onInvalid}
      {...rest}
    >
      {local.children}
    </form>
  )
}
