<script lang="ts">
  import '@umstack/core/css/table'
  import type { Snippet } from 'svelte'

  interface Props {
    pinned?: 'left' | 'right'
    colSpan?: number
    children?: Snippet
  }

  let { pinned, colSpan, children }: Props = $props()
</script>

<td
  class="table-cell"
  colspan={colSpan}
  data-pinned={pinned}
>
  {#if children}{@render children()}{/if}
</td>
