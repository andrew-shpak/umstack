<script lang="ts">
  import '@umstack/core/css/listbox'
  import type { Snippet } from 'svelte'

  interface Props {
    title?: string
    children?: Snippet
  }

  let {
    title,
    children,
  }: Props = $props()
</script>

<div class="listbox-section" role="group">
  {#if title}<div class="listbox-section-title">{title}</div>{/if}
  {#if children}{@render children()}{/if}
</div>
