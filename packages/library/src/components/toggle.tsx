import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'

export interface ToggleProps {
  defaultActive?: boolean
  onToggle?: (active: boolean) => void
}

export function Toggle(handle: Handle, props: ToggleProps = {}) {
  let active = props.defaultActive ?? false

  return () => (
    <button
      mix={[
        on('click', () => {
          active = !active
          props.onToggle?.(active)
          handle.update()
        }),
      ]}
    >
      {active ? 'On' : 'Off'}
    </button>
  )
}
