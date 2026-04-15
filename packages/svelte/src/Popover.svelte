<script lang="ts">
  import '@umstack/core/css/popover'
  import type { PopoverPlacement } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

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
    open = $bindable(false),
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

  const resolvedId = propsId || `popover-${crypto.randomUUID().slice(0, 8)}`
  const controlled = open !== undefined

  $effect(() => {
    if (!popoverRef) return
    try {
      if (open && !popoverRef.matches(':popover-open')) {
        popoverRef.showPopover()
      } else if (!open && popoverRef.matches(':popover-open')) {
        popoverRef.hidePopover()
      }
    } catch {}
  })

  function handleTriggerClick(e: Event) {
    if (!controlled) return
    e.preventDefault()
    open = !open
    onOpenChange?.(open)
  }

  function handleToggle(e: Event) {
    const toggleEvent = e as ToggleEvent
    const nextOpen = toggleEvent.newState === 'open'
    open = nextOpen
    onOpenChange?.(nextOpen)
  }
</script>

{#if trigger}
  <button
    type="button"
    class="popover-trigger"
    popovertarget={!controlled ? resolvedId : undefined}
    aria-controls={resolvedId}
    aria-haspopup={role}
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
