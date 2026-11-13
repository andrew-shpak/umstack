<script lang="ts">
  import { untrack, type ComponentProps } from 'svelte'
  import Switch from '../src/Switch.svelte'
  type SwitchProps = ComponentProps<typeof Switch>
  let { initial }: { initial: SwitchProps } = $props()
  let options = $state(untrack(() => ({ ...initial })))
  let checked = $state<boolean | undefined>(untrack(() => initial.checked))
  export function update(next: Partial<SwitchProps>) { options = { ...options, ...next } }
  export function setChecked(value: boolean) { checked = value }
  export function getChecked() { return checked }
</script>

<form>
  <Switch {...options} bind:checked>Updates</Switch>
</form>
<output>{checked === undefined ? 'unset' : String(checked)}</output>
