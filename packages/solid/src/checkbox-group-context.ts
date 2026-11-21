import { createContext } from 'solid-js'
import type { CheckboxGroupBinding } from '@umstack/core'

export const CheckboxGroupContext = createContext<CheckboxGroupBinding | null>(null)
