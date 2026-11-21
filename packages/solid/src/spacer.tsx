import '@umstack/core/css/spacer'
import { cls } from '@umstack/core'
import { omit } from 'solid-js'

export interface SpacerProps {
  x?: string
  y?: string
  inline?: boolean
  class?: string
}

export function Spacer(props: SpacerProps) {
  const others = omit(props, 'x', 'y', 'inline', 'class')

  return (
    <div
      class={cls('spacer', props.class)}
      style={{ '--spacer-x': props.x, '--spacer-y': props.y }}
      aria-hidden="true"
      {...(props.inline ? { 'data-inline': '' } : {})}
      {...others}
    />
  )
}
