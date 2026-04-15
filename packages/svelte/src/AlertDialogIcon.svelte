<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { SemanticColor } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    status?: SemanticColor
    children?: Snippet
  }

  let { status = 'default', children }: Props = $props()
</script>

<div class="alert-dialog-icon" data-status={status} aria-hidden="true">
  {#if children}{@render children()}{/if}
</div>
