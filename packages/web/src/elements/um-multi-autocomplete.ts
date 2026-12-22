import { UmAutocompleteBase } from './autocomplete.js'

export class UmMultiAutocomplete extends UmAutocompleteBase {
  protected override get multiple() { return true }
  get value() { return this.selectedKeys }
  set value(value: readonly string[]) { this.selectedKeys = value }
}
