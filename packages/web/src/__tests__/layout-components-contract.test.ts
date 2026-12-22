import '../register.js'
import { layoutComponentsContract } from '../../../core/test-support/layout-components-contract.js'

layoutComponentsContract('Web', (host, { onDismiss, onAction }) => {
  host.innerHTML = `
    <um-stack direction="horizontal" gap="8" align="center" justify="between" wrap>
      <span>Item</span>
    </um-stack>
    <um-grid columns="3" gap="2rem"><span>A</span></um-grid>
    <um-grid min-item-width="240"><span>B</span></um-grid>
    <um-container size="md"><span>Content</span></um-container>
    <um-aspect-ratio ratio="4 / 3"><img alt="Cover" src="cover.png"></um-aspect-ratio>
    <um-timeline label="Course history">
      <um-timeline-item title="Created" time="1 September" date-time="2026-09-01">Draft saved</um-timeline-item>
      <um-timeline-item title="Review" color="primary" current></um-timeline-item>
    </um-timeline>
    <um-key-value divided orientation="vertical">
      <um-key-value-item label="Credits">5</um-key-value-item>
    </um-key-value>
    <um-banner label="Maintenance" color="warning" dismissible close-label="Hide notice">Offline tonight</um-banner>
    <um-floating-action label="Add course" extended placement="bottom-start"><span slot="icon">+</span></um-floating-action>
    <um-floating-action label="Archive" disabled><span slot="icon">x</span></um-floating-action>
    <um-sidebar-nav label="Course sections">
      <um-sidebar-nav-group title="Settings" default-open>
        <um-nav-link href="/roles" active>Roles</um-nav-link>
      </um-sidebar-nav-group>
    </um-sidebar-nav>
  `

  const banner = host.querySelector('um-banner')!
  const [add, archive] = host.querySelectorAll('um-floating-action')
  banner.addEventListener('um-dismiss', () => onDismiss())
  add!.addEventListener('click', () => onAction())
  archive!.addEventListener('click', () => onAction())

  return {
    async flush() {
      await Promise.resolve()
      await Promise.resolve()
    },
    destroy() {
      host.replaceChildren()
    },
  }
})
