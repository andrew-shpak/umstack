import '@angular/compiler'
import { createComponent, inputBinding, outputBinding, signal, twoWayBinding } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { UmAlertDialog } from '@umstack/angular/alert-dialog'
import { UmDrawer } from '@umstack/angular/drawer'
import { UmModal } from '@umstack/angular/modal'

const dialogs = {
  modal: { component: UmModal, label: 'Review course' },
  drawer: { component: UmDrawer, label: 'Course settings' },
  'alert-dialog': { component: UmAlertDialog, label: 'Confirm course changes' },
}

export async function mountAngularDialog(container: HTMLElement, kind: keyof typeof dialogs) {
  const app = await createApplication()
  const { component, label } = dialogs[kind]
  const open = signal(false)
  const host = document.createElement('div')
  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = 'showcase__trigger'
  trigger.textContent = 'Open Angular dialog'
  trigger.onclick = () => open.set(true)

  const heading = document.createElement('h2')
  heading.className = kind === 'alert-dialog' ? 'alert-dialog-heading' : `${kind}-header`
  heading.textContent = label
  const form = document.createElement('form')
  form.method = 'dialog'
  form.className = `${kind}-body`
  form.innerHTML = `<label>Comment <input name="comment" required></label>
    <button type="button" data-dialog-close="cancel">Cancel</button>
    <button type="submit" value="saved">Save course</button>`
  form.querySelector(kind === 'alert-dialog' ? '[data-dialog-close]' : 'input')!.setAttribute('autofocus', '')

  const result = document.createElement('output')
  result.setAttribute('aria-live', 'polite')
  const ref = createComponent<unknown>(component, {
    environmentInjector: app.injector,
    hostElement: host,
    projectableNodes: [[heading, form]],
    bindings: [
      twoWayBinding('open', open),
      inputBinding('noDismiss', () => kind === 'alert-dialog'),
      outputBinding<boolean>('openChange', (isOpen) => {
        if (!isOpen) result.textContent = 'Dialog closed'
      }),
    ],
  })
  container.append(trigger, host, result)
  app.attachView(ref.hostView)
  app.tick()
  return () => {
    ref.destroy()
    app.destroy()
    trigger.remove()
    host.remove()
    result.remove()
  }
}
