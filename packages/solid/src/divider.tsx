import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import { splitProps } from 'solid-js'

export interface DividerProps {
  orientation?: Orientation
  color?: 'primary' | 'secondary'
  class?: string
}

export function Divider(props: DividerProps) {
  const [local, others] = splitProps(props, ['orientation', 'color', 'class'])

  return (
    <hr
      class={cls('divider', local.class)}
      role="separator"
      aria-orientation={local.orientation || 'horizontal'}
      data-orientation={local.orientation}
      data-color={local.color}
      {...others}
    />
  )
}
