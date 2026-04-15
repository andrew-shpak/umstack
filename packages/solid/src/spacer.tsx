import '@umstack/core/css/spacer'
import { cls } from '@umstack/core'
import { splitProps } from 'solid-js'

export interface SpacerProps {
  x?: string
  y?: string
  inline?: boolean
  class?: string
}

export function Spacer(props: SpacerProps) {
  const [local, others] = splitProps(props, ['x', 'y', 'inline', 'class'])

  return (
    <div
      class={cls('spacer', local.class)}
      style={{ '--spacer-x': local.x, '--spacer-y': local.y }}
      aria-hidden="true"
      {...(local.inline ? { 'data-inline': '' } : {})}
      {...others}
    />
  )
}
