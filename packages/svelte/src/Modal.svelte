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
  import { attachDialog, type DialogProps } from './dialog.svelte.js'

  interface Props extends DialogProps {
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
  }

  const id = $props.id()
  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    open = $bindable(false),
    initialFocus,
    restoreFocus,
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

  const bindDialog = attachDialog(id, 'modal', () => ({
    open,
    initialFocus,
    restoreFocus,
    label: ariaLabel,
    labelledBy: ariaLabelledby,
    describedBy: ariaDescribedby,
    dismissable: !noDismiss,
    keyboardDismissDisabled: noDismiss || noKeyboardDismiss,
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
  class="modal"
  data-size={size}
  data-radius={radius}
  data-placement={placement}
  data-shadow={shadow}
  data-backdrop={backdrop}
  data-scroll-behavior={scrollBehavior}
  data-disable-animation={disableAnimation || undefined}
  data-has-close-button={!hideCloseButton ? 'true' : undefined}
>
  {#if !hideCloseButton}
    <button
      type="button"
      class="modal-close-btn"
      aria-label="Close"
      data-dialog-close
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
    </button>
  {/if}
  {#if children}{@render children()}{/if}
</dialog>
