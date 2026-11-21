import '@umstack/core/css/code'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'

export interface CodeProps extends ParentProps {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  class?: string
}

export function Code(props: CodeProps) {
  const others = omit(props,
    'color',
    'size',
    'radius',
    'class',
    'children'
  )

  return (
    <code
      class={cls('code', props.class)}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      {...others}
    >
      {props.children}
    </code>
  )
}
