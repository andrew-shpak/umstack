<script lang="ts">
  import '@umstack/core/css/dropdown'
  import type { Snippet } from 'svelte'

  interface Props {
    open?: boolean
    defaultOpen?: boolean
    disableAnimation?: boolean
    trigger?: Snippet
    children?: Snippet
    onOpenChange?: (open: boolean) => void
  }

  let {
    defaultOpen = false,
    open = $bindable(defaultOpen),
    disableAnimation = false,
    trigger,
    children,
    onOpenChange,
  }: Props = $props()

  let menuRef: HTMLElement | undefined = $state(undefined)

  const id = `dropdown-${crypto.randomUUID().slice(0, 8)}`
  const triggerId = `${id}-trigger`
  const controlled = open !== undefined

  $effect(() => {
    if (!menuRef) return
    try {
      if (open && !menuRef.matches(':popover-open')) {
        menuRef.showPopover()
      } else if (!open && menuRef.matches(':popover-open')) {
        menuRef.hidePopover()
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
    id={triggerId}
    type="button"
    class="dropdown-trigger"
    popovertarget={!controlled ? id : undefined}
    aria-controls={id}
    aria-haspopup="menu"
    aria-expanded={controlled ? Boolean(open) : undefined}
    onclick={handleTriggerClick}
  >
    {@render trigger()}
  </button>
{/if}
<div
  bind:this={menuRef}
  {id}
  class="dropdown"
  popover={controlled ? 'manual' : 'auto'}
  role="menu"
  aria-labelledby={triggerId}
  data-disable-animation={disableAnimation || undefined}
  ontoggle={handleToggle}
>
  {#if children}{@render children()}{/if}
</div>
