<script lang="ts">
  import '@umstack/core/css/scroll-shadow'
  import type { Orientation, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'
  import { onMount } from 'svelte'

  interface Props {
    size?: Size
    orientation?: Orientation
    hideScrollBar?: boolean
    children?: Snippet
  }

  let {
    size,
    orientation = 'vertical',
    hideScrollBar,
    children,
  }: Props = $props()

  let scrollState = $state<string | undefined>(undefined)
  let containerEl: HTMLDivElement | undefined

  function updateScroll() {
    const el = containerEl
    if (!el) return

    const isVertical = orientation === 'vertical'
    let atStart: boolean
    let atEnd: boolean

    if (isVertical) {
      atStart = el.scrollTop <= 1
      atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
    } else {
      atStart = el.scrollLeft <= 1
      atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    }

    if (atStart && atEnd) {
      scrollState = undefined
    } else if (atStart) {
      scrollState = 'end'
    } else if (atEnd) {
      scrollState = 'start'
    } else {
      scrollState = 'both'
    }
  }

  onMount(() => {
    updateScroll()
  })
</script>

<div
  bind:this={containerEl}
  class="scroll-shadow"
  data-size={size}
  data-orientation={orientation}
  data-scroll={scrollState}
  data-hide-scrollbar={hideScrollBar ? '' : undefined}
  onscroll={updateScroll}
>
  {#if children}{@render children()}{/if}
</div>
