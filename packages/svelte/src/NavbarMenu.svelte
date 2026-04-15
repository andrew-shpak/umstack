<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { Snippet } from 'svelte'

  interface Props {
    isOpen?: boolean
    children?: Snippet
  }

  let { isOpen, children }: Props = $props()
</script>

<div
  class="navbar-menu"
  role="menu"
  data-open={isOpen ? 'true' : undefined}
>
  {#if children}{@render children()}{/if}
</div>
