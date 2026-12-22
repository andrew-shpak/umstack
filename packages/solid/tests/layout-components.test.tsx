import { flush } from 'solid-js'
import { render } from '@solidjs/web'
import { describe, expect, it, vi } from 'vitest'
import { layoutComponentsContract } from '../../core/test-support/layout-components-contract.js'
import { AspectRatio, Container, Grid, Stack } from '../src/layout.js'
import { Timeline, TimelineItem } from '../src/timeline.js'
import { KeyValue, KeyValueItem } from '../src/key-value.js'
import { Banner } from '../src/banner.js'
import { FloatingAction } from '../src/floating-action.js'
import { SidebarNav, SidebarNavGroup } from '../src/sidebar-nav.js'
import { NavLink } from '../src/nav-link.js'

layoutComponentsContract('Solid', (host, callbacks) => ({
  destroy: render(() => (
    <div>
      <Stack direction="horizontal" gap={8} align="center" justify="between" wrap>
        <span>Item</span>
      </Stack>
      <Grid columns={3} gap="2rem">
        <div>Cell</div>
      </Grid>
      <Grid minItemWidth={240}>
        <div>Card</div>
      </Grid>
      <Container size="md">
        <p>Body</p>
      </Container>
      <AspectRatio ratio="4 / 3">
        <img src="about:blank" alt="Preview" />
      </AspectRatio>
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
          <NavLink href="/roles" active>Roles</NavLink>
        </SidebarNavGroup>
      </SidebarNav>
    </div>
  ), host),
  flush: async () => {
    flush()
    await Promise.resolve()
    flush()
  },
}))

describe('Solid layout and application components specifics', () => {
  it('resolves JSX children and slots once', () => {
    const timelineChild = vi.fn(() => <span>Note</span>)
    const bannerAction = vi.fn(() => <button type="button">Undo</button>)
    const fabIcon = vi.fn(() => <span>+</span>)
    const host = document.createElement('div')
    document.body.append(host)
    const dispose = render(() => (
      <div>
        <Timeline label="Steps">
          <TimelineItem title="One">{timelineChild()}</TimelineItem>
        </Timeline>
        <Banner actions={bannerAction()}>Notice</Banner>
        <FloatingAction label="Add" icon={fabIcon()} />
      </div>
    ), host)
    try {
      flush()
      expect(timelineChild).toHaveBeenCalledTimes(1)
      expect(bannerAction).toHaveBeenCalledTimes(1)
      expect(fabIcon).toHaveBeenCalledTimes(1)
    } finally {
      dispose()
      host.remove()
    }
  })
})
