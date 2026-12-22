import { createContext } from 'react'
import type { CheckboxGroupSnapshot } from '@umstack/core'

export interface ReactCheckboxGroupContextValue {
  readonly snapshot: CheckboxGroupSnapshot
  select: (value: string, checked: boolean) => void
  reportInvalid: () => void
  register: (sync: (snapshot?: CheckboxGroupSnapshot) => void) => () => void
}

export const CheckboxGroupContext = createContext<ReactCheckboxGroupContextValue | null>(null)
