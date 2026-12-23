<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { clampPage, pageCount, paginationControls, paginationKeyTarget, paginationTarget } from '@umstack/core'
  import type { PaginationProps } from './pagination-types.js'
  import '@umstack/core/css/pagination'

  let { total: totalProp, page: pageProp, defaultPage, siblings, boundaries, dotsJump, disabled, showControls, loop, compact,
    size, color, radius, label = 'Pagination', getItemAriaLabel, classNames, onPageChange, item: itemContent, summary,
    class: className, onkeydown, ...rest }: PaginationProps = $props()
  let value = $state(untrack(() => defaultPage ?? 1))
  let nav: HTMLElement | undefined = $state()
  const total = $derived(pageCount(totalProp))
  const page = $derived(clampPage(pageProp ?? value, total))
  const controls = $derived(paginationControls({ total, page, siblings, boundaries, dotsJump, disabled, showControls, loop, compact, getItemAriaLabel }))

  function focusCurrent() {
    const target = nav?.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)')
      ?? nav?.querySelector<HTMLButtonElement>('button:not(:disabled)')
    target?.focus()
  }

  $effect.pre(() => {
    // Capture focus before a changed window or mode removes/disables the active button.
    controls; compact
    const element = nav
    const focused = element?.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined
    if (focused) void tick().then(() => {
      if (element?.isConnected && (!element.contains(focused) || focused.matches(':disabled'))
        && (document.activeElement === document.body || document.activeElement === focused)) focusCurrent()
    })
  })

  async function select(target: number, focus = false) {
    if (disabled) return
    const next = paginationTarget(target, total, loop)
    if (next !== page) {
      if (pageProp === undefined) value = next
      onPageChange?.(next)
    }
    if (focus) { await tick(); if (nav?.isConnected) focusCurrent() }
  }

  function handleKeydown(event: KeyboardEvent & { currentTarget: EventTarget & HTMLElement }) {
    onkeydown?.(event)
    if (disabled || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    const next = paginationKeyTarget(event.key, page, total, getComputedStyle(nav!).direction === 'rtl')
    if (next === undefined) return
    event.preventDefault()
    void select(next, true)
  }
</script>

<nav {...rest} bind:this={nav} class={['pagination', classNames?.base, className]} aria-label={rest['aria-label'] ?? label}
  data-size={size} data-color={color} data-radius={radius} onkeydown={handleKeydown}>
  {#each controls as item (item.value)}
    {#if compact && item.value === 'next'}
      <span class={['pagination-summary', classNames?.summary]} aria-live="polite" aria-atomic="true">
        {#if summary}{@render summary({ page, total })}{:else}{page} / {total}{/if}
      </span>
    {/if}
    <button type="button" class={['pagination-item', classNames?.item, item.value === 'previous' ? classNames?.previous : item.value === 'next' ? classNames?.next : undefined]}
      data-control={item.value} aria-label={item.label} aria-current={item.selected ? 'page' : undefined}
      disabled={item.disabled} onclick={() => select(item.page)}>
      {#if itemContent}{@render itemContent(item)}{:else}<span class={{ 'pagination-chevron': item.value === 'previous' || item.value === 'next' }}>{item.text}</span>{/if}
    </button>
  {/each}
</nav>
