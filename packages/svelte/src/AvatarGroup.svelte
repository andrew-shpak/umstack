<script lang="ts">
  import '@umstack/core/css/avatar'
  import type { Snippet } from 'svelte'

  interface Props {
    max?: number
    children?: Snippet
  }

  let { max, children }: Props = $props()
</script>

<div class="avatar-group">
  {#if children}{@render children()}{/if}
</div>
