<script lang="ts">
  import '@umstack/core/css/accordion'
  import type { AccordionVariant, SelectionMode } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: AccordionVariant
    selectionMode?: SelectionMode
    showDivider?: boolean
    compact?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    variant,
    selectionMode,
    showDivider,
    compact,
    disableAnimation,
    children,
  }: Props = $props()
</script>

<div
  class="accordion"
  data-variant={variant}
  data-show-divider={showDivider ? 'true' : undefined}
  data-compact={compact ? 'true' : undefined}
  data-disable-animation={disableAnimation ? '' : undefined}
>
  {#if children}{@render children()}{/if}
</div>
