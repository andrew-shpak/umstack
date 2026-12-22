import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { layoutComponentsContract } from '../../core/test-support/layout-components-contract.js'
import type { LayoutCallbacks } from '../../core/test-support/layout-components-contract.js'
import { UmAspectRatio, UmContainer, UmGrid, UmStack } from '../dist/layout.js'
import { UmTimeline, UmTimelineItem } from '../dist/timeline.js'
import { UmKeyValue, UmKeyValueItem } from '../dist/key-value.js'
import { UmBanner } from '../dist/banner.js'
import { UmFloatingAction } from '../dist/floating-action.js'
import { UmSidebarNav, UmSidebarNavGroup } from '../dist/sidebar-nav.js'
import { UmNavLink } from '../dist/nav-link.js'

layoutComponentsContract('Angular', async (host, callbacks: LayoutCallbacks) => {
  class LayoutExample {
    onDismiss(): void {
      callbacks.onDismiss()
    }
    onAction(): void {
      callbacks.onAction()
    }
  }

  Component({
    standalone: true,
    imports: [
      UmStack,
      UmGrid,
      UmContainer,
      UmAspectRatio,
      UmTimeline,
      UmTimelineItem,
      UmKeyValue,
      UmKeyValueItem,
      UmBanner,
      UmFloatingAction,
      UmSidebarNav,
      UmSidebarNavGroup,
      UmNavLink,
    ],
    template: `
      <um-stack direction="horizontal" [gap]="8" align="center" justify="between" [wrap]="true">
        <span>Child</span>
      </um-stack>
      <um-grid [columns]="3" gap="2rem"><span>A</span></um-grid>
      <um-grid [minItemWidth]="240"><span>B</span></um-grid>
      <um-container size="md">Content</um-container>
      <um-aspect-ratio ratio="4 / 3"><img alt="Preview" /></um-aspect-ratio>
      <ol um-timeline label="Course history">
        <li um-timeline-item title="Created" time="1 September" dateTime="2026-09-01">Draft saved</li>
        <li um-timeline-item title="Review" color="primary" [current]="true"></li>
      </ol>
      <dl um-key-value [divided]="true" orientation="vertical">
        <div um-key-value-item label="Credits">5</div>
      </dl>
      <um-banner
        label="Maintenance"
        color="warning"
        [dismissible]="true"
        closeLabel="Hide notice"
        (dismiss)="onDismiss()"
      >Offline tonight</um-banner>
      <um-floating-action
        label="Add course"
        [extended]="true"
        placement="bottom-start"
        (action)="onAction()"
      ><span icon>+</span></um-floating-action>
      <um-floating-action
        label="Archive"
        [disabled]="true"
        (action)="onAction()"
      ><span icon>x</span></um-floating-action>
      <um-sidebar-nav label="Course sections">
        <um-sidebar-nav-group title="Settings" [defaultOpen]="true">
          <um-nav-link href="/roles" [active]="true">Roles</um-nav-link>
        </um-sidebar-nav-group>
      </um-sidebar-nav>
    `,
  })(LayoutExample)

  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const ref = createComponent(LayoutExample, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  return {
    async flush() {
      app.tick()
      await Promise.resolve()
      app.tick()
    },
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})
