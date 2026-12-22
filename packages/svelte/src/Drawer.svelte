<script lang="ts">
  import '@umstack/core/css/drawer'
  import { xIcon } from '@umstack/core'
  import type { DialogCloseDetails } from '@umstack/core'
  import type { DrawerSize, DrawerPlacement } from '@umstack/core/types'
  import { attachDialog, type DialogProps } from './dialog.svelte.js'

  interface Props extends DialogProps {
    placement?: DrawerPlacement
    size?: DrawerSize
    noDismiss?: boolean
    hideCloseButton?: boolean
    disableAnimation?: boolean
    onClose?: (details: DialogCloseDetails) => void
  }

  const id = $props.id()
  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    open = $bindable(false),
    initialFocus,
    restoreFocus,
    placement = 'right',
    size,
    noDismiss = false,
    hideCloseButton = false,
    disableAnimation = false,
    children,
    onOpenChange,
    onClose,
  }: Props = $props()

  const bindDialog = attachDialog(id, 'drawer', () => ({
    open,
    initialFocus,
    restoreFocus,
    label: ariaLabel,
    labelledBy: ariaLabelledby,
    describedBy: ariaDescribedby,
    dismissable: !noDismiss,
    keyboardDismissDisabled: noDismiss,
    onRequestClose: (reason, returnValue) => {
      open = false
      onOpenChange?.(false, { reason, returnValue })
    },
    onClose: (reason, returnValue) => {
      if (reason !== 'programmatic') onClose?.({ reason, returnValue })
    },
  }))
</script>

<dialog
  {@attach bindDialog}
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
  aria-describedby={ariaDescribedby}
  class="drawer"
  data-placement={placement}
  data-size={size}
  data-disable-animation={disableAnimation || undefined}
>
  {#if !hideCloseButton}
    <button
      type="button"
      class="drawer-close"
      aria-label="Close"
      data-dialog-close
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
    </button>
  {/if}
  {#if children}{@render children()}{/if}
</dialog>
