<script lang="ts">
  import '@umstack/core/css/table'
  import type { TableLayout } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    striped?: boolean
    compact?: boolean
    stickyHeader?: boolean
    layout?: TableLayout
    children?: Snippet
  }

  let {
    striped,
    compact,
    stickyHeader,
    layout,
    children,
  }: Props = $props()
</script>

<div
  class="table-root"
  data-striped={striped ? 'true' : undefined}
  data-compact={compact ? 'true' : undefined}
  data-sticky-header={stickyHeader ? 'true' : undefined}
>
  <div class="table-wrapper">
    <table class="table" data-layout={layout}>
      {#if children}{@render children()}{/if}
    </table>
  </div>
</div>
