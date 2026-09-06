<script lang="ts">
  import { untrack } from 'svelte'
  import { Pagination } from '../src/pagination.js'
  import type { PaginationProps } from '../src/pagination.js'
  let { initial, custom = false }: { initial: PaginationProps; custom?: boolean } = $props()
  let options: PaginationProps = $state(untrack(() => ({ ...initial })))
  export function update(next: Partial<PaginationProps>) { options = { ...options, ...next } }
</script>

{#if custom}
  <Pagination {...options}>
    {#snippet item(item)}<strong>Chapter {item.page}</strong>{/snippet}
    {#snippet summary({ page, total })}{page} of {total}{/snippet}
  </Pagination>
{:else}
  <Pagination {...options} />
{/if}
