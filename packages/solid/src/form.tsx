import '@umstack/core/css/form'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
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
  const rest = omit(props,
    'children', 'class', 'ref', 'validationBehavior', 'inline',
    'onSubmit', 'onReset', 'onInvalid'
  )

  return (
    <form
      ref={props.ref}
      class={cls('form', props.class)}
      novalidate={props.validationBehavior !== undefined && props.validationBehavior !== 'native'}
      data-inline={props.inline ? 'true' : undefined}
      onSubmit={props.onSubmit}
      onReset={props.onReset}
      onInvalid={props.onInvalid}
      {...rest}
    >
      {props.children}
    </form>
  )
}
