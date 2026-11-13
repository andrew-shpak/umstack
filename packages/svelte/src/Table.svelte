<script lang="ts">
  import '@umstack/core/css/table'
  import type { TableLayout } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    striped?: boolean
    compact?: boolean
    stickyHeader?: boolean
    layout?: TableLayout
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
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
    <table
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby} class="table" data-layout={layout}>
      {#if children}{@render children()}{/if}
    </table>
  </div>
</div>
