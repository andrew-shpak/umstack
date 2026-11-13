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

export function Counter(handle: Handle<CounterProps>) {
  let count = handle.props.initial ?? 0

  return () => (
    <div>
      <output aria-live="polite" aria-atomic="true">{count}</output>
      <button type="button" aria-label="Increase count"
        mix={[
          on('click', () => {
            count += handle.props.step ?? 1
            handle.update()
          }),
        ]}
      >
        +
      </button>
      <button type="button" aria-label="Decrease count"
        mix={[
          on('click', () => {
            count -= handle.props.step ?? 1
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

export function Toggle(handle: Handle<ToggleProps>) {
  let active = handle.props.defaultActive ?? false

  return () => (
    <button type="button" aria-pressed={active}
      mix={[
        on('click', () => {
          active = !active
          handle.props.onToggle?.(active)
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
