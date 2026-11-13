<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { AlertDialogSize, ModalPlacement, ModalBackdrop } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    open?: boolean
    size?: AlertDialogSize
    placement?: ModalPlacement
    backdrop?: ModalBackdrop
    noDismiss?: boolean
    noKeyboardDismiss?: boolean
    disableAnimation?: boolean
    children?: Snippet
    onOpenChange?: (open: boolean) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    open = $bindable(false),
    size = 'sm',
    placement = 'center',
    backdrop = 'opaque',
    noDismiss = false,
    noKeyboardDismiss = true,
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

  function handleCancel(event: Event) {
    event.preventDefault()
    if (!noKeyboardDismiss) {
      open = false
      onOpenChange?.(false)
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (noDismiss) return
    if (event.target === dialogRef) {
      open = false
      onOpenChange?.(false)
    }
  }
</script>

<dialog
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  bind:this={dialogRef}
  class="alert-dialog"
  role="alertdialog"
  data-size={size}
  data-placement={placement}
  data-backdrop={backdrop}
  data-disable-animation={disableAnimation || undefined}
  oncancel={handleCancel}
  onclick={handleBackdropClick}
>
  {#if children}{@render children()}{/if}
</dialog>
