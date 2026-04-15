<script lang="ts">
  import '@umstack/core/css/drawer'
  import { xIcon } from '@umstack/core'
  import type { DrawerSize, DrawerPlacement } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    open?: boolean
    placement?: DrawerPlacement
    size?: DrawerSize
    noDismiss?: boolean
    hideCloseButton?: boolean
    disableAnimation?: boolean
    children?: Snippet
    onOpenChange?: (open: boolean) => void
    onClose?: () => void
  }

  let {
    open = $bindable(false),
    placement = 'right',
    size,
    noDismiss = false,
    hideCloseButton = false,
    disableAnimation = false,
    children,
    onOpenChange,
    onClose,
  }: Props = $props()

  let dialogRef: HTMLDialogElement | undefined = $state(undefined)

  $effect(() => {
    if (!dialogRef) return
    if (open) {
      if (!dialogRef.open) {
        dialogRef.showModal()
      }
    } else {
      if (dialogRef.open) {
        dialogRef.close()
      }
    }
  })

  function handleCancel(event: Event) {
    event.preventDefault()
    if (!noDismiss) {
      open = false
      onOpenChange?.(false)
      onClose?.()
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (noDismiss) return
    if (event.target === dialogRef) {
      open = false
      onOpenChange?.(false)
      onClose?.()
    }
  }

  function closeDrawer() {
    open = false
    onOpenChange?.(false)
    onClose?.()
  }
</script>

<dialog
  bind:this={dialogRef}
  class="drawer"
  data-placement={placement}
  data-size={size}
  data-disable-animation={disableAnimation || undefined}
  oncancel={handleCancel}
  onclick={handleBackdropClick}
>
  {#if !hideCloseButton}
    <button
      type="button"
      class="drawer-close"
      aria-label="Close"
      onclick={closeDrawer}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
    </button>
  {/if}
  {#if children}{@render children()}{/if}
</dialog>
