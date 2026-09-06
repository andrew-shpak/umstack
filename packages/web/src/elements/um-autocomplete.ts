import { UmAutocompleteBase } from './autocomplete.js'

export class UmAutocomplete extends UmAutocompleteBase {
  get value() { return this.selectedKeys[0] ?? '' }
  set value(value: string) { this.selectedKeys = value ? [value] : [] }
}
