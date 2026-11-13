export { default as SearchInput } from './SearchInput.vue'
import type SearchInputComponent from './SearchInput.vue'
export type SearchInputProps = InstanceType<
  typeof SearchInputComponent
>['$props']
