/** @jsxImportSource @solidjs/web */
import { createSignal } from 'solid-js'
import { render } from '@solidjs/web'
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '@umstack/solid/alert-dialog'
import { Drawer, DrawerBody, DrawerHeader } from '@umstack/solid/drawer'
import { Modal, ModalBody, ModalHeader } from '@umstack/solid/modal'
import type { ModalProps } from '@umstack/solid/modal'

type DialogKind = 'modal' | 'drawer' | 'alert-dialog'

function Example(props: { kind: DialogKind }) {
  const [open, setOpen] = createSignal(false)
  const [allowDismissal, setAllowDismissal] = createSignal(true)
  const [result, setResult] = createSignal('')
  const title = 'Review course changes'
  const shared = {
    get open() { return open() },
    initialFocus: '.solid-dialog-cancel',
    onOpenChange(next, details) {
      if (details.reason !== 'action' && !allowDismissal()) {
        setResult('Dismissal declined')
        return
      }
      setResult(details.returnValue === 'save' ? 'Changes saved' : 'Changes discarded')
      setOpen(next)
    },
  } satisfies ModalProps
  const actions = () => (
    <form method="dialog">
      <label>Comment <input name="comment" required /></label>
      <button class="solid-dialog-cancel" type="button" data-dialog-close="cancel">Cancel</button>
      <button type="submit" value="save">Save changes</button>
    </form>
  )

  return (
    <div>
      <label>
        <input type="checkbox" checked={allowDismissal()} onChange={event => setAllowDismissal(event.currentTarget.checked)} />
        Accept dismissal requests
      </label>
      <button type="button" onClick={() => { setResult(''); setOpen(true) }}>Open Solid dialog</button>
      {props.kind === 'alert-dialog' ? (
        <AlertDialog {...shared} noDismiss noKeyboardDismiss>
          <AlertDialogHeading>{title}</AlertDialogHeading>
          <AlertDialogBody>{actions()}</AlertDialogBody>
        </AlertDialog>
      ) : props.kind === 'drawer' ? (
        <Drawer {...shared}>
          <DrawerHeader>{title}</DrawerHeader>
          <DrawerBody>{actions()}</DrawerBody>
        </Drawer>
      ) : (
        <Modal {...shared}>
          <ModalHeader>{title}</ModalHeader>
          <ModalBody>{actions()}</ModalBody>
        </Modal>
      )}
      <output aria-live="polite">{result()}</output>
    </div>
  )
}

export function mountSolidDialog(container: HTMLElement, kind: DialogKind): () => void {
  return render(() => <Example kind={kind} />, container)
}
