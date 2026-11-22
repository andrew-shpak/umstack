function dialogExample({ component, components, title, body, footer, notes, alert = false }) {
  const heading = alert
    ? `<AlertDialogHeader>
      <AlertDialogIcon>!</AlertDialogIcon>
      <AlertDialogHeading>${title}</AlertDialogHeading>
    </AlertDialogHeader>`
    : `<${component}Header>${title}</${component}Header>`
  const content = `${heading}
    <${component}Body>${body}</${component}Body>
    <${component}Footer>
      <button id="dialog-cancel" type="button" data-dialog-close="cancel">${alert ? 'Keep draft' : 'Close'}</button>${footer ? `
      ${footer}` : ''}
    </${component}Footer>`
  const example = (button, dialog, parts = content) => `<div>
  <button type="button" aria-haspopup="dialog" ${button}>${alert ? 'Review removal' : `Open ${component.toLowerCase()}`}</button>
  <${component} ${dialog}>
    ${parts}
  </${component}>
</div>`
  const firstFocus = 'initialFocus="#dialog-cancel"'
  const explicitDismissal = alert ? ' noDismiss noKeyboardDismiss' : ''

  return {
    components,
    notes,
    markup: example('onClick={() => setOpen(true)}', `open={open} onOpenChange={setOpen} ${firstFocus}${explicitDismissal}`),
    variants: {
      web: example('id="dialog-open"', 'id="dialog-example" initial-focus="#dialog-cancel"'),
      remix: example("mix={[on('click', () => { open = true; handle.update() })]}", `open={open} onOpenChange={setOpen} ${firstFocus}`),
      vue: example('@click="open = true"', `v-model:open="open" ${firstFocus}${explicitDismissal}`),
      svelte: example('onclick={() => { open = true }}', `bind:open ${firstFocus}${explicitDismissal}`),
      solid: example('onClick={() => setOpen(true)}', `open={open()} onOpenChange={setOpen} ${firstFocus}${explicitDismissal}`),
      angular: example('(click)="open = true"', `[(open)]="open"${explicitDismissal}`, content.replace('id="dialog-cancel"', 'autofocus=""')),
    },
    variantSetup: {
      web: {
        body: `document.getElementById('dialog-open')?.addEventListener('click', () => {
  document.getElementById('dialog-example')?.setAttribute('open', '')
})`,
      },
      remix: {
        imports: ["import { on } from '@remix-run/component'"],
        body: `let open = false
function setOpen(next: boolean) {
  open = next
  handle.update()
}`,
      },
      react: { imports: ["import { useState } from 'react'"], body: 'const [open, setOpen] = useState(false)' },
      vue: { imports: ["import { ref } from 'vue'"], body: 'const open = ref(false)' },
      svelte: { body: 'let open = $state(false)' },
      solid: { imports: ["import { createSignal } from 'solid-js'"], body: 'const [open, setOpen] = createSignal(false)' },
      angular: { body: 'open = false' },
    },
  }
}

const popoverDetails = '<p>The enrollment deadline is Friday.</p>'
const dropdownItems = `<DropdownItem>View course</DropdownItem>
  <DropdownItem disabled>Archive course</DropdownItem>`

export const examples = [
  dialogExample({
    component: 'Modal',
    components: ['modal', 'modal-header', 'modal-body', 'modal-footer'],
    title: 'Enrollment details',
    body: 'Enrollment closes on Friday.',
    notes: 'Use the header and body for the native dialog’s accessible name and description. The opener receives focus again after dismissal when it remains connected.',
  }),
  dialogExample({
    component: 'Drawer',
    components: ['drawer', 'drawer-header', 'drawer-body', 'drawer-footer'],
    title: 'Course information',
    body: 'Two sections are available this term.',
    notes: 'Name the drawer through its header and keep its content and actions inside the body and footer. Controlled owners should accept a close request by updating visibility.',
  }),
  dialogExample({
    component: 'AlertDialog',
    components: ['alert-dialog', 'alert-dialog-header', 'alert-dialog-heading', 'alert-dialog-body', 'alert-dialog-footer', 'alert-dialog-icon'],
    title: 'Remove this draft?',
    body: 'Removing a draft permanently deletes its unsaved content.',
    footer: '<button type="button" data-dialog-close="remove">Remove draft</button>',
    notes: 'Focus the safer action first. This confirmation requires an explicit choice. Handle the action value through the adapter’s close API to apply changes in your application.',
    alert: true,
  }),
  {
    components: ['popover'],
    notes: 'Give the trigger a visible name. React and Solid accept an explicit accessible name on the popup. Use Modal for content that requires a named dialog in the other adapters. The Angular example uses the Web Component for trigger-driven opening. The Angular wrapper’s trigger only updates its visibility model.',
    markup: `<Popover trigger="Course details" aria-label="Course details">
  ${popoverDetails}
</Popover>`,
    variants: {
      web: `<Popover>
  <button slot="trigger" type="button">Course details</button>
  ${popoverDetails}
</Popover>`,
      remix: `<Popover trigger="Course details">
  ${popoverDetails}
</Popover>`,
      vue: `<Popover>
  <template #trigger>Course details</template>
  ${popoverDetails}
</Popover>`,
      svelte: `<Popover>
  {#snippet trigger()}Course details{/snippet}
  ${popoverDetails}
</Popover>`,
    },
    useWeb: ['angular'],
  },
  {
    components: ['dropdown', 'dropdown-item'],
    notes: 'Use a named trigger and keep each action in its own DropdownItem. Connect enabled items to application actions and use disabled for unavailable actions. The Angular example uses the Web Component for trigger-driven opening. The Angular wrapper’s trigger only updates its visibility model.',
    markup: `<Dropdown trigger="Course actions">
  ${dropdownItems}
</Dropdown>`,
    variants: {
      web: `<Dropdown>
  <button slot="trigger" type="button">Course actions</button>
  ${dropdownItems}
</Dropdown>`,
      vue: `<Dropdown>
  <template #trigger>Course actions</template>
  ${dropdownItems}
</Dropdown>`,
      svelte: `<Dropdown>
  {#snippet trigger()}Course actions{/snippet}
  ${dropdownItems}
</Dropdown>`,
    },
    useWeb: ['angular'],
  },
  {
    components: ['tooltip'],
    notes: 'Keep the trigger’s visible name. Tooltips supplement it and should contain brief, noninteractive guidance. The Angular example uses the Web Component because the published Angular Tooltip lacks metadata for its required content input.',
    markup: `<Tooltip content="Downloads a CSV file">
  <button type="button">Export roster</button>
</Tooltip>`,
    useWeb: ['angular'],
  },
  {
    components: ['toast', 'toast-region'],
    notes: 'Keep an announcement region mounted and add the notification after an operation completes. This example stays visible. If you offer dismissal in a framework adapter, handle removal in the owning component and return focus when an action inside the toast held it. The Angular example uses Web Components while the published Angular Toast and ToastRegion lack standalone declaration metadata.',
    markup: `<ToastRegion placement="bottom-right">
  <Toast title="Course saved" color="success" duration={0}>You can continue editing.</Toast>
</ToastRegion>`,
    variants: {
      web: `<ToastRegion placement="bottom-right" label="Course notifications">
  <Toast title="Course saved" color="success" description="You can continue editing." duration="0"></Toast>
</ToastRegion>`,
      remix: `<ToastRegion setup={{ placement: 'bottom-right' }} label="Course notifications">
  <Toast title="Course saved" setup={{ color: 'success' }} duration={0}>You can continue editing.</Toast>
</ToastRegion>`,
      vue: `<ToastRegion placement="bottom-right">
  <Toast color="success" duration={0}>
    <template #title>Course saved</template>
    You can continue editing.
  </Toast>
</ToastRegion>`,
      svelte: `<ToastRegion placement="bottom-right">
  <Toast color="success" duration={0}>
    {#snippet title()}Course saved{/snippet}
    You can continue editing.
  </Toast>
</ToastRegion>`,
    },
    useWeb: ['angular'],
  },
]
