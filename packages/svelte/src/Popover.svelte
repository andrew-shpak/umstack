<script lang="ts">
  import '@umstack/core/css/popover'
  import type { PopoverPlacement } from '@umstack/core/types'
  import { untrack, type Snippet } from 'svelte'

  interface Props {
    id?: string
    open?: boolean
    defaultOpen?: boolean
    placement?: PopoverPlacement
    showArrow?: boolean
    role?: 'dialog' | 'menu' | 'listbox' | 'tooltip' | 'alertdialog' | 'tree'
    disableAnimation?: boolean
    trigger?: Snippet
    children?: Snippet
    onOpenChange?: (open: boolean) => void
  }

  let {
    id: propsId,
    open = $bindable(),
    defaultOpen = false,
    placement = 'bottom',
    showArrow = false,
    role = 'dialog',
    disableAnimation = false,
    trigger,
    children,
    onOpenChange,
  }: Props = $props()

  let popoverRef: HTMLElement | undefined = $state(undefined)

  const generatedId = $props.id()
  const resolvedId = $derived(propsId || generatedId)
  const controlled = untrack(() => open !== undefined)
  const triggerHasPopup = $derived(
    role === 'dialog' || role === 'menu' || role === 'listbox' || role === 'tree'
      ? role
      : role === 'alertdialog'
        ? 'dialog'
        : undefined)

  $effect(() => {
    if (!popoverRef) return
    try {
      if ((open ?? defaultOpen) && !popoverRef.matches(':popover-open')) {
        popoverRef.showPopover()
      } else if (!(open ?? defaultOpen) && popoverRef.matches(':popover-open')) {
        popoverRef.hidePopover()
      }
    } catch {}
  })

  function handleTriggerClick(e: Event) {
    if (!controlled) return
    e.preventDefault()
    open = !open
  }

  function handleToggle(e: Event) {
    const toggleEvent = e as ToggleEvent
    const nextOpen = toggleEvent.newState === 'open'
    if (controlled) open = nextOpen
    onOpenChange?.(nextOpen)
  }
</script>

{#if trigger}
  <button
    type="button"
    class="popover-trigger"
    popovertarget={!controlled ? resolvedId : undefined}
    aria-controls={resolvedId}
    aria-haspopup={triggerHasPopup}
    aria-expanded={controlled ? Boolean(open) : undefined}
    onclick={handleTriggerClick}
  >
    {@render trigger()}
  </button>
{/if}
<div
  bind:this={popoverRef}
  id={resolvedId}
  class="popover"
  popover={controlled ? 'manual' : 'auto'}
  {role}
  data-placement={placement}
  data-disable-animation={disableAnimation || undefined}
  ontoggle={handleToggle}
>
  {#if showArrow}<span class="popover-arrow" aria-hidden="true"></span>{/if}
  {#if children}{@render children()}{/if}
</div>
