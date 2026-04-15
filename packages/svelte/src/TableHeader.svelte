<script lang="ts">
  import '@umstack/core/css/table'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<thead class="table-header">
  {#if children}{@render children()}{/if}
</thead>
