<script lang="ts">
  import { untrack } from 'svelte'
  import { Checkbox } from '../src/checkbox.js'
  import { CheckboxGroup } from '../src/checkbox-group.js'
  import type { CheckboxGroupTestOptions } from '../../core/test-support/checkbox-group-contract.js'
  let { initial }: { initial: CheckboxGroupTestOptions } = $props()
  let options: CheckboxGroupTestOptions = $state(untrack(() => ({ ...initial })))
  export function update(next: Partial<CheckboxGroupTestOptions>) { options = { ...options, ...next } }
</script>

<form novalidate={options.noValidate}>
  <CheckboxGroup {...options.group}>
    {#each options.items ?? [] as item (item.value)}
      <div><Checkbox {...item}><strong>{item.label ?? item.value}</strong></Checkbox></div>
    {/each}
    {#if options.nested}
      <CheckboxGroup name="inner" label="Inner" description="Inner help"><Checkbox value="a">Inner a</Checkbox></CheckboxGroup>
    {/if}
  </CheckboxGroup>
  <button type="submit">Submit</button><button type="reset">Reset</button>
</form>
