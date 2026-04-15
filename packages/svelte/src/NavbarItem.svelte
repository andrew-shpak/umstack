<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { Snippet } from 'svelte'

  interface Props {
    active?: boolean
    children?: Snippet
  }

  let { active, children }: Props = $props()
</script>

<div class="navbar-item" data-active={active ? 'true' : undefined}>
  {#if children}{@render children()}{/if}
</div>
