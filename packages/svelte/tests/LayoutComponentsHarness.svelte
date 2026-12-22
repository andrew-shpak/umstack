<script lang="ts">
  import type { LayoutCallbacks } from '../../core/test-support/layout-components-contract.js'
  import { AspectRatio, Container, Grid, Stack } from '../src/layout.js'
  import { Timeline, TimelineItem } from '../src/timeline.js'
  import { KeyValue, KeyValueItem } from '../src/key-value.js'
  import { Banner } from '../src/banner.js'
  import { FloatingAction } from '../src/floating-action.js'
  import { SidebarNav, SidebarNavGroup } from '../src/sidebar-nav.js'
  import { NavLink } from '../src/nav-link.js'

  let { onDismiss, onAction }: LayoutCallbacks = $props()
</script>

<Stack direction="horizontal" gap={8} align="center" justify="between" wrap>
  <span>Item</span>
</Stack>
<Grid columns={3} gap="2rem"><span>Fixed</span></Grid>
<Grid minItemWidth={240}><span>Fluid</span></Grid>
<Container size="md"><span>Contained</span></Container>
<AspectRatio ratio="4 / 3">
  <img src="" alt="Preview" />
</AspectRatio>
<Timeline label="Course history">
  <TimelineItem title="Created" time="1 September" dateTime="2026-09-01">Draft saved</TimelineItem>
  <TimelineItem title="Review" color="primary" current />
</Timeline>
<KeyValue divided orientation="vertical">
  <KeyValueItem label="Credits">5</KeyValueItem>
</KeyValue>
<Banner label="Maintenance" color="warning" dismissible closeLabel="Hide notice" {onDismiss}>
  Offline tonight
</Banner>
<FloatingAction label="Add course" extended placement="bottom-start" onclick={onAction}>
  {#snippet icon()}+{/snippet}
</FloatingAction>
<FloatingAction label="Archive" disabled>
  {#snippet icon()}x{/snippet}
</FloatingAction>
<SidebarNav label="Course sections">
  <SidebarNavGroup title="Settings" defaultOpen>
    <NavLink href="/roles" active>Roles</NavLink>
  </SidebarNavGroup>
</SidebarNav>
