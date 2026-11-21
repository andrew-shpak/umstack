<script lang="ts">
  import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '@umstack/svelte/alert-dialog'
  import { Drawer, DrawerBody, DrawerHeader } from '@umstack/svelte/drawer'
  import { Modal, ModalBody, ModalHeader } from '@umstack/svelte/modal'
  import type { ComponentProps } from 'svelte'

  type CloseDetails = Parameters<NonNullable<ComponentProps<typeof Modal>['onOpenChange']>>[1]

  let { kind }: { kind: 'modal' | 'drawer' | 'alert-dialog' } = $props()
  let open = $state(false)
  let result = $state('')
  let count = 0

  const variants = {
    modal: { Dialog: Modal, Header: ModalHeader, Body: ModalBody },
    drawer: { Dialog: Drawer, Header: DrawerHeader, Body: DrawerBody },
    'alert-dialog': { Dialog: AlertDialog, Header: AlertDialogHeading, Body: AlertDialogBody },
  }
  const variant = $derived(variants[kind])

  function reportClose(_: boolean, { reason, returnValue }: CloseDetails) {
    count++
    result = `${count}: ${reason}${returnValue ? ` (${returnValue})` : ''}`
  }
</script>

<button type="button" class="showcase__trigger" onclick={() => (open = true)}>Open Svelte dialog</button>

<variant.Dialog
  bind:open
  initialFocus="[data-dialog-close='cancel']"
  noDismiss={kind === 'alert-dialog'}
  disableAnimation
  onOpenChange={reportClose}
>
  <variant.Header>Review draft with Svelte</variant.Header>
  <variant.Body>
    <form method="dialog">
      <label>Comment <input name="comment" required /></label>
      <button type="button" data-dialog-close="cancel">Cancel draft review</button>
      <button type="submit" value="saved">Save draft</button>
    </form>
  </variant.Body>
</variant.Dialog>

<output aria-label="Svelte dialog result">{result}</output>
