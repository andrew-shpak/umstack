import type { Handle, MixValue } from '@remix-run/component'
import { cls, cssLength } from '@umstack/core'
import '@umstack/core/css/spacer'

export interface SpacerSetup {
  inline?: boolean
}

export interface SpacerProps {
  x?: string | number
  y?: string | number
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function Spacer(handle: Handle<SpacerProps & { setup?: SpacerSetup }>) {
  const setup = handle.props.setup ?? {}

  let { inline } = setup

  return () => {
    const { x, y, class: className, mix } = handle.props
    return (
    <div
      class={cls('spacer', className)}
      style={{ '--spacer-x': cssLength(x), '--spacer-y': cssLength(y) } as any}
      {...(inline && { 'data-inline': '' })}
      aria-hidden="true"
      mix={mix}
    />
  )
  }
}
