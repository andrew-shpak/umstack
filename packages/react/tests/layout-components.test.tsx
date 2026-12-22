import { act, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, it } from 'vitest'
import { layoutComponentsContract } from '../../core/test-support/layout-components-contract.js'
import type { LayoutCallbacks } from '../../core/test-support/layout-components-contract.js'
import { AspectRatio, Container, Grid, Stack } from '../src/layout.js'
import { Timeline, TimelineItem } from '../src/timeline.js'
import { KeyValue, KeyValueItem } from '../src/key-value.js'
import { Banner } from '../src/banner.js'
import { FloatingAction } from '../src/floating-action.js'
import { SidebarNav, SidebarNavGroup } from '../src/sidebar-nav.js'
import { NavLink } from '../src/nav-link.js'

function LayoutDemo({ callbacks }: { callbacks: LayoutCallbacks }) {
  return (
    <div>
      <Stack direction="horizontal" gap={8} align="center" justify="between" wrap>
        <span>Item</span>
      </Stack>
      <Grid columns={3} gap="2rem">
        <span>Cell</span>
      </Grid>
      <Grid minItemWidth={240}>
        <span>Card</span>
      </Grid>
      <Container size="md">
        <AspectRatio ratio="4 / 3">
          <img src="/course.png" alt="Course cover" />
        </AspectRatio>
      </Container>
      <Timeline label="Course history">
        <TimelineItem title="Created" time="1 September" dateTime="2026-09-01">
          Draft saved
        </TimelineItem>
        <TimelineItem title="Review" color="primary" current />
      </Timeline>
      <KeyValue divided orientation="vertical">
        <KeyValueItem label="Credits">5</KeyValueItem>
      </KeyValue>
      <Banner
        label="Maintenance"
        color="warning"
        dismissible
        closeLabel="Hide notice"
        onDismiss={callbacks.onDismiss}
      >
        Offline tonight
      </Banner>
      <FloatingAction
        label="Add course"
        extended
        placement="bottom-start"
        onClick={callbacks.onAction}
        icon="+"
      />
      <FloatingAction label="Archive" disabled icon="x" />
      <SidebarNav label="Course sections">
        <SidebarNavGroup title="Settings" defaultOpen>
          <NavLink href="/roles" active>
            Roles
          </NavLink>
        </SidebarNavGroup>
      </SidebarNav>
    </div>
  )
}

const testGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
const runAct = async (fn: () => void | Promise<void>) => {
  testGlobal.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await act(fn)
  } finally {
    delete testGlobal.IS_REACT_ACT_ENVIRONMENT
  }
}

layoutComponentsContract('React', async (host, callbacks) => {
  const root = createRoot(host)
  await runAct(async () => {
    root.render(
      <StrictMode>
        <LayoutDemo callbacks={callbacks} />
      </StrictMode>,
    )
  })
  return {
    flush: () => runAct(async () => {
      await Promise.resolve()
    }),
    destroy: () => runAct(async () => {
      root.unmount()
    }),
  }
})

it('renders layout and application components via renderToString', () => {
  const html = renderToString(
    <LayoutDemo callbacks={{ onDismiss: () => {}, onAction: () => {} }} />,
  )
  expect(html).toContain('layout-stack')
  expect(html).toContain('role="list"')
  expect(html).toContain('role="region"')
  expect(html).toContain('sidebar-nav')
})
