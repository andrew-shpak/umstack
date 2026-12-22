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

  // `toggle` does not bubble, so the root listens in the capture phase.
  function closeSiblings(event: Event & { currentTarget: HTMLElement }) {
    const opened = event.target
    const root = event.currentTarget
    if (selectionMode !== 'single' || !(opened instanceof HTMLDetailsElement) || !opened.open) return
    if (opened.closest('.accordion') !== root) return
    for (const item of root.querySelectorAll<HTMLDetailsElement>('.accordion-item')) {
      if (item !== opened && item.closest('.accordion') === root) item.open = false
    }
  }
</script>

<div
  class="accordion"
  data-variant={variant}
  data-show-divider={showDivider ? 'true' : undefined}
  data-compact={compact ? 'true' : undefined}
  data-disable-animation={disableAnimation ? '' : undefined}
  ontogglecapture={closeSiblings}
>
  {#if children}{@render children()}{/if}
</div>
