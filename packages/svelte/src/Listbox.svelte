<script lang="ts">
  import '@umstack/core/css/listbox'
  import type { Snippet } from 'svelte'

  interface Props {
    selectionMode?: 'single' | 'multiple'
    children?: Snippet
  }

  let {
    selectionMode,
    children,
  }: Props = $props()
</script>

<div
  class="listbox"
  role="listbox"
  aria-multiselectable={selectionMode === 'multiple' || undefined}
>
  {#if children}{@render children()}{/if}
</div>
