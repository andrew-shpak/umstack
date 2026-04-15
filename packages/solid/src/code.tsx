import '@umstack/core/css/code'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, type ParentProps } from 'solid-js'

export interface CodeProps extends ParentProps {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  class?: string
}

export function Code(props: CodeProps) {
  const [local, others] = splitProps(props, [
    'color',
    'size',
    'radius',
    'class',
    'children',
  ])

  return (
    <code
      class={cls('code', local.class)}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      {...others}
    >
      {local.children}
    </code>
  )
}
