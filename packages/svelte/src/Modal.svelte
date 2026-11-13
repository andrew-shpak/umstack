<script lang="ts">
  import '@umstack/core/css/modal'
  import { xIcon } from '@umstack/core'
  import type {
    ModalSize,
    ModalRadius,
    ModalPlacement,
    Shadow,
    ModalBackdrop,
    ModalScrollBehavior,
  } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    open?: boolean
    size?: ModalSize
    radius?: ModalRadius
    placement?: ModalPlacement
    shadow?: Shadow
    backdrop?: ModalBackdrop
    scrollBehavior?: ModalScrollBehavior
    noDismiss?: boolean
    noKeyboardDismiss?: boolean
    hideCloseButton?: boolean
    disableAnimation?: boolean
    children?: Snippet
    onOpenChange?: (open: boolean) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    open = $bindable(false),
    size,
    radius,
    placement = 'auto',
    shadow,
    backdrop = 'opaque',
    scrollBehavior,
    noDismiss = false,
    noKeyboardDismiss = false,
    hideCloseButton = false,
    disableAnimation = false,
    children,
    onOpenChange,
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

  function handleClose() {
    open = false
    onOpenChange?.(false)
  }

  function handleCancel(event: Event) {
    if (noKeyboardDismiss) {
      event.preventDefault()
      return
    }
    if (noDismiss) {
      event.preventDefault()
      return
    }
    open = false
    onOpenChange?.(false)
  }

  function handleBackdropClick(event: MouseEvent) {
    if (noDismiss) return
    if (event.target === dialogRef) {
      open = false
      onOpenChange?.(false)
    }
  }

  function closeModal() {
    open = false
    onOpenChange?.(false)
  }
</script>

<dialog
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  bind:this={dialogRef}
  class="modal"
  data-size={size}
  data-radius={radius}
  data-placement={placement}
  data-shadow={shadow}
  data-backdrop={backdrop}
  data-scroll-behavior={scrollBehavior}
  data-disable-animation={disableAnimation || undefined}
  data-has-close-button={!hideCloseButton ? 'true' : undefined}
  onclose={handleClose}
  oncancel={handleCancel}
  onclick={handleBackdropClick}
>
  {#if !hideCloseButton}
    <button
      type="button"
      class="modal-close-btn"
      aria-label="Close"
      onclick={closeModal}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
    </button>
  {/if}
  {#if children}{@render children()}{/if}
</dialog>
