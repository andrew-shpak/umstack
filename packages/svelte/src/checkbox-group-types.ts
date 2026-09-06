import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type { CheckboxGroupConfiguration } from '@umstack/core'

export interface CheckboxGroupProps extends CheckboxGroupConfiguration, Omit<HTMLAttributes<HTMLFieldSetElement>, 'children' | keyof CheckboxGroupConfiguration> {
  children?: Snippet
  onValueChange?: (value: string[]) => void
}
