/** @jsxImportSource react */
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '@umstack/react/alert-dialog'
import { Drawer, DrawerBody, DrawerHeader } from '@umstack/react/drawer'
import { Modal, ModalBody, ModalHeader } from '@umstack/react/modal'
import { useState, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import type { DialogCloseDetails, DialogProps } from '@umstack/react'

type DialogKind = 'modal' | 'drawer' | 'alert-dialog'

const slots = {
  modal: { Heading: ModalHeader, Body: ModalBody },
  drawer: { Heading: DrawerHeader, Body: DrawerBody },
  'alert-dialog': { Heading: AlertDialogHeading, Body: AlertDialogBody },
}

function ReactDialogExample({ kind }: { kind: DialogKind }) {
  const [open, setOpen] = useState(false)
  const [allowClose, setAllowClose] = useState(true)
  const [dismissable, setDismissable] = useState(kind !== 'alert-dialog')
  const [request, setRequest] = useState('')
  const [result, setResult] = useState('')
  const { Heading, Body } = slots[kind]
  const cancelId = `react-${kind}-cancel`
  const props: DialogProps = {
    open,
    dismissable,
    keyboardDismissDisabled: !dismissable,
    disableAnimation: true,
    initialFocus: `#${cancelId}`,
    onOpenChange(next, details) {
      setRequest(`Requested ${details.reason}: ${details.returnValue}`)
      if (allowClose) setOpen(next)
    },
    children: (
      <>
        <Heading>React {kind} confirmation</Heading>
        <Body>
          <p>Review the draft before saving.</p>
          <form method="dialog">
            <label>Comment <input name="comment" required /></label>
            <div>
              <button id={cancelId} type="button" data-dialog-close="cancel">Cancel</button>
              <button value="saved">Save</button>
            </div>
          </form>
          <label><input type="checkbox" checked={allowClose} onChange={event => setAllowClose(event.currentTarget.checked)} /> Allow closing</label>
          <label><input type="checkbox" checked={dismissable} onChange={event => setDismissable(event.currentTarget.checked)} /> Allow backdrop and Escape dismissal</label>
        </Body>
      </>
    ),
  }
  const onClose = (details: DialogCloseDetails) => setResult(`Closed ${details.reason}: ${details.returnValue}`)

  return (
    <div>
      <button type="button" className="showcase__trigger" onClick={() => setOpen(true)}>Open React {kind}</button>
      {kind === 'modal' ? <Modal {...props} hideCloseButton onClose={onClose} />
        : kind === 'drawer' ? <Drawer {...props} hideCloseButton onAfterClose={onClose} />
        : <AlertDialog {...props} onClose={onClose} />}
      <output aria-label="Close request">{request}</output>
      <output aria-label="Close result">{result}</output>
    </div>
  )
}

export function mountReactDialog(container: HTMLElement, kind: DialogKind): () => void {
  const root = createRoot(container)
  root.render(<StrictMode><ReactDialogExample kind={kind} /></StrictMode>)
  return () => root.unmount()
}
