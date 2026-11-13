import type { Handle, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import '@umstack/core/css/divider'

export interface DividerSetup {
  orientation?: Orientation
  color?: 'primary' | 'secondary'
}

export interface DividerProps {
  class?: string
  mix?: MixValue<HTMLHRElement>
}

export function Divider(handle: Handle<DividerProps & { setup?: DividerSetup }>) {
  const setup = handle.props.setup ?? {}

  let { orientation, color } = setup

  return () => {
    const { class: className, mix } = handle.props
    return (
    <hr
      class={cls('divider', className)}
      data-orientation={orientation}
      data-color={color}
      role="separator"
      aria-orientation={orientation ?? 'horizontal'}
      mix={mix}
    />
  )
  }
}
