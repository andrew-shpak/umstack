import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { navigationAttributes } from './navigation.js'
import type { NavigationProps } from './navigation.js'
import { cls } from '@umstack/core'
import type { ValidationBehavior } from '@umstack/core'
import '@umstack/core/css/form'

export interface FormSetup {
  validationBehavior?: ValidationBehavior
  inline?: boolean
}

export interface FormProps extends NavigationProps {
  action?: string
  method?: 'get' | 'post' | 'dialog'
  encType?: 'application/x-www-form-urlencoded' | 'multipart/form-data' | 'text/plain'
  target?: string
  name?: string
  autoComplete?: 'on' | 'off'

  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLFormElement>
}

export function Form(handle: Handle<FormProps & { setup?: FormSetup }>) {
  const setup = handle.props.setup ?? {}

  let { validationBehavior = 'native', inline } = setup

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, class: className, children, mix } = handle.props
    return (
    <form
      {...navigationAttributes(handle.props)}
      action={handle.props.action}
      method={handle.props.method}
      encType={handle.props.encType}
      target={handle.props.target}
      name={handle.props.name}
      autoComplete={handle.props.autoComplete}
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
}
