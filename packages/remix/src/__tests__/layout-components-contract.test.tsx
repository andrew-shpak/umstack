import { createRoot, on } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { layoutComponentsContract } from '../../../core/test-support/layout-components-contract.js'
import { AspectRatio, Container, Grid, Stack } from '../layout.js'
import { Timeline, TimelineItem } from '../timeline.js'
import { KeyValue, KeyValueItem } from '../key-value.js'
import { Banner } from '../banner.js'
import { FloatingAction } from '../floating-action.js'
import { SidebarNav, SidebarNavGroup } from '../sidebar-nav.js'
import { NavLink } from '../nav-link.js'

layoutComponentsContract('Remix', (host, callbacks) => {
  const root = createRoot(host)
  root.render(
    <div>
      <Stack direction="horizontal" gap={8} align="center" justify="between" wrap>
        <span>Item</span>
      </Stack>
      <Grid columns={3} gap="2rem">
        <span>Cell</span>
      </Grid>
      <Grid minItemWidth={240}>
        <span>Fluid</span>
      </Grid>
      <Container size="md">
        <span>Content</span>
      </Container>
      <AspectRatio ratio="4 / 3">
        <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="Sample" />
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
        icon="+"
        onClick={callbacks.onAction}
      />
      <FloatingAction label="Archive" disabled icon="x" onClick={callbacks.onAction} />
      <SidebarNav label="Course sections">
        <SidebarNavGroup title="Settings" defaultOpen>
          <NavLink href="/roles" active>Roles</NavLink>
        </SidebarNavGroup>
      </SidebarNav>
    </div>,
  )
  root.flush()
  return {
    flush: async () => { await Promise.resolve(); root.flush() },
    destroy: () => root.dispose(),
  }
})

describe('Remix layout and application components specifics', () => {
  let root: ReturnType<typeof createRoot> | undefined
  afterEach(() => {
    root?.dispose()
    root = undefined
    document.body.replaceChildren()
  })

  it('forwards class and mix and reads latest callbacks on re-render', () => {
    const host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)

    const mixClick = vi.fn()
    const firstDismiss = vi.fn()
    const latestDismiss = vi.fn()
    const firstAction = vi.fn()
    const latestAction = vi.fn()

    root.render(
      <Stack class="custom-stack" mix={on('click', mixClick)}>
        <Banner dismissible onDismiss={firstDismiss}>Notice</Banner>
        <FloatingAction label="Create" icon="+" onClick={firstAction} />
        <SidebarNav label="Menu">
          <SidebarNavGroup title="General" defaultOpen>
            <NavLink href="/home">Home</NavLink>
          </SidebarNavGroup>
        </SidebarNav>
      </Stack>,
    )
    root.flush()

    const stack = host.querySelector<HTMLElement>('.layout-stack')!
    expect(stack.classList.contains('custom-stack')).toBe(true)
    stack.click()
    expect(mixClick).toHaveBeenCalledOnce()

    // User closes the details group natively; parent re-render must not re-open it.
    const details = host.querySelector<HTMLDetailsElement>('details.sidebar-nav-group')!
    expect(details.open).toBe(true)
    details.open = false
    details.dispatchEvent(new Event('toggle'))

    root.render(
      <Stack class="custom-stack" mix={on('click', mixClick)}>
        <Banner dismissible onDismiss={latestDismiss}>Updated notice</Banner>
        <FloatingAction label="Create" icon="+" onClick={latestAction} />
        <SidebarNav label="Menu">
          <SidebarNavGroup title="General" defaultOpen>
            <NavLink href="/home">Home</NavLink>
          </SidebarNavGroup>
        </SidebarNav>
      </Stack>,
    )
    root.flush()

    expect(details.open).toBe(false)

    host.querySelector<HTMLButtonElement>('.floating-action')!.click()
    expect(firstAction).not.toHaveBeenCalled()
    expect(latestAction).toHaveBeenCalledOnce()

    host.querySelector<HTMLButtonElement>('.banner-close')!.click()
    root.flush()
    expect(firstDismiss).not.toHaveBeenCalled()
    expect(latestDismiss).toHaveBeenCalledOnce()
    expect(host.querySelector('.banner')).toBeNull()
  })
})
