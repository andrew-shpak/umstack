<script lang="ts">
  import '@umstack/core/css/table'
  import type { Snippet } from 'svelte'

  interface Props {
    pinned?: 'left' | 'right'
    sortable?: boolean
    sortDirection?: 'asc' | 'desc'
    width?: string | number
    colSpan?: number
    children?: Snippet
  }

  let {
    pinned,
    sortable,
    sortDirection,
    width,
    colSpan,
    children,
  }: Props = $props()

  let style = $derived(
    width !== undefined
      ? `width:${typeof width === 'number' ? `${width}px` : width}`
      : undefined
  )
</script>

<th
  class="table-column-header"
  scope="col"
  colspan={colSpan}
  {style}
  data-pinned={pinned}
  data-sortable={sortable ? '' : undefined}
  data-sort-direction={sortDirection}
>
  {#if children}{@render children()}{/if}
</th>
