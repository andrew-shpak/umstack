<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { AlertDialogSize, ModalPlacement, ModalBackdrop } from '@umstack/core/types'
  import { attachDialog, type DialogProps } from './dialog.svelte.js'

  interface Props extends DialogProps {
    size?: AlertDialogSize
    placement?: ModalPlacement
    backdrop?: ModalBackdrop
    noDismiss?: boolean
    noKeyboardDismiss?: boolean
    disableAnimation?: boolean
  }

  const id = $props.id()
  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    open = $bindable(false),
    initialFocus,
    restoreFocus,
    size = 'sm',
    placement = 'center',
    backdrop = 'opaque',
    noDismiss = false,
    noKeyboardDismiss = true,
    disableAnimation = false,
    children,
    onOpenChange,
  }: Props = $props()

  const bindDialog = attachDialog(id, 'alert-dialog', () => ({
    open,
    initialFocus,
    restoreFocus,
    label: ariaLabel,
    labelledBy: ariaLabelledby,
    describedBy: ariaDescribedby,
    dismissable: !noDismiss,
    keyboardDismissDisabled: noKeyboardDismiss,
    onRequestClose: (reason, returnValue) => {
      open = false
      onOpenChange?.(false, { reason, returnValue })
    },
  }))
</script>

<dialog
  {@attach bindDialog}
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
  aria-describedby={ariaDescribedby}
  class="alert-dialog"
  role="alertdialog"
  data-size={size}
  data-placement={placement}
  data-backdrop={backdrop}
  data-disable-animation={disableAnimation || undefined}
>
  {#if children}{@render children()}{/if}
</dialog>
