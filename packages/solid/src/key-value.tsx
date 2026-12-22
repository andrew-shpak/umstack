import { omit } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { KeyValueItemOptions, KeyValueOptions } from '@umstack/core'
import '@umstack/core/css/key-value'

export interface KeyValueProps extends KeyValueOptions, Omit<JSX.HTMLAttributes<HTMLDListElement>, 'children'> {
  children?: JSX.Element
}

export function KeyValue(props: KeyValueProps) {
  const rest = omit(props, 'orientation', 'divided', 'class', 'children')
  return (
    <dl
      {...rest}
      class={['key-value', props.class]}
      data-orientation={props.orientation}
      data-divided={props.divided ? '' : undefined}
    >
      {props.children}
    </dl>
  )
}

export interface KeyValueItemProps extends KeyValueItemOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
}

export function KeyValueItem(props: KeyValueItemProps) {
  const rest = omit(props, 'label', 'class', 'children')
  return (
    <div {...rest} class={['key-value-item', props.class]}>
      <dt class="key-value-label">{props.label}</dt>
      <dd class="key-value-value">{props.children}</dd>
    </div>
  )
}
