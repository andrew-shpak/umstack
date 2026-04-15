<script lang="ts">
  import '@umstack/core/css/table'
  import type { Snippet } from 'svelte'

  interface Props {
    selected?: boolean
    disabled?: boolean
    children?: Snippet
  }

  let { selected, disabled, children }: Props = $props()
</script>

<tr
  class="table-row"
  data-selected={selected ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
>
  {#if children}{@render children()}{/if}
</tr>
