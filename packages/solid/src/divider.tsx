import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import { omit } from 'solid-js'

export interface DividerProps {
  orientation?: Orientation
  color?: 'primary' | 'secondary'
  class?: string
}

export function Divider(props: DividerProps) {
  const others = omit(props, 'orientation', 'color', 'class')

  return (
    <hr
      class={cls('divider', props.class)}
      role="separator"
      aria-orientation={props.orientation || 'horizontal'}
      data-orientation={props.orientation}
      data-color={props.color}
      {...others}
    />
  )
}
