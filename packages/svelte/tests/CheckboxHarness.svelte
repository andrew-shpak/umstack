<script lang="ts">
  import { untrack } from 'svelte'
  import { Checkbox } from '../src/checkbox.js'
  import type { CheckboxProps } from '../src/checkbox.js'
  let { initial }: { initial: CheckboxProps } = $props()
  let options = $state(untrack(() => ({ ...initial })))
  let checked = $state<boolean | undefined>(undefined)
  export function update(next: Partial<CheckboxProps>) { options = { ...options, ...next } }
  export function setChecked(value: boolean) { checked = value }
  export function getChecked() { return checked }
</script>

<form>
  <Checkbox {...options} bind:checked>
    Accept
    {#snippet icon()}<span>Custom icon</span>{/snippet}
  </Checkbox>
</form>
<output>{checked === undefined ? 'unset' : String(checked)}</output>
