<script lang="ts">
  import type { DialogCloseDetails } from '@umstack/core'
  import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '../src/alert-dialog.js'
  import { Drawer, DrawerBody, DrawerHeader } from '../src/drawer.js'
  import { Modal, ModalBody, ModalHeader } from '../src/modal.js'

  interface Props {
    kind: 'modal' | 'drawer' | 'alert-dialog'
    onOpenChange: (open: boolean, details: DialogCloseDetails) => void
    onClose: (details: DialogCloseDetails) => void
  }

  let { kind, onOpenChange, onClose }: Props = $props()
  let open = $state(false)
  let noDismiss = $state(false)
  let label = $state<string>()

  const variants = {
    modal: { Dialog: Modal, Header: ModalHeader, Body: ModalBody },
    drawer: { Dialog: Drawer, Header: DrawerHeader, Body: DrawerBody },
    'alert-dialog': { Dialog: AlertDialog, Header: AlertDialogHeading, Body: AlertDialogBody },
  }
  const variant = $derived(variants[kind])

  export function setOpen(next: boolean) {
    open = next
  }
  export function setLabel(next?: string) {
    label = next
  }
  export function disableDismiss() {
    noDismiss = true
  }
</script>

<button type="button" onclick={() => (open = true)}>Open dialog</button>
{#snippet content()}
  <variant.Header>Review draft</variant.Header>
  <variant.Body>
    <form method="dialog">
      <label>Comment <input required /></label>
      <button type="button" data-dialog-close="cancel">Cancel</button>
      <button type="submit" value="saved">Save</button>
    </form>
  </variant.Body>
{/snippet}

{#if kind === 'drawer'}
  <Drawer bind:open aria-label={label} initialFocus="[data-dialog-close='cancel']" {noDismiss} {onOpenChange} {onClose}>
    {@render content()}
  </Drawer>
{:else}
  <variant.Dialog bind:open aria-label={label} initialFocus="[data-dialog-close='cancel']" {noDismiss} {onOpenChange}>
    {@render content()}
  </variant.Dialog>
{/if}
<output>{open ? 'open' : 'closed'}</output>
