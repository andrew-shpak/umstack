import type { Handle } from '@remix-run/component'
import { AutocompleteView } from './autocomplete.js'
import type { AutocompleteFieldProps, AutocompleteSetup } from './autocomplete.js'

export interface MultiAutocompleteSetup extends AutocompleteSetup {}
export interface MultiAutocompleteProps extends AutocompleteFieldProps {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
}

export function MultiAutocomplete(handle: Handle, setup: MultiAutocompleteSetup = {}) {
  return (props: MultiAutocompleteProps) => <AutocompleteView setup={{ ...setup, multiple: true }} {...props}
    selectedKeys={props.value} defaultSelectedKeys={props.defaultValue} />
}
