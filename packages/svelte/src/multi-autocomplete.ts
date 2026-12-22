import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type {
  AutocompleteItem,
  AutocompleteOptions,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
} from '@umstack/core'

export interface MultiAutocompleteProps
  extends
    Omit<AutocompleteOptions, 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange'>,
    Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color' | keyof AutocompleteOptions> {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  value?: readonly string[]
  defaultValue?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
  placeholder?: string
  description?: string
  emptyContent?: string
  loadingContent?: string
  startContent?: Snippet
  endContent?: Snippet
  selectorIcon?: Snippet
  clearIcon?: Snippet
  renderItem?: Snippet<[AutocompleteItem, boolean]>
  renderTag?: Snippet<[AutocompleteItem]>
}

export { default as MultiAutocomplete } from './MultiAutocomplete.svelte'
export type { AutocompleteItem, AutocompleteOptions, AutocompleteRow, AutocompleteWindow } from '@umstack/core'
