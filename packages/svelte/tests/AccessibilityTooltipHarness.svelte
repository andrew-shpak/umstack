<script lang="ts">
  import Tooltip from '../src/Tooltip.svelte'
  let { disabled = false }: { disabled?: boolean } = $props()
</script>
<Tooltip content="Extra help" isDisabled={disabled}>
  <button aria-describedby="help">Save</button>
</Tooltip>
