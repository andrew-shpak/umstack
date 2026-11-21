import { createApp, h, ref } from 'vue'
import type { Component } from 'vue'
import { Modal, ModalBody, ModalHeader } from '@umstack/vue/modal'
import { Drawer, DrawerBody, DrawerHeader } from '@umstack/vue/drawer'
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '@umstack/vue/alert-dialog'

const dialogs = {
  modal: { Dialog: Modal, Body: ModalBody, Heading: ModalHeader },
  drawer: { Dialog: Drawer, Body: DrawerBody, Heading: DrawerHeader },
  'alert-dialog': { Dialog: AlertDialog, Body: AlertDialogBody, Heading: AlertDialogHeading },
}

export function mountVueDialog(container: HTMLElement, kind: keyof typeof dialogs): () => void {
  const { Dialog, Body, Heading } = dialogs[kind]
  const open = ref(false)
  const acceptClose = ref(true)
  const result = ref('')
  const cancelId = `vue-${kind}-cancel`
  const app = createApp({
    render: () => h('div', [
      h('button', {
        type: 'button',
        class: 'showcase__trigger',
        onClick: () => { open.value = true },
      }, `Open Vue ${kind}`),
      h('output', { 'aria-live': 'polite' }, result.value),
      h(Dialog as Component, {
        open: open.value,
        'onUpdate:open': (next: boolean | undefined) => {
          if (acceptClose.value) open.value = !!next
        },
        onClose: (event: Event) => {
          result.value = (event.currentTarget as HTMLDialogElement).returnValue
        },
        initialFocus: `#${cancelId}`,
        disableAnimation: true,
      }, {
        default: () => [
          h(Heading, {}, () => `Vue ${kind} confirmation`),
          h(Body, {}, () => [
            h('form', { method: 'dialog' }, [
              h('label', ['Comment ', h('input', { name: 'comment', required: true })]),
              h('div', [
                h('button', { id: cancelId, type: 'button', 'data-dialog-close': 'cancel' }, 'Cancel'),
                h('button', { type: 'submit', value: 'saved' }, 'Save'),
              ]),
            ]),
            h('label', [
              h('input', {
                type: 'checkbox',
                checked: acceptClose.value,
                onChange: (event: Event) => {
                  acceptClose.value = (event.target as HTMLInputElement).checked
                },
              }),
              ' Allow closing',
            ]),
            h('button', {
              type: 'button',
              onClick: () => container.querySelector('dialog')?.close('native-result'),
            }, 'Close with native API'),
          ]),
        ],
      }),
    ]),
  })
  app.mount(container)
  return () => app.unmount()
}
