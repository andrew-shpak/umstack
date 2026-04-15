<script lang="ts">
  import '@umstack/core/css/card'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<div class="card-body">
  {#if children}{@render children()}{/if}
</div>
