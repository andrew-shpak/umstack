import { omit } from 'solid-js'
import { AutocompleteView } from './autocomplete.js'
import type { AutocompleteFieldProps } from './autocomplete.js'

export interface MultiAutocompleteProps extends AutocompleteFieldProps {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
}

export function MultiAutocomplete(props: MultiAutocompleteProps) {
  const passthrough = omit(props, 'value', 'defaultValue')
  return (
    <AutocompleteView
      {...passthrough}
      multiple
      selectedKeys={props.value}
      defaultSelectedKeys={props.defaultValue}
    />
  )
}
