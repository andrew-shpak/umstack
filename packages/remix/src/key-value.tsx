import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { KeyValueItemOptions, KeyValueOptions } from '@umstack/core'
import '@umstack/core/css/key-value'

export interface KeyValueProps extends KeyValueOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDListElement>
}

export function KeyValue(handle: Handle<KeyValueProps>) {
  return () => {
    const props = handle.props
    return (
      <dl
        class={cls('key-value', props.class)}
        data-orientation={props.orientation}
        data-divided={props.divided ? '' : undefined}
        mix={props.mix}
      >
        {props.children}
      </dl>
    )
  }
}

export interface KeyValueItemProps extends KeyValueItemOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function KeyValueItem(handle: Handle<KeyValueItemProps>) {
  return () => {
    const props = handle.props
    return (
      <div class={cls('key-value-item', props.class)} mix={props.mix}>
        <dt class="key-value-label">{props.label}</dt>
        <dd class="key-value-value">{props.children}</dd>
      </div>
    )
  }
}
