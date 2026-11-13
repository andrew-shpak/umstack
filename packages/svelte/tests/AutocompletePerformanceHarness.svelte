<script lang="ts">
  import { untrack } from 'svelte'
  import type { AutocompleteItem } from '@umstack/core'
  import Autocomplete from '../src/Autocomplete.svelte'

  interface Options {
    value?: string
    items?: AutocompleteItem[]
    disabled?: boolean
    onSelectionChange?: (value: string, label: string) => void
    onInputChange?: (value: string) => void
  }
  let { initial }: { initial: Options } = $props()
  let options = $state(untrack(() => ({ ...initial })))
  export function update(next: Partial<Options>) { options = { ...options, ...next } }
</script>

<Autocomplete {...options} />
