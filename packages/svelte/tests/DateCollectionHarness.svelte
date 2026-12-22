<script lang="ts">
  import { untrack } from 'svelte'
  import { Calendar } from '../src/calendar.js'
  import { DateInput } from '../src/date-input.js'
  import { MultiAutocomplete } from '../src/multi-autocomplete.js'
  import type {
    CalendarContractProps,
    ContractComponents,
    DateInputContractProps,
    MultiAutocompleteContractProps,
  } from '../../core/test-support/date-collection-contract.js'

  let {
    kind,
    initial,
  }: {
    kind: keyof ContractComponents
    initial: ContractComponents[keyof ContractComponents]
  } = $props()

  let current = $state(untrack(() => initial))

  export function update(next: ContractComponents[keyof ContractComponents]) {
    current = next
  }
</script>

<form>
  {#if kind === 'calendar'}
    <Calendar {...current as CalendarContractProps} />
  {:else if kind === 'date-input'}
    <DateInput {...current as DateInputContractProps} />
  {:else}
    <MultiAutocomplete {...current as MultiAutocompleteContractProps} />
  {/if}
</form>
