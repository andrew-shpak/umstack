<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { Snippet } from 'svelte'

  interface Props {
    justify?: 'start' | 'center' | 'end'
    children?: Snippet
  }

  let { justify, children }: Props = $props()
</script>

<div class="navbar-content" data-justify={justify}>
  {#if children}{@render children()}{/if}
</div>
