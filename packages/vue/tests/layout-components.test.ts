import { createApp, h, nextTick } from 'vue'
import { layoutComponentsContract } from '../../core/test-support/layout-components-contract.js'
import { AspectRatio, Container, Grid, Stack } from '../src/layout.js'
import { Timeline, TimelineItem } from '../src/timeline.js'
import { KeyValue, KeyValueItem } from '../src/key-value.js'
import { Banner } from '../src/banner.js'
import { FloatingAction } from '../src/floating-action.js'
import { SidebarNav, SidebarNavGroup } from '../src/sidebar-nav.js'
import { NavLink } from '../src/nav-link.js'

layoutComponentsContract('Vue', (host, { onDismiss, onAction }) => {
  const app = createApp({
    render: () => h('div', [
      h(Stack, { direction: 'horizontal', gap: 8, align: 'center', justify: 'between', wrap: true }, {
        default: () => h('span', 'Item'),
      }),
      h(Grid, { columns: 3, gap: '2rem' }, { default: () => h('div', 'Cell') }),
      h(Grid, { minItemWidth: 240 }, { default: () => h('div', 'Card') }),
      h(Container, { size: 'md' }, { default: () => h('p', 'Body') }),
      h(AspectRatio, { ratio: '4 / 3' }, { default: () => h('img', { alt: 'Preview' }) }),
      h(Timeline, { label: 'Course history' }, {
        default: () => [
          h(TimelineItem, { title: 'Created', time: '1 September', dateTime: '2026-09-01' }, {
            default: () => 'Draft saved',
          }),
          h(TimelineItem, { title: 'Review', color: 'primary', current: true }),
        ],
      }),
      h(KeyValue, { divided: true, orientation: 'vertical' }, {
        default: () => h(KeyValueItem, { label: 'Credits' }, { default: () => '5' }),
      }),
      h(Banner, {
        label: 'Maintenance',
        color: 'warning',
        dismissible: true,
        closeLabel: 'Hide notice',
        onDismiss,
      }, { default: () => 'Offline tonight' }),
      h(FloatingAction, {
        label: 'Add course',
        extended: true,
        placement: 'bottom-start',
        onClick: onAction,
      }, { icon: () => '+' }),
      h(FloatingAction, {
        label: 'Archive',
        disabled: true,
        onClick: onAction,
      }, { icon: () => 'x' }),
      h(SidebarNav, { label: 'Course sections' }, {
        default: () => h(SidebarNavGroup, { title: 'Settings', defaultOpen: true }, {
          default: () => h(NavLink, { href: '/roles', active: true }, { default: () => 'Roles' }),
        }),
      }),
    ]),
  })
  app.mount(host)
  return { flush: nextTick, destroy: () => app.unmount() }
})
