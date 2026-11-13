import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/code'

export interface CodeSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
}

export interface CodeProps {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export function Code(handle: Handle<CodeProps & { setup?: CodeSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, size, radius } = setup

  return () => {
    const { class: className, children, mix } = handle.props
    return (
    <code
      class={cls('code', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      mix={mix}
    >
      {children}
    </code>
  )
  }
}
