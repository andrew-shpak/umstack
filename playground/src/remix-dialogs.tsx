import { createRoot, on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { Modal, ModalHeader, ModalBody } from '@umstack/remix/modal'
import { Drawer, DrawerHeader, DrawerBody } from '@umstack/remix/drawer'
import { AlertDialog, AlertDialogHeading, AlertDialogBody } from '@umstack/remix/alert-dialog'

type DialogKind = 'modal' | 'drawer' | 'alert-dialog'
function DialogExample(handle: Handle<{ kind: DialogKind }>) {
  const setup = handle.props

  const kind = setup.kind
  const Component = kind === 'modal' ? Modal : kind === 'drawer' ? Drawer : AlertDialog
  const Heading = kind === 'modal' ? ModalHeader : kind === 'drawer' ? DrawerHeader : AlertDialogHeading
  const Body = kind === 'modal' ? ModalBody : kind === 'drawer' ? DrawerBody : AlertDialogBody
  let open = false
  let allowClose = true
  let allowDismissal = kind !== 'alert-dialog'
  let nested = false
  let revision = 0
  let requests = 0
  let closes = 0
  let outcome = 'No close yet'
  let dialog: HTMLDialogElement | undefined
  const binding = ref((node: HTMLDialogElement) => { dialog = node })
  return () => {
    const renderedRevision = revision
    return (
      <div data-remix-dialog={kind}>
        <button type="button" class="showcase__trigger" mix={[on('click', () => { open = true; handle.update() })]}>Open Remix {kind}</button>
        <output class="remix-dialog-status" aria-live="polite">{`Requests: ${requests}; closed: ${closes}. ${outcome}`}</output>
        <Component id={`remix-${kind}`} open={open} size={revision ? 'lg' : 'sm'} disableAnimation
          dismissable={allowDismissal} keyboardDismissDisabled={!allowDismissal} initialFocus={`#remix-${kind}-cancel`}
          mix={[binding]} onOpenChange={next => { requests++; if (allowClose) open = next; handle.update() }}
          onClose={details => { closes++; outcome = `Revision ${renderedRevision}: ${details.reason}:${details.returnValue}`; handle.update() }}>
          <Heading>Remix {kind} confirmation</Heading>
          <Body>
            <p>{revision ? 'Updated instructions. Review the draft before saving.' : 'Review the draft before saving.'}</p>
            <form method="dialog">
              <label>Comment <input name="comment" required /></label>
              <div>
                <button id={`remix-${kind}-cancel`} type="button" data-dialog-close="cancel">Cancel</button>
                <button value="saved">Save</button>
              </div>
            </form>
            <label><input type="checkbox" checked={allowClose} mix={[on('change', event => { allowClose = (event.currentTarget as HTMLInputElement).checked; handle.update() })]} /> Allow closing</label>
            <label><input type="checkbox" checked={allowDismissal} mix={[on('change', event => { allowDismissal = (event.currentTarget as HTMLInputElement).checked; handle.update() })]} /> Allow backdrop and Escape dismissal</label>
            <button type="button" mix={[on('click', () => { revision++; handle.update() })]}>Update content</button>
            <button type="button" mix={[on('click', () => dialog?.close('native-result'))]}>Close with native API</button>
            <button type="button" mix={[on('click', () => { nested = true; handle.update() })]}>Open nested dialog</button>
            {nested && <Modal defaultOpen hideCloseButton disableAnimation initialFocus="#nested-done"
              onClose={() => { nested = false; handle.update() }}>
              <ModalHeader>Nested confirmation</ModalHeader>
              <ModalBody><p>This dialog initializes with defaultOpen.</p><button id="nested-done" type="button" data-dialog-close="done">Close nested dialog</button></ModalBody>
            </Modal>}
          </Body>
        </Component>
      </div>
    )
  }
}

export function mountRemixDialog(container: HTMLElement, kind: DialogKind): () => void {
  const root = createRoot(container)
  root.render(<DialogExample kind={kind} />)
  root.flush()
  return () => root.dispose()
}
