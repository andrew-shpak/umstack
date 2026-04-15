<script lang="ts">
  import '@umstack/core/css/menu'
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

<div class="menu-section" role="group">
  {#if title}<div class="menu-section-title">{title}</div>{/if}
  {#if children}{@render children()}{/if}
</div>
