import type {
  ButtonVariant,
  Radius,
  SemanticColor,
  Shadow,
  Size,
} from './types.js'
export interface EmptyStateOptions {
  size?: 'default' | 'compact'
  variant?: 'framed' | 'unframed'
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  shadow?: Shadow
  disableAnimation?: boolean
}
export type StatTone = SemanticColor | 'blue' | 'green' | 'purple'
export type StatDirection = 'up' | 'down' | 'neutral'
export interface StatOptions {
  tone?: StatTone
  variant?: 'card' | 'metric' | 'panel'
  direction?: StatDirection
  accentValue?: boolean
  disableAnimation?: boolean
}
export const statDirectionLabels: Record<StatDirection, string> = {
  up: 'Increasing: ',
  down: 'Decreasing: ',
  neutral: 'Unchanged: ',
}
export const statDirectionSymbols: Record<StatDirection, string> = {
  up: '↑',
  down: '↓',
  neutral: '→',
}
export interface CopyButtonOptions {
  text: string
  label?: string
  pendingLabel?: string
  copiedLabel?: string
  errorLabel?: string
  disabled?: boolean
  title?: string
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  iconOnly?: boolean
  disableAnimation?: boolean
  resetDelay?: number
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}
export interface NavLinkOptions {
  href?: string
  active?: boolean
  disabled?: boolean
  title?: string
  ariaLabel?: string
  size?: Size
  disableAnimation?: boolean
}
export interface StepperItemOptions {
  value: string
  error?: boolean
  completed?: boolean
  disabled?: boolean
  panelId?: string
  ariaLabel?: string
}
