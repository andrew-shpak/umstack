import type { Handle } from '@remix-run/component'
import { AutocompleteView } from './autocomplete.js'
import type { AutocompleteFieldProps, AutocompleteSetup } from './autocomplete.js'

export interface MultiAutocompleteSetup extends AutocompleteSetup {}
export interface MultiAutocompleteProps extends AutocompleteFieldProps {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
}

export function MultiAutocomplete(handle: Handle<MultiAutocompleteProps & { setup?: MultiAutocompleteSetup }>) {
  const setup = handle.props.setup ?? {}

  return () => {
    const props = handle.props
    return <AutocompleteView {...props} setup={{ ...setup, multiple: true }}
    selectedKeys={props.value} defaultSelectedKeys={props.defaultValue} />
  }
}
