export interface RegistryEntry {
  name: string
  description: string
  files: { name: string; content: string }[]
  dependencies: string[]
}

export const registry: RegistryEntry[] = [
  {
    name: 'counter',
    description: 'An increment/decrement counter component',
    dependencies: ['@remix-run/component'],
    files: [
      {
        name: 'counter.tsx',
        content: `import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'

export interface CounterProps {
  initial?: number
  step?: number
}

export function Counter(handle: Handle, props: CounterProps) {
  let count = props.initial ?? 0
  let step = props.step ?? 1

  return () => (
    <div>
      <span>{count}</span>
      <button
        mix={[
          on('click', () => {
            count += step
            handle.update()
          }),
        ]}
      >
        +
      </button>
      <button
        mix={[
          on('click', () => {
            count -= step
            handle.update()
          }),
        ]}
      >
        -
      </button>
    </div>
  )
}
`,
      },
    ],
  },
  {
    name: 'toggle',
    description: 'A boolean toggle button component',
    dependencies: ['@remix-run/component'],
    files: [
      {
        name: 'toggle.tsx',
        content: `import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'

export interface ToggleProps {
  defaultActive?: boolean
  onToggle?: (active: boolean) => void
}

export function Toggle(handle: Handle, props: ToggleProps) {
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
`,
      },
    ],
  },
]
